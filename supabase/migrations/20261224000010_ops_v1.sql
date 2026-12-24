-- 2026-12-24 율미 결정 + Gemini · ChatGPT 토론 반영: 운영 현황 v1
-- 더하기만 해요. 바꾸는 함수는 모양(이름·인자)을 그대로 두고 안쪽만 바꿔요.
--  1) 환불 규칙: 14일 안 + 유료 영상을 실제로 본 시간 50분 이하면 전액 환불.
--     web_progress.watched_s = 실제로 본 시간(앞으로 건너뛴 만큼은 흐른 시간까지만 셈).
--  2) 무료 연장: 학생 한 명이 레벨마다 1번 (이전: 결제마다 1번).
--  3) 재생 기기 기록(율미 승인): 계정 · 기기 번호 · 마지막 재생 시간. 30일 지나면 지움. 막지 않아요.
--  4) 관리자 '운영 현황': admin_ops_status() — 빨강 · 노랑 · 초록 · 회색 + 할 일 한 줄.
--  5) 복구 버튼 준비: admin_repair_state(txn), ops_paddle_key(env) (서버 함수 admin-repair 전용).

-- 1) 실제로 본 시간
alter table public.web_progress add column if not exists watched_s int not null default 0;

create or replace function public.web_save_progress(p_lesson text, p_seconds integer, p_duration integer)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid(); v_done boolean; v_old int; v_at timestamptz; v_add int; v_w int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false); end if;
  p_seconds := greatest(0, least(coalesce(p_seconds,0), 36000));
  p_duration := nullif(greatest(0, least(coalesce(p_duration,0), 36000)), 0);
  v_done := p_duration is not null and p_seconds >= p_duration * 0.9;
  select seconds, updated_at into v_old, v_at from public.web_progress where user_id = uid and lesson_id = p_lesson;
  v_add := greatest(0, least(p_seconds - coalesce(v_old, 0), 60));
  -- 실제로 본 시간: 앞으로 간 만큼, 단 지난 저장 뒤 흐른 시간(+5초)보다 많이 세지 않아요
  v_w := greatest(0, least(p_seconds - coalesce(v_old, 0), 60,
           case when v_at is null then 60 else extract(epoch from now() - v_at)::int + 5 end));
  insert into public.web_progress (user_id, lesson_id, seconds, duration, done, updated_at, watched_s)
  values (uid, p_lesson, p_seconds, p_duration, v_done, now(), v_w)
  on conflict (user_id, lesson_id) do update set seconds = excluded.seconds,
    duration = coalesce(excluded.duration, web_progress.duration),
    done = web_progress.done or excluded.done, updated_at = now(),
    watched_s = web_progress.watched_s + excluded.watched_s;
  if v_add > 0 then
    insert into public.web_study_days (user_id, day, seconds) values (uid, public.web_user_today(uid), v_add)
    on conflict (user_id, day) do update set seconds = web_study_days.seconds + excluded.seconds;
  end if;
  return jsonb_build_object('ok', true, 'done', v_done);
end $$;

-- 레벨별로 유료 영상을 실제로 본 시간(초). 무료 강의는 빼요.
create or replace function public.web_paid_watched(p_user uuid, p_level text)
returns int
language sql
stable
security definer
set search_path to 'public'
as $$
  select coalesce(sum(p.watched_s), 0)::int
  from public.web_progress p join public.web_lessons l on l.id = p.lesson_id
  where p.user_id = p_user and l.level = p_level and not coalesce(l.is_free, false);
$$;
revoke all on function public.web_paid_watched(uuid, text) from public, anon, authenticated;

-- 학생용: 결제마다 환불 가능 여부 (결제 관리 창)
create or replace function public.my_refund_info()
returns jsonb
language sql
stable
security definer
set search_path to 'public'
as $$
  select coalesce(jsonb_agg(jsonb_build_object(
      'level', p.level, 'txn', p.ref, 'until', p.created_at + interval '14 days',
      'watched_min', round(public.web_paid_watched(p.user_id, p.level) / 60.0),
      'limit_min', 50,
      'ok', p.created_at + interval '14 days' > now() and public.web_paid_watched(p.user_id, p.level) <= 3000
    ) order by p.created_at desc), '[]'::jsonb)
  from public.web_purchases p
  where p.user_id = auth.uid() and p.source = 'paddle' and p.status = 'active'
    and p.created_at + interval '14 days' > now();
$$;
revoke all on function public.my_refund_info() from public, anon;
grant execute on function public.my_refund_info() to authenticated;

-- 2) 무료 연장: 레벨마다 1번
create or replace function public.extend_my_access(p_level text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_uid uuid := auth.uid();
  v_p public.web_purchases%rowtype;
  v_days int;
  v_end timestamptz;
  v_endd date;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  if p_level not in ('LH','SS','GE') then return jsonb_build_object('ok', false, 'why', 'level'); end if;
  select * into v_p from public.web_purchases
    where user_id = v_uid and level = p_level and status = 'active' and ends_at > now()
    order by ends_at desc limit 1;
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if v_p.source = 'gift' and v_p.ends_at > now() + interval '1 year' then
    return jsonb_build_object('ok', false, 'why', 'staff');
  end if;
  -- 2026-12-24 율미: 결제마다가 아니라 레벨마다 1번 (환불 뒤 다시 사도 다시 생기지 않아요)
  if exists (select 1 from public.web_purchases where user_id = v_uid and level = p_level and extended_at is not null) then
    return jsonb_build_object('ok', false, 'why', 'used');
  end if;
  if v_p.ends_at > now() + interval '7 days' then
    return jsonb_build_object('ok', false, 'why', 'early', 'from', v_p.ends_at - interval '7 days');
  end if;
  v_days := case when p_level = 'LH' then 3 else 5 end;
  v_end := v_p.ends_at + make_interval(days => v_days);
  v_endd := (v_end at time zone 'Asia/Seoul')::date;
  update public.web_purchases set ends_at = v_end, extended_at = now(), ext_days = v_days where id = v_p.id;
  update public.enrollments set ends_on = greatest(coalesce(ends_on, v_endd), v_endd), status = 'active', updated_at = now()
    where user_id = v_uid and class_code = p_level;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (v_uid, v_uid, 'free_extend', jsonb_build_object('level', p_level, 'days', v_days, 'ends', v_endd, 'purchase', v_p.id));
  return jsonb_build_object('ok', true, 'days', v_days, 'ends_at', v_end);
end $$;

-- 3) 재생 기기 기록 (막지 않고 기록만, 30일 뒤 지움)
create table if not exists public.play_devices (
  user_id uuid not null references public.profiles(id) on delete cascade,
  device text not null,
  last_played_at timestamptz not null default now(),
  primary key (user_id, device)
);
alter table public.play_devices enable row level security;
-- 정책 없음: 학생은 읽지도 쓰지도 못하고, 함수로만 기록해요.
revoke all on public.play_devices from anon, authenticated;

create or replace function public.web_play_v2(p_lesson text, p_device text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid(); v_dev text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  v_dev := left(regexp_replace(coalesce(p_device, ''), '[^A-Za-z0-9_-]', '', 'g'), 40);
  if v_dev <> '' and public.web_lesson_open(uid, p_lesson) then
    insert into public.play_devices (user_id, device, last_played_at) values (uid, v_dev, now())
    on conflict (user_id, device) do update set last_played_at = now();
    delete from public.play_devices where user_id = uid and last_played_at < now() - interval '30 days';
  end if;
  return public.web_play(p_lesson);
end $$;
revoke all on function public.web_play_v2(text, text) from public, anon;
grant execute on function public.web_play_v2(text, text) to authenticated;

-- 5) 복구 버튼용
create or replace function public.ops_paddle_key(p_env text)
returns text
language sql
stable
security definer
set search_path to 'public'
as $$
  select decrypted_secret from vault.decrypted_secrets
  where name = case when p_env = 'sandbox' then 'paddle_api_key_sandbox' else 'paddle_api_key' end;
$$;
revoke all on function public.ops_paddle_key(text) from public, anon, authenticated;

create or replace function public.admin_repair_state(p_txn text)
returns jsonb
language sql
stable
security definer
set search_path to 'public'
as $$
  select jsonb_build_object(
    'purchase', (select jsonb_build_object('id', id, 'user', user_id, 'level', level, 'status', status, 'ends_at', ends_at)
                 from public.web_purchases where source = 'paddle' and ref = p_txn order by created_at desc limit 1),
    'gift', (select jsonb_build_object('id', id, 'status', status) from public.pay_gifts where txn_id = p_txn limit 1),
    'events', (select coalesce(jsonb_agg(jsonb_build_object('type', event_type, 'result', result, 'env', env, 'user', user_id, 'at', received_at) order by received_at), '[]'::jsonb)
               from public.pay_events where txn_id = p_txn)
  );
$$;
revoke all on function public.admin_repair_state(text) from public, anon, authenticated;

-- 4) 운영 현황
create or replace function public.admin_ops_status()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $$
declare
  v jsonb := '[]'::jsonb;
  n int;
  rows jsonb;
  v_vid int; v_les int;
  v_keys boolean;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;

  -- 빨강 1: 결제는 됐는데 강의가 안 열림 (막힘 · 오류)
  select count(*), coalesce(jsonb_agg(jsonb_build_object('txn', e.txn_id, 'at', e.received_at, 'why', coalesce(e.payload->>'why', e.result), 'env', e.env, 'user', e.user_id,
           'name', (select p.nickname from public.profiles p where p.id = e.user_id)) order by e.received_at desc), '[]')
    into n, rows
  from public.pay_events e
  where e.event_type = 'transaction.completed' and coalesce(e.result, '') not in ('granted', 'gift_waiting', 'gift_granted', 'already', 'sandbox_not_admin', 'repaired')
    and not exists (select 1 from public.web_purchases w where w.source = 'paddle' and w.ref = e.txn_id)
    and not exists (select 1 from public.pay_gifts g where g.txn_id = e.txn_id)
    and e.received_at > now() - interval '60 days';
  if n > 0 then v := v || jsonb_build_object('lv', 'red', 'key', 'pay_open', 'n', n, 'items', rows,
    'text', '결제는 됐는데 강의가 안 열린 학생이 ' || n || '명 있어요', 'todo', '학생 옆 ''수강권 복구''를 눌러요'); end if;

  -- 빨강 2: 환불이 왔는데 수강권이 그대로
  select count(*), coalesce(jsonb_agg(jsonb_build_object('txn', e.txn_id, 'at', e.received_at, 'env', e.env)), '[]')
    into n, rows
  from public.pay_events e
  where e.event_type like 'adjustment.%' and e.result = 'no_purchase'
    and exists (select 1 from public.web_purchases w where w.source = 'paddle' and w.ref = e.txn_id and w.status = 'active');
  if n > 0 then v := v || jsonb_build_object('lv', 'red', 'key', 'refund_open', 'n', n, 'items', rows,
    'text', '환불됐는데 아직 강의가 열려 있는 결제가 ' || n || '건 있어요', 'todo', '''수강권 회수''를 눌러요'); end if;

  -- 빨강 3: 영상은 연결됐는데 재생 키가 없음
  select count(*) filter (where bunny_video_id is not null), count(*) into v_vid, v_les from public.web_lessons;
  select exists (select 1 from vault.decrypted_secrets where name = 'bunny_token_key' and coalesce(decrypted_secret, '') <> '')
     and exists (select 1 from vault.decrypted_secrets where name = 'bunny_library_id') into v_keys;
  if v_vid > 0 and not v_keys then v := v || jsonb_build_object('lv', 'red', 'key', 'bunny_key', 'n', v_vid,
    'text', '영상이 연결됐지만 재생 키가 없어서 학생이 볼 수 없어요', 'todo', '안내서 3번대로 Vault에 Bunny 키를 넣어요'); end if;

  -- 회색: 결제를 시작한 사람은 있는데 결제 알림이 이틀 동안 하나도 안 옴
  if exists (select 1 from public.pay_tickets where created_at > now() - interval '48 hours' and created_at < now() - interval '1 hour')
     and not exists (select 1 from public.pay_events where received_at > now() - interval '48 hours') then
    v := v || jsonb_build_object('lv', 'grey', 'key', 'webhook_quiet',
      'text', '결제 창은 열렸는데 이틀 동안 결제 알림이 하나도 안 왔어요', 'todo', '안내서 4번: Paddle 알림 주소가 살아 있는지 확인해요');
  end if;

  -- 노랑: 영상이 아직 없는 강의
  if v_les - v_vid > 0 then v := v || jsonb_build_object('lv', 'yellow', 'key', 'no_video', 'n', v_les - v_vid,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('id', id, 'level', level, 'no', no) order by level, no), '[]') from public.web_lessons where bunny_video_id is null),
    'text', '영상이 아직 없는 강의가 ' || (v_les - v_vid) || '개예요', 'todo', '영상을 올리고 강의에 연결해요'); end if;

  -- 노랑: 면담이 끝났는데 결과를 안 넣음 (하루 지남)
  select count(*) into n from public.iv_slots where booked_by is not null and result is null and starts_at < now() - interval '1 day';
  if n > 0 then v := v || jsonb_build_object('lv', 'yellow', 'key', 'iv_result', 'n', n,
    'text', '결과를 아직 안 넣은 면담이 ' || n || '개예요', 'todo', '면담 탭에서 합격 · 다시를 눌러요'); end if;

  -- 노랑: 조건(실제로 본 시간 50분)을 넘었는데 환불된 결제 (최근 30일)
  select count(*) into n from public.web_purchases w
  where w.source = 'paddle' and w.status = 'refunded' and w.created_at > now() - interval '30 days'
    and public.web_paid_watched(w.user_id, w.level) > 3000;
  if n > 0 then v := v || jsonb_build_object('lv', 'yellow', 'key', 'refund_over', 'n', n,
    'text', '50분 넘게 보고 환불된 결제가 ' || n || '건 있어요', 'todo', '같은 학생이 반복하는지만 지켜봐요. 따로 할 일은 없어요'); end if;

  return jsonb_build_object(
    'at', now(),
    'lights', v,
    'level', case when v @> '[{"lv":"red"}]' then 'red' when v @> '[{"lv":"grey"}]' then 'grey' when v @> '[{"lv":"yellow"}]' then 'yellow' else 'green' end,
    'month', (select coalesce(jsonb_agg(jsonb_build_object('cur', currency, 'sum', s, 'n', c)), '[]') from (
        select currency, sum(amount) s, count(*) c from public.web_purchases
        where source = 'paddle' and status <> 'refunded' and created_at >= date_trunc('month', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'
        group by currency) m),
    'pays', jsonb_build_object(
        'ok', (select count(*) from public.pay_events where event_type = 'transaction.completed' and result in ('granted','gift_waiting','gift_granted','already','repaired') and received_at > now() - interval '30 days'),
        'blocked', (select count(*) from public.pay_events where event_type = 'transaction.completed' and result = 'blocked' and received_at > now() - interval '30 days'),
        'refunds', (select count(*) from public.web_purchases where source = 'paddle' and status = 'refunded' and created_at > now() - interval '30 days')),
    'students', (select count(distinct user_id) from public.web_purchases where status = 'active' and ends_at > now() and not (source = 'gift' and ends_at > now() + interval '1 year')),
    'ending', (select coalesce(jsonb_agg(jsonb_build_object('user', w.user_id, 'level', w.level, 'ends_at', w.ends_at,
                 'name', (select p.nickname from public.profiles p where p.id = w.user_id)) order by w.ends_at), '[]')
               from public.web_purchases w where w.status = 'active' and w.ends_at between now() and now() + interval '3 days'),
    'videos', jsonb_build_object('done', v_vid, 'all', v_les),
    'keys', jsonb_build_object('bunny', v_keys,
        'paddle', exists (select 1 from vault.secrets where name in ('paddle_api_key','paddle_api_key_sandbox')))
  );
end $$;
revoke all on function public.admin_ops_status() from public, anon;
grant execute on function public.admin_ops_status() to authenticated;
