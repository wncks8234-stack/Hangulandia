-- 2026-12-25 출시 점검(율미 "네가 할 수 있는 거 다 해")
-- 1) web_play: 재생 키가 없을 때 'not_ready' 대신 'setup'(학생 화면: "지금 열 수 없어요, 율미에게 알렸어요"). 영상이 없을 때는 그대로 'not_ready'.
--    인자 · 돌려주는 모양은 같아요. 옛 화면은 'setup'도 '준비 중'으로 보여 줘요.
-- 2) admin_ops_status: 노랑 불 'web_errors'(학생 공간 오류 최근 24시간) 하나 더함. 나머지는 그대로.
--    오류는 이미 있는 client_errors 표 · log_client_error 함수(앱과 같음, 하루 50개, 30일 뒤 지움)에 쌓여요. 새 표 · 새 학생 정보 없음.

create or replace function public.web_play(p_lesson text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); v_vid text; v_lib text; v_key text; v_exp bigint;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  select bunny_video_id into v_vid from public.web_lessons where id = p_lesson;
  if v_vid is null then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  select decrypted_secret into v_lib from vault.decrypted_secrets where name = 'bunny_library_id';
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'bunny_token_key';
  if v_lib is null or v_key is null or v_key = '' then return jsonb_build_object('ok', false, 'why', 'setup'); end if;
  v_exp := extract(epoch from now() + interval '4 hours')::bigint;
  return jsonb_build_object('ok', true, 'url', format('https://iframe.mediadelivery.net/embed/%s/%s?token=%s&expires=%s',
    v_lib, v_vid, encode(sha256(convert_to(v_key || v_vid || v_exp::text, 'UTF8')), 'hex'), v_exp));
end $function$;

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

  -- 노랑: 학생 공간(홈페이지) 오류 최근 24시간 (2026-12-25 출시 점검)
  select count(*), coalesce((select jsonb_agg(x) from (select jsonb_build_object('msg', left(msg, 120), 'n', count(*), 'u', count(distinct user_id), 'last', max(at)) x
           from public.client_errors where page like 'me:%' and at > now() - interval '24 hours' group by left(msg, 120) order by count(*) desc limit 8) t), '[]')
    into n, rows
  from public.client_errors where page like 'me:%' and at > now() - interval '24 hours';
  if n > 0 then v := v || jsonb_build_object('lv', 'yellow', 'key', 'web_errors', 'n', n, 'items', rows,
    'text', '홈페이지 학생 공간에서 최근 24시간 오류가 ' || n || '번 났어요', 'todo', '같은 오류가 여러 학생에게 나면 Claude에게 보여 줘요. 한두 번은 인터넷 끊김일 수 있어요'); end if;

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
