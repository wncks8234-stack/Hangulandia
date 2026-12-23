-- 2026-12-23 율미 결정: 선물은 씨앗만 보낼 수 있어요 (모두 씨앗부터 시작).
-- pay_ticket: 선물 결제표는 씨앗만 줘요. 웹훅이 결제표를 확인하므로 다른 레벨 선물은 "막힌 결제"가 돼요.
create or replace function public.pay_ticket(p_level text, p_gift_to text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v text; g text := nullif(lower(trim(coalesce(p_gift_to, ''))), '');
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_level not in ('LH','SS','GE') then raise exception 'level'; end if;
  if g is not null and p_level <> 'LH' then
    return jsonb_build_object('ok', false, 'why', 'gift_seed_only');
  end if;
  if g is null and not coalesce((public.web_can_buy(uid) ->> p_level)::boolean, false) then
    return jsonb_build_object('ok', false, 'why', 'not_allowed');
  end if;
  if (select count(*) from public.pay_tickets where user_id = uid and created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'why', 'too_many');
  end if;
  delete from public.pay_tickets where user_id = uid and used_txn is null and expires_at < now();
  v := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.pay_tickets (token, user_id, level, gift_to) values (v, uid, p_level, g);
  return jsonb_build_object('ok', true, 'ticket', v);
end $$;
revoke all on function public.pay_ticket(text, text) from public, anon;
grant execute on function public.pay_ticket(text, text) to authenticated;
