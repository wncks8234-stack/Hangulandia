-- 2026-12-25: 저장은 됐는데 답이 오다가 끊기면 앱이 같은 저장을 다시 보내요. 그때 당근 · 코인이 두 번 더해지거나 빠지지 않게
-- 저장마다 번호(p_op)를 붙이고, 최근 번호 10개를 지갑에 기억해요. 이미 처리한 번호면 당근 · 코인 변화는 0으로 해요.
alter table public.wallets add column if not exists ops jsonb not null default '[]'::jsonb;
create or replace function public.save_state_v5(p_set jsonb, p_del text[], p_base_at text, p_coins_delta integer, p_cafe_delta integer, p_client_ver text, p_op text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); o jsonb; dup boolean; r jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
  select ops into o from public.wallets where user_id = uid for update;
  dup := coalesce(p_op, '') <> '' and o ? left(p_op, 40);
  r := public.save_state_v4(p_set, p_del, p_base_at, case when dup then 0 else p_coins_delta end, case when dup then 0 else p_cafe_delta end, p_client_ver);
  if coalesce(p_op, '') <> '' and not dup then
    update public.wallets set ops = (select coalesce(jsonb_agg(x order by n), '[]'::jsonb) from (select x, n from jsonb_array_elements(o || to_jsonb(left(p_op, 40))) with ordinality t(x, n) order by n desc limit 10) z) where user_id = uid;
  end if;
  return r || jsonb_build_object('dup', dup);
end $function$;
revoke all on function public.save_state_v5(jsonb, text[], text, integer, integer, text, text) from public, anon;
grant execute on function public.save_state_v5(jsonb, text[], text, integer, integer, text, text) to authenticated;
