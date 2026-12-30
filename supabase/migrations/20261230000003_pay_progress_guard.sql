-- 적용됨: 2026-12-30 실제 서버(사장님 11:49 · 11:55)
-- 2026-12-30 11:49 사장님 "응": 12/27 출시 감사에서 나온 결제 · 진도 구멍을 지금 서버 함수 위에 다시 맞춤
-- (옛 파일 20261227000002_audit_pay_progress는 적용된 적이 없고, 그 뒤 바뀐 함수를 되돌려서 이 파일로 바꿈). 새 표 · 새 학생 기록 없음
-- 시험: tools/qa/pay-progress-guard-test.sql

-- 있는 함수의 한 자리만 바꿈. 그 자리가 꼭 한 번 있을 때만(아니면 전체가 취소됨)
create function pg_temp.patch(f regprocedure, a text, b text) returns void language plpgsql as $p$
declare d text := pg_get_functiondef(f);
begin
  if (length(d) - length(replace(d, a, ''))) / length(a) <> 1 then raise exception 'patch % : 바꿀 자리가 하나가 아님', f; end if;
  execute replace(d, a, b);
end $p$;

-- 1) 환불 알림이 결제 알림보다 먼저 온 거래는 열지 않음(Paddle은 알림 순서를 보장하지 않음)
select pg_temp.patch(f::regprocedure, E'return jsonb_build_object(\'ok\', true, \'dup\', true); end if;\n', E'return jsonb_build_object(\'ok\', true, \'dup\', true); end if;
  if exists (select 1 from public.pay_events where txn_id = p_txn and env = p_env and event_type like \'adjustment%\' and result = \'no_purchase\') then
    update public.pay_events set result = \'refunded_first\' where event_id = p_event_id;
    return jsonb_build_object(\'ok\', false, \'why\', \'refunded_first\');
  end if;\n')
from unnest(array['public.pay_grant(text,text,text,text,uuid,text,numeric,text,text,jsonb)', 'public.pay_gift(text,text,text,text,uuid,text,text,numeric,text,text,jsonb)']) f;

-- 2) 사람이 볼 결제 알림(부분 환불 · 차지백 취소)을 남겨요. 웹훅만 불러요.
create or replace function public.pay_flag(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
returns void language sql security definer set search_path to 'public' as $$
  insert into public.pay_events (event_id, event_type, txn_id, env, payload, result)
  values (p_event_id, p_event_type, p_txn, p_env, p_payload, 'check') on conflict (event_id) do nothing;
$$;
revoke all on function public.pay_flag(text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.pay_flag(text, text, text, text, jsonb) to service_role;

-- 3) 관리자 '운영 현황'에 노랑 불: 사람이 봐야 하는 결제(부분 환불 · 차지백 취소 · 환불이 먼저 온 결제), 14일 동안
select pg_temp.patch('public.admin_ops_status_v2()'::regprocedure, '  select count(*) into c from public.state_backups', $r$  select count(*) into n from public.pay_events where result in ('check', 'refunded_first') and received_at > now() - interval '14 days';
  if n > 0 then
    v := v || jsonb_build_object('lv', 'yellow', 'key', 'pay_check', 'n', n, 'text', '직접 확인할 결제가 ' || n || '건 있어요 (부분 환불 · 차지백 취소)',
      'todo', 'Paddle에서 그 거래를 열어 보고, 이용 기간을 바꿔야 하면 학생 관리에서 고쳐요');
  end if;
  select count(*) into c from public.state_backups$r$);

-- 4) 처음부터 다시 하기: 14일 환불 판단에 쓰는 '실제로 본 시간'(watched_s)은 남기고 진도만 지움
select pg_temp.patch('public.reset_or_delete_my_account()'::regprocedure, '  delete from public.web_progress where user_id = uid;', '  delete from public.web_progress where user_id = uid and coalesce(watched_s, 0) = 0;
  update public.web_progress set seconds = 0, done = false where user_id = uid;');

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

-- 7) 친구 카페 구경: 남이 보낸 카페 모습에 코드가 섞이던 것. 카페 모습은 이름표와 숫자뿐이라 꺾쇠 · 따옴표가 들어올 일이 없음
select pg_temp.patch('public.cafe_profile_save_v2(text,jsonb,boolean)'::regprocedure, $r$then raise exception 'bad look'; end if;$r$, $r$then raise exception 'bad look'; end if;
  if p_look::text ~ '[<>]' or p_look::text like '%\\"%' then raise exception 'bad look'; end if;$r$);
