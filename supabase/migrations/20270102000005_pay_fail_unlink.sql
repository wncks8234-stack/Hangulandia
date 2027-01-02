-- 2027-01-02: 결제 실패 기록은 알림에 필요한 2시간만 학생과 이어 두고, 그 뒤에는 누구인지 지워요(처리방침에 아직 없는 내용이라 가장 적게 남김).
-- 서버에는 2027-01-02 02:13 UTC(version 20270102021356)에 이미 적용됨. 토순이가 저녁 점검에서 파일로만 남김.
alter table public.pay_fails alter column user_id drop not null;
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
  if extract(minute from now())::int % 10 = 7 then
    delete from public.pay_fail_jobs where done and at < now() - interval '2 hours';
    update public.pay_fails set user_id = null where user_id is not null and at < now() - interval '2 hours';
    delete from public.pay_fails where at < now() - interval '90 days';
    delete from cron.job_run_details where end_time < now() - interval '2 days' and jobid = (select jobid from cron.job where jobname = 'pay-fail-run');
  end if;
  return n;
end $function$;
revoke all on function public.pay_fail_run() from public, anon, authenticated;
