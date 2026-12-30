-- 토순이 빠른 확인 (2026-12-30 사장님 결정): 지난 토순이 보고 뒤로 바뀐 것만 세요. 읽기만 해요.
-- 모두 0이고 흐름 8칸 색이 지난 보고와 같으면 "지난번과 같음" 보고로 끝내요. 하나라도 0이 아니면 전체 점검을 해요.
with since as (
  select coalesce(max(at), now() - interval '12 hours') as t
  from public.agent_reports where agent = 'tosuni' and not removed
), adm as (select id from public.profiles where role = 'admin'),
new_err as (
  select left(msg, 60) as m from public.client_errors, since
  where at > since.t and not public.hl_err_noise(msg)
)
select
  to_char((select t from since) at time zone 'Asia/Seoul', 'MM-DD HH24:MI') as since_kst,
  -- 1 오류: 지난 보고 뒤 새로 생긴 오류 종류(전에 없던 앞 60자) · 학생 오류
  (select count(distinct m) from new_err where not exists (
     select 1 from public.client_errors c, since where c.at <= since.t and left(c.msg, 60) = new_err.m)) as new_error_kinds,
  (select count(*) from public.client_errors, since where at > since.t and not public.hl_err_noise(msg)
     and (user_id is null or user_id not in (select id from adm))) as student_errors,
  -- 2 결제: 지난 보고 뒤 결제 창 · 결제 알림 · 환불
  (select count(*) from public.pay_tickets, since where created_at > since.t) as pay_tickets,
  (select count(*) from public.pay_events, since where received_at > since.t) as pay_events,
  (select count(*) from public.web_purchases, since where status = 'refunded' and created_at > since.t) as refunds,
  -- 3 자동 작업 실패
  (select count(*) from cron.job_run_details, since where status <> 'succeeded' and start_time > since.t) as cron_failed,
  -- 4 새 학생
  (select count(*) from public.profiles, since where role is distinct from 'admin' and created_at > since.t) as new_students,
  -- 5 서버 변경(새 마이그레이션)
  (select count(*) from supabase_migrations.schema_migrations where version > to_char((select t from since) at time zone 'UTC', 'YYYYMMDDHH24MISS')) as new_migrations;
-- 이것과 함께 볼 것(SQL 밖): query_logs 로 지난 보고 뒤 edge function 401 · 500,
-- `git log --since=<since>` 로 dev 커밋 수, GitHub Actions deploy-test · level-download 의 실패.
