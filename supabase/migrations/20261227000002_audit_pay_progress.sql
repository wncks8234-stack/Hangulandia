-- ★ 2026-12-30 확인: 실제 서버에 아직 없음. 그대로 넣지 말 것: 뒤에 바뀐 pay_grant · pay_gift · cafe_profile_save_v2(12/28)와 reset_or_delete_my_account(12/30, web_part_seen · web_notes도 지움)를 옛것으로 되돌림. 지금 서버 함수 위에 다시 맞춘 새 파일로 적용
-- 2026-12-27 출시 감사에서 나온 결제 · 진도 구멍 (함수 안쪽만 바꿔요. 새 표 · 새 학생 데이터 없음)
-- 시험: tools/qa/audit/server-attack.mjs (서버 사본 · 실제 서버 안 씀)

-- 1) 환불 알림이 먼저 오고 결제 알림이 나중에 와도 수강권이 열리지 않게
create or replace function public.pay_grant(p_event_id text, p_event_type text, p_env text, p_txn text, p_user uuid, p_price text, p_amount numeric, p_currency text, p_country text, p_payload jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_level text; v_pack boolean; v_can jsonb; v_end timestamptz; v_endd date;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, user_id, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_user, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;
  -- 환불 알림이 결제 알림보다 먼저 온 거래: 열지 않아요 (Paddle은 알림 순서를 보장하지 않음)
  if exists (select 1 from public.pay_events where txn_id = p_txn and env = p_env and event_type like 'adjustment%' and result = 'no_purchase') then
    update public.pay_events set result = 'refunded_first' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'refunded_first');
  end if;

  select level into v_level from public.pay_prices where price_id = p_price and env = p_env;
  if v_level is null then
    update public.pay_events set result = 'unknown_price' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'unknown_price');
  end if;
  if p_user is null or not exists (select 1 from public.profiles where id = p_user) then
    update public.pay_events set result = 'no_user' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_user');
  end if;
  if p_env = 'sandbox' and not exists (select 1 from public.profiles where id = p_user and role = 'admin') then
    update public.pay_events set result = 'sandbox_not_admin' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'sandbox_not_admin');
  end if;
  if exists (select 1 from public.web_purchases where source = 'paddle' and ref = p_txn) then
    update public.pay_events set result = 'already' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'already', true);
  end if;

  v_endd := (public.pay_base_v2(p_user, v_level) at time zone 'Asia/Seoul')::date + public.level_days(v_level);
  v_end := ((v_endd + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
  v_pack := v_level = 'ALL';
  if v_pack then  -- 패키지: 지금 시작할 수 있는 가장 높은 레벨로 기록, 나머지는 합격하면 자동으로 열림
    v_can := public.web_can_buy(p_user);
    v_level := case when (v_can ->> 'GE')::boolean then 'GE' when (v_can ->> 'SS')::boolean then 'SS' else 'LH' end;
  end if;

  insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, ref, country, note, pack)
  values (p_user, v_level, now(), v_end, 'active', p_amount, p_currency, 'paddle', p_txn, p_country, p_env, v_pack);
  perform public.pay_enroll_sync(p_user, false);

  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_user, p_user, 'paddle_paid', jsonb_build_object('level', v_level, 'pack', v_pack, 'ends', v_endd, 'txn', p_txn, 'amount', p_amount, 'currency', p_currency, 'env', p_env));
  update public.pay_events set result = 'granted' where event_id = p_event_id;
  return jsonb_build_object('ok', true, 'level', v_level, 'pack', v_pack, 'ends', v_endd);
end $function$;

create or replace function public.pay_gift(p_event_id text, p_event_type text, p_env text, p_txn text,
  p_buyer uuid, p_to_email text, p_price text, p_amount numeric, p_currency text, p_country text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_level text; v_months int; v_to uuid; v_mail text := lower(trim(p_to_email)); v_endd date;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, user_id, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_buyer, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;
  -- 환불 알림이 결제 알림보다 먼저 온 거래: 열지 않아요 (Paddle은 알림 순서를 보장하지 않음)
  if exists (select 1 from public.pay_events where txn_id = p_txn and env = p_env and event_type like 'adjustment%' and result = 'no_purchase') then
    update public.pay_events set result = 'refunded_first' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'refunded_first');
  end if;
  select level, months into v_level, v_months from public.pay_prices where price_id = p_price and env = p_env;
  if v_level is null then update public.pay_events set result = 'unknown_price' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'unknown_price'); end if;
  if p_buyer is null or not exists (select 1 from public.profiles where id = p_buyer) then
    update public.pay_events set result = 'no_user' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_user'); end if;
  if p_env = 'sandbox' and not exists (select 1 from public.profiles where id = p_buyer and role = 'admin') then
    update public.pay_events set result = 'sandbox_not_admin' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'sandbox_not_admin'); end if;
  if v_mail is null or v_mail !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    update public.pay_events set result = 'bad_email' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'bad_email'); end if;
  if exists (select 1 from public.pay_gifts where txn_id = p_txn) then
    update public.pay_events set result = 'already' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'already', true); end if;

  insert into public.pay_gifts (txn_id, env, buyer_id, to_email, level, months, amount, currency, country)
  values (p_txn, p_env, p_buyer, v_mail, v_level, v_months, p_amount, p_currency, p_country);
  select id into v_to from auth.users where lower(email) = v_mail limit 1;
  if v_to is not null then
    v_endd := public.pay_open_level(v_to, v_level, v_months, p_txn, p_amount, p_currency, p_country, p_env, 'paddle_gift', jsonb_build_object('from', p_buyer));
    update public.pay_gifts set status = 'granted', to_user = v_to, granted_at = now() where txn_id = p_txn;
    update public.pay_events set result = 'gift_granted' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'level', v_level, 'ends', v_endd, 'to', 'user');
  end if;
  update public.pay_events set result = 'gift_waiting' where event_id = p_event_id;
  return jsonb_build_object('ok', true, 'level', v_level, 'to', 'waiting');
end $$;

-- 2) 사람이 볼 결제 알림(부분 환불 · 차지백 취소)을 남겨요. 웹훅만 불러요.
create or replace function public.pay_flag(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
returns void language sql security definer set search_path to 'public' as $$
  insert into public.pay_events (event_id, event_type, txn_id, env, payload, result)
  values (p_event_id, p_event_type, p_txn, p_env, p_payload, 'check') on conflict (event_id) do nothing;
$$;
revoke all on function public.pay_flag(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.pay_flag(text, text, text, text, jsonb) to service_role;

-- 3) 관리자 '운영 현황'에 노랑 불
create or replace function public.admin_ops_status_v2()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare r jsonb := public.admin_ops_status(); v jsonb; n int; u int; mx int; rows jsonb; nt jsonb; c int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  v := coalesce(r->'lights', '[]'::jsonb);
  select count(*), count(distinct user_id) into n, u from public.client_errors where page not like 'me:%' and at > now() - interval '24 hours' and not public.hl_err_noise(msg);
  if n > 0 then
    select jsonb_agg(x order by (x->>'u')::int desc, (x->>'n')::int desc), max((x->>'u')::int) into rows, mx from (
      select jsonb_build_object('msg', left(msg, 120), 'n', count(*), 'u', count(distinct user_id), 'last', max(at)) x
      from public.client_errors where page not like 'me:%' and at > now() - interval '24 hours' and not public.hl_err_noise(msg)
      group by left(msg, 120) order by count(distinct user_id) desc, count(*) desc limit 8) t;
    v := v || jsonb_build_object('lv', case when mx >= 5 then 'red' else 'yellow' end, 'key', 'app_errors', 'n', n, 'items', rows,
      'text', '앱에서 최근 24시간 오류가 ' || n || '번 났어요 (학생 ' || u || '명)',
      'todo', case when mx >= 5 then '같은 오류를 여러 학생이 겪고 있어요. 이 화면을 Claude에게 보여 주고, 아래에서 공지를 띄워요' else '한두 명이면 인터넷 끊김일 수 있어요. 같은 오류가 늘어나면 Claude에게 보여 줘요' end);
  end if;
  select value into nt from public.app_config where key = 'notice';
  if (nt->>'on')::boolean and (nt->>'at')::timestamptz < now() - interval '2 days' then
    v := v || jsonb_build_object('lv', 'yellow', 'key', 'notice_old', 'n', 1, 'text', '공지가 이틀 넘게 켜져 있어요', 'todo', '문제가 끝났으면 아래에서 공지를 꺼요');
  end if;
  -- 사람이 봐야 하는 결제 (부분 환불 · 차지백 취소 · 환불이 먼저 온 결제), 14일 동안
  select count(*) into n from public.pay_events where result in ('check', 'refunded_first') and received_at > now() - interval '14 days';
  if n > 0 then
    v := v || jsonb_build_object('lv', 'yellow', 'key', 'pay_check', 'n', n, 'text', '직접 확인할 결제가 ' || n || '건 있어요 (부분 환불 · 차지백 취소)',
      'todo', 'Paddle에서 그 거래를 열어 보고, 이용 기간을 바꿔야 하면 학생 관리에서 고쳐요');
  end if;
  select count(*) into c from public.state_backups where kind = 'daily' and at > now() - interval '30 hours';
  if c = 0 and exists (select 1 from public.user_state where data <> '{}'::jsonb) then
    v := v || jsonb_build_object('lv', 'grey', 'key', 'backup_stale', 'n', 1, 'text', '공부 기록 사본이 하루 넘게 안 만들어졌어요', 'todo', 'Claude에게 알려요');
  end if;
  return r || jsonb_build_object('lights', v, 'notice', nt, 'backups', c,
    'level', case when v @> '[{"lv":"red"}]' then 'red' when v @> '[{"lv":"grey"}]' then 'grey' when v @> '[{"lv":"yellow"}]' then 'yellow' else 'green' end);
end $$;

-- 4) 계정 초기화로 환불용 시청 시간이 0이 되던 것
create or replace function public.reset_or_delete_my_account()
returns jsonb language plpgsql security definer set search_path to 'public', 'auth' as $$
declare uid uuid := auth.uid(); keep boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  keep := exists (select 1 from public.enrollments where user_id = uid and status = 'active' and (ends_on is null or ends_on >= public.kst_today()))
       or exists (select 1 from public.web_purchases where user_id = uid and status = 'active' and ends_at > now())
       or exists (select 1 from public.staff_accounts s join auth.users u on lower(u.email) = lower(s.email) where u.id = uid);
  if not keep then
    perform public.delete_my_account();
    return jsonb_build_object('ok', true, 'mode', 'deleted');
  end if;
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, items = '{}'::jsonb, updated_at = now() where user_id = uid;
  -- 14일 환불 판단에 쓰는 '실제로 본 시간'(watched_s)은 남기고 진도만 지워요. 전에는 초기화하면 0분이 되어 환불 조건을 되살릴 수 있었어요.
  delete from public.web_progress where user_id = uid and coalesce(watched_s, 0) = 0;
  update public.web_progress set seconds = 0, done = false where user_id = uid;
  delete from public.web_study_days where user_id = uid;
  delete from public.cafe_profiles where user_id = uid;
  delete from public.cafe_weekly where user_id = uid;
  delete from public.cafe_hearts where from_id = uid or to_id = uid;
  delete from public.cafe_help where host = uid or helper = uid;
  delete from public.rain_scores where user_id = uid;
  delete from public.rain_me where user_id = uid;
  update public.profiles set nickname = null, age_range = null, country_code = null where id = uid;
  insert into public.admin_log (admin_id, target_id, action, detail) values (uid, uid, 'self_reset', '{}'::jsonb);
  perform public.staff_sync(uid);
  return jsonb_build_object('ok', true, 'mode', 'reset');
end $$;

-- 5) '다 봤어요' 속이기: 짧은 영상 길이를 보내 완료 · 시험 자격을 얻던 것
create or replace function public.web_save_progress_v2(p_lesson text, p_seconds integer, p_duration integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_old int; v_at timestamptz; v_add int; v_w int; v_tot int; v_done boolean;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false); end if;
  p_seconds := greatest(0, least(coalesce(p_seconds,0), 36000));
  p_duration := nullif(greatest(0, least(coalesce(p_duration,0), 36000)), 0);
  select seconds, updated_at, coalesce(watched_s, 0) into v_old, v_at, v_tot from public.web_progress where user_id = uid and lesson_id = p_lesson;
  -- 영상 길이는 학생 화면이 보내는 값이라 그대로 믿지 않아요: 전에 저장된 길이 · 강의 조각 끝보다 짧거나 5분이 안 되면 쓰지 않아요.
  p_duration := greatest(p_duration, (select w.duration from public.web_progress w where w.user_id = uid and w.lesson_id = p_lesson),
                         (select max(x.end_s) from public.web_lesson_parts x where x.lesson_id = p_lesson));
  if p_duration < 300 then p_duration := null; end if;
  v_add := greatest(0, least(p_seconds - coalesce(v_old, 0), 60));
  v_w := greatest(0, least(p_seconds - coalesce(v_old, 0), 60,
           case when v_at is null then 60 else extract(epoch from now() - v_at)::int + 5 end));
  v_done := p_duration is not null and p_seconds >= p_duration * 0.9 and coalesce(v_tot, 0) + v_w >= p_duration * 0.8;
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

-- 6) 옛 저장 함수는 규칙이 느슨해서(본 시간 확인 없음) 새 함수로 넘겨요. 부르는 모양은 그대로.
create or replace function public.web_save_progress(p_lesson text, p_seconds integer, p_duration integer)
returns jsonb language sql security definer set search_path to 'public' as $$
  select public.web_save_progress_v2(p_lesson, p_seconds, p_duration);
$$;

-- 7) 친구 카페 구경: 남이 보낸 카페 모습에 코드가 섞이던 것
create or replace function public.cafe_profile_save_v2(p_name text, p_look jsonb, p_hide boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); nm text; ok boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  nm := left(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), 16);
  ok := public.cafe_name_ok(nm);
  if not ok then nm := ''; end if;
  if p_look is null or jsonb_typeof(p_look) <> 'object' or pg_column_size(p_look) >= 4096 then raise exception 'bad look'; end if;
  -- 카페 모습은 이름표와 숫자뿐이라 꺾쇠 · 따옴표가 들어올 일이 없어요. 구경 온 학생 화면에서 코드로 실행되던 것을 막아요 (옛 앱을 쓰는 학생도 지켜져요).
  if p_look::text ~ '[<>]' or p_look::text like '%\\"%' then raise exception 'bad look'; end if;
  insert into public.cafe_profiles (user_id, cafe_name, look, hide_rank, updated_at)
  values (uid, nm, p_look, coalesce(p_hide, false), now())
  on conflict (user_id) do update set cafe_name = excluded.cafe_name, look = excluded.look,
    hide_rank = excluded.hide_rank, updated_at = now();
  return jsonb_build_object('ok', true, 'name_ok', ok);
end $$;
