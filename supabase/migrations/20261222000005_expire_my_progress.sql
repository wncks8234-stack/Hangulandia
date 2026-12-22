-- owner 2026-12-22: 계정은 지우지 않음. 구독(수강) 기간이 모두 끝나고 3개월이 지나면 공부 기록·당근·카페 코인만 초기화.
-- 앱이 로그인할 때 부르고, 서버가 날짜를 다시 확인함. 계정·수강·결제 기록(enrollments, web_purchases)은 그대로.
create or replace function public.expire_my_progress()
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); last date;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if exists (select 1 from public.enrollments where user_id = uid and status = 'active' and (ends_on is null or ends_on >= public.kst_today())) then
    return jsonb_build_object('ok', false, 'why', 'active'); end if;
  select max(ends_on) into last from public.enrollments where user_id = uid;
  if last is null or (last + interval '3 months')::date > public.kst_today() then
    return jsonb_build_object('ok', false, 'why', 'not_yet'); end if;
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, updated_at = now() where user_id = uid;
  return jsonb_build_object('ok', true, 'ended', last);
end $function$;
revoke all on function public.expire_my_progress() from public, anon;
grant execute on function public.expire_my_progress() to authenticated;
