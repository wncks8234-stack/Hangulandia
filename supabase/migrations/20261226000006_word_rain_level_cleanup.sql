-- 아직 서버에 적용 안 함: 지난주 점수 삭제가 들어 있어 사장님 확인이 필요함. 난이도 · 점수 저장은 20261227000023으로 적용함.
-- 매주 월요일 06:05 UTC(한국 오후 3시 5분): 지난주 점수를 지우고, 하다 만 판 번호도 비움. 내 최고 기록(학생마다 한 줄)만 남김.
create or replace function public.rain_cleanup()
returns void language sql security definer set search_path to 'public' as $$
  delete from public.rain_scores where week < public.rain_week();
  update public.rain_me set run = null, run_at = null where run_at < now() - interval '1 day';
$$;
revoke all on function public.rain_cleanup() from public, anon, authenticated;
select cron.schedule('rain-cleanup', '5 6 * * 1', 'select public.rain_cleanup()');
