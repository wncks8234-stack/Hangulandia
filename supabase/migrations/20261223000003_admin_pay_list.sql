-- 2026-12-23: 관리자 화면 '결제 구조' 탭에 최근 Paddle 결제를 보여 줘요 (관리자만, 읽기만)
create or replace function public.admin_pay_list(p_limit int default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(r order by r.at desc) from (
    select w.created_at as at, w.level, w.status, w.amount, w.currency, w.country, w.note as env, w.ends_at, w.ref,
           u.email
      from public.web_purchases w join auth.users u on u.id = w.user_id
     where w.source = 'paddle'
     order by w.created_at desc limit greatest(1, least(coalesce(p_limit, 30), 200))) r), '[]'::jsonb);
end $$;
revoke all on function public.admin_pay_list(int) from public, anon;
grant execute on function public.admin_pay_list(int) to authenticated;
