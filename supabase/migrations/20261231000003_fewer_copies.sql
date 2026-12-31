-- 적용됨: 2026-12-31 11:25쯤 실제 서버
-- 2026-12-31 11:13 사장님 "지금 다 작업해": 서버 안의 공부 기록 사본을 줄임(하루 한 벌씩 8벌 → 최근 3일 + 월요일 것 하나둘). 30일치는 Cloudflare 전체 백업에 있음.
-- 줄기 직전에 뜬 사본(before)은 전처럼 7일.
create or replace function public.hl_backup_keep(p_since date, p_day date, p_today date) returns boolean
 language sql immutable set search_path to '' as $f$
  select p_day >= p_today - 2 or exists (select 1 from generate_series(p_today - 9, p_today, interval '1 day') g(d) where extract(isodow from g.d) = 1 and g.d::date between p_since and p_day)
$f$;
revoke all on function public.hl_backup_keep(date, date, date) from public, anon, authenticated;
do $do$
declare s text := pg_get_functiondef('public.hl_backup_daily()'::regprocedure); a text := 'delete from public.state_backups where day < td - 7;';
begin
  if position(a in s) = 0 then raise exception 'hl_backup_daily 모양이 다름'; end if;
  execute replace(s, a, 'delete from public.state_backups b where (b.kind <> ''daily'' and b.day < td - 7) or (b.kind = ''daily'' and not public.hl_backup_keep(b.since, b.day, td));');
end $do$;
-- 전체 백업: 새벽 4:25(한국), 안 되면 5:25 · 6:25에 다시(그날 이미 됐으면 아무것도 안 함)
select cron.schedule('full-backup-daily', '25 19,20,21 * * *', 'select public.backup_kick()');
