-- 2026-12-24 사장님: 앱 안의 '계정 삭제하기'를 '앱 데이터 지우기'로. 계정 탈퇴는 홈페이지 학생 공간에서만.
-- 앱 기록(user_state)·당근·카페만 처음으로. 계정·회원권(web_purchases·enrollments)·홈페이지 기록(web_progress·web_study_days)·프로필은 그대로.
create or replace function public.reset_my_app_data()
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'auth'
as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, items = '{}'::jsonb, updated_at = now() where user_id = uid;
  delete from public.cafe_profiles where user_id = uid;
  delete from public.cafe_weekly where user_id = uid;
  delete from public.cafe_hearts where from_id = uid or to_id = uid;
  delete from public.cafe_help where host = uid or helper = uid;
  insert into public.admin_log (admin_id, target_id, action, detail) values (uid, uid, 'app_reset', '{}'::jsonb);
  return jsonb_build_object('ok', true, 'mode', 'app_reset');
end $function$;
revoke all on function public.reset_my_app_data() from public, anon;
grant execute on function public.reset_my_app_data() to authenticated;
