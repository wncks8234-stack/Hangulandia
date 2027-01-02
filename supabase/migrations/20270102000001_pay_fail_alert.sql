-- 2027-01-02 사장님 요청: 결제 실패도 폰(ntfy)으로 알림 + 실패 이유를 서버에 남기기.
-- 흐름: 결제창 실패(web_flow pay/fail-*) → Paddle에 이유 묻기(pg_net) → 1분 안에 pay_fail_run이 읽고 기록 · 알림.
-- 알림은 한 학생당 1시간에 두 번까지: 첫 실패, 그리고 3번째 실패.
-- 밖으로 보내는 것: 레벨, 나라, 결제 수단 종류, 이유, 시각. 이름 · 메일 · 카드 번호는 저장도 전송도 하지 않아요. 기록은 90일 뒤 지워요.
-- 끄기: drop trigger web_flow_pay_fail on public.web_flow; select cron.unschedule('pay-fail-run');
create table if not exists public.pay_fail_jobs (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid not null references auth.users(id) on delete cascade,
  level text, cc text, rid bigint, done boolean not null default false);
create unique index if not exists pay_fail_jobs_open on public.pay_fail_jobs (user_id) where not done;
alter table public.pay_fail_jobs enable row level security;
create table if not exists public.pay_fails (
  attempt text primary key,
  at timestamptz not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  level text, cc text, method text, reason text);
create index if not exists pay_fails_user_at on public.pay_fails (user_id, at);
alter table public.pay_fails enable row level security;
revoke all on public.pay_fail_jobs, public.pay_fails from public, anon, authenticated;

create or replace function public.pay_fail_kick() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare v_key text; v_rid bigint; v_job bigint;
begin
  if (select count(*) from public.pay_fail_jobs where at > now() - interval '1 hour') >= 60 then return null; end if;
  insert into public.pay_fail_jobs (user_id, level, cc) values (new.uid, substr(new.v, 6), new.cc)
    on conflict do nothing returning id into v_job;
  if v_job is null then return null; end if;
  v_key := public.ops_paddle_key('live');
  if v_key is not null then
    v_rid := net.http_get(
      url := 'https://api.paddle.com/transactions?per_page=50&created_at[GTE]=' || to_char((now() - interval '24 hours') at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
      headers := jsonb_build_object('Authorization', 'Bearer ' || v_key), timeout_milliseconds := 10000);
    update public.pay_fail_jobs set rid = v_rid where id = v_job;
  end if;
  return null;
exception when others then
  raise warning 'pay_fail_kick: %', sqlerrm;
  return null;
end $function$;

create or replace function public.pay_fail_why(p text) returns text
language sql immutable set search_path to 'public' as $function$
  select case p
    when 'transaction_not_permitted' then '카드사가 이런 결제를 막아 둔 카드'
    when 'invalid_payment_details' then '카드 정보가 유효하지 않음(만료 등)'
    when 'expired_card' then '만료된 카드'
    when 'not_enough_balance' then '잔액 또는 한도 부족'
    when 'authentication_failed' then '본인 인증 실패'
    when 'blocked_card' then '정지되거나 분실된 카드'
    when 'declined' then '카드사 거절(이유 없음)'
    when 'declined_not_retryable' then '카드사 거절(다시 해도 안 됨)'
    when 'fraud' then '도용 의심으로 거절'
    when 'blocked_by_policy' then 'Paddle 설정이 막음'
    when 'prepaid_card_not_supported' then '선불카드는 안 됨'
    when 'issuer_unavailable' then '카드사 연결 안 됨'
    when 'psp_error' then '결제 대행사 오류'
    when 'system_error' then 'Paddle 오류'
    when 'payment_attempt_expired' then '시간 안에 승인하지 않음'
    else coalesce('이유 코드 ' || left(p, 40), '이유 확인 못 함') end
$function$;

-- Paddle 답(p_res)을 읽어 새 실패만 적고, 필요하면 알림을 보내요. 보낸 글을 돌려줘요.
create or replace function public.pay_fail_take(p_job bigint, p_res jsonb) returns text
language plpgsql security definer set search_path to 'public' as $function$
declare j public.pay_fail_jobs; b int; a int; n int; l public.pay_fails; v_lv text; v_msg text;
begin
  select * into j from public.pay_fail_jobs where id = p_job for update;
  if not found or j.done then return null; end if;
  select count(*) into b from public.pay_fails where user_id = j.user_id and at > j.at - interval '1 hour';
  insert into public.pay_fails (attempt, at, user_id, level, cc, method, reason)
  select p->>'payment_attempt_id', (p->>'created_at')::timestamptz, j.user_id, left(coalesce(t->'custom_data'->>'level', j.level), 8), j.cc,
    left(coalesce(p->'method_details'->'card'->>'type', p->'method_details'->>'type'), 20), left(p->>'error_code', 40)
  from jsonb_array_elements(case when jsonb_typeof(p_res->'data') = 'array' then p_res->'data' else '[]'::jsonb end) t
  cross join lateral jsonb_array_elements(case when jsonb_typeof(t->'payments') = 'array' then t->'payments' else '[]'::jsonb end) p
  where t->'custom_data'->>'user_id' = j.user_id::text and p->>'status' = 'error' and p->>'payment_attempt_id' is not null
  on conflict (attempt) do nothing;
  get diagnostics n = row_count;
  if n = 0 then
    insert into public.pay_fails (attempt, at, user_id, level, cc) values ('job:' || j.id, j.at, j.user_id, j.level, j.cc);
  end if;
  update public.pay_fail_jobs set done = true where id = j.id;
  select count(*) into a from public.pay_fails where user_id = j.user_id and at > j.at - interval '1 hour';
  if not (b = 0 or (b < 3 and a >= 3)) then return null; end if;
  select * into l from public.pay_fails where user_id = j.user_id order by at desc limit 1;
  v_lv := case l.level when 'LH' then '씨앗' when 'SS' then '새싹' when 'GE' then '꽃잎' when 'ALL' then '세 레벨 묶음' when 'gift' then '선물' else coalesce(l.level, '레벨 모름') end;
  v_msg := concat_ws(' · ', public.pay_fail_why(l.reason), initcap(replace(l.method, '_', ' ')), l.cc,
    to_char(l.at at time zone 'Asia/Seoul', 'FMMM"월" FMDD"일" HH24:MI'), '한 시간 안에 ' || greatest(a, 1) || '번째 실패');
  perform public.pay_alert_send('결제 실패: ' || v_lv, v_msg, case when a >= 3 then 5 else 4 end);
  return v_msg;
end $function$;

create or replace function public.pay_fail_run() returns int
language plpgsql security definer set search_path to 'public' as $function$
declare j record; r record; n int := 0; v jsonb;
begin
  for j in select * from public.pay_fail_jobs where not done order by id limit 20 loop
    begin
      v := null;
      select status_code, content into r from net._http_response where id = j.rid;
      if not found and j.at > now() - interval '3 minutes' and j.rid is not null then continue; end if;
      if found and r.status_code = 200 then v := r.content::jsonb; end if;
      perform public.pay_fail_take(j.id, coalesce(v, '{}'::jsonb));
      n := n + 1;
    exception when others then
      raise warning 'pay_fail_run: %', sqlerrm;
      update public.pay_fail_jobs set done = true where id = j.id;
    end;
  end loop;
  if extract(minute from now()) = 7 then
    delete from public.pay_fail_jobs where at < now() - interval '2 days';
    delete from public.pay_fails where at < now() - interval '90 days';
    delete from cron.job_run_details where end_time < now() - interval '2 days' and jobid = (select jobid from cron.job where jobname = 'pay-fail-run');
  end if;
  return n;
end $function$;
revoke all on function public.pay_fail_kick(), public.pay_fail_why(text), public.pay_fail_take(bigint, jsonb), public.pay_fail_run() from public, anon, authenticated;

drop trigger if exists web_flow_pay_fail on public.web_flow;
create trigger web_flow_pay_fail after insert on public.web_flow for each row
  when (new.k = 'pay' and new.v like 'fail-%' and new.uid is not null) execute function public.pay_fail_kick();
select cron.schedule('pay-fail-run', '* * * * *', 'select public.pay_fail_run()');
