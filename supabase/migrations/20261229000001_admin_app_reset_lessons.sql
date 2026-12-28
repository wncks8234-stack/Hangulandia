-- 2026-12-29 00:30 사장님 "응": 관리자 계정이 '앱 데이터 지우기'를 누르면 강의 본 기록(web_progress · web_part_seen)까지 지움. 일반 학생은 전과 같음(홈페이지 강의 기록은 그대로).
create or replace function public.reset_my_app_data()
returns jsonb
language plpgsql
security definer
set search_path to 'public', 'auth'
as $function$
declare uid uuid := auth.uid(); adm boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  adm := coalesce(public.is_admin(), false);
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, items = '{}'::jsonb, updated_at = now() where user_id = uid;
  delete from public.cafe_profiles where user_id = uid;
  delete from public.cafe_weekly where user_id = uid;
  delete from public.cafe_hearts where from_id = uid or to_id = uid;
  delete from public.cafe_help where host = uid or helper = uid;
  if adm then
    delete from public.web_part_seen where user_id = uid;
    delete from public.web_progress where user_id = uid;
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail) values (uid, uid, 'app_reset', case when adm then '{"lessons": true}'::jsonb else '{}'::jsonb end);
  return jsonb_build_object('ok', true, 'mode', 'app_reset');
end $function$;
revoke all on function public.reset_my_app_data() from public, anon;
grant execute on function public.reset_my_app_data() to authenticated;
