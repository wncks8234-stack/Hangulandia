-- 2026-12-27 19:08 율미: "지난 주 점수 매주 서버에서 지우자. 순위는 매주 새로 시작." (서버 적용함)
-- 매주 월요일 06:05 UTC(한국 오후 3시 5분). 내 최고 기록(학생마다 한 줄)은 남김.
create or replace function public.rain_cleanup()
returns void language sql security definer set search_path to 'public' as $$
  delete from public.rain_scores where week < public.rain_week();
  update public.rain_me set run = null, run_at = null where run_at < now() - interval '1 day';
$$;
revoke all on function public.rain_cleanup() from public, anon, authenticated;
select cron.schedule('rain-cleanup', '5 6 * * 1', 'select public.rain_cleanup()');
