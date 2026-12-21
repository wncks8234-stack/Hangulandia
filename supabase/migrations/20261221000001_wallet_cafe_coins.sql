-- 2026-12-21 owner: 당근 코인(카페 코인)을 지갑(wallets)으로.
-- 지금까지 카페 코인은 user_state.data 의 'yoolmi-cafe' 글자 안에 있어서 서버가 값을 지킬 수 없었음.
-- 당근과 같은 방식: 앱은 "지난 동기화 뒤 바뀐 양"만 보내고, 잔액은 서버가 계산(0 아래로 안 내려감).
-- 더하기만 함: 새 열 2개, 새 함수 save_state_v3 / admin_adjust_cafe_coins. v2와 옛 함수는 그대로 둠.

alter table public.wallets add column if not exists cafe_coins int not null default 0;
alter table public.wallets add column if not exists cafe_coin_grant int not null default 0;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'wallets_cafe_coins_nonneg') then
    alter table public.wallets add constraint wallets_cafe_coins_nonneg check (cafe_coins >= 0);
  end if;
end $$;

-- 지금 학생들의 코인을 한 번 옮김 (저장 묶음 'yoolmi-cafe' 의 coins)
update public.wallets w
set cafe_coins = greatest(0, coalesce(nullif(regexp_replace(
      coalesce((s.data ->> 'yoolmi-cafe')::jsonb ->> 'coins', '0'), '[^0-9-]', '', 'g'), '')::int, 0)),
    updated_at = now()
from public.user_state s
where s.user_id = w.user_id
  and s.data ? 'yoolmi-cafe'
  and w.cafe_coins = 0;

-- 저장: v2 그대로 + 카페 코인 바뀐 양
create or replace function public.save_state_v3(
  p_set jsonb, p_del text[] default '{}', p_base_at text default null,
  p_coins_delta int default 0, p_cafe_delta int default 0, p_client_ver text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); r jsonb; g int; newc int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  r := public.save_state_v2(p_set, p_del, p_base_at, p_coins_delta, p_client_ver);
  select coalesce(cafe_coin_grant, 0), cafe_coins into g, newc from public.wallets where user_id = uid for update;
  newc := greatest(0, coalesce(newc, 0) + coalesce(p_cafe_delta, 0) + coalesce(g, 0));
  update public.wallets set cafe_coins = newc, cafe_coin_grant = 0, updated_at = now() where user_id = uid;
  return r || jsonb_build_object('cafe_coins', newc);
end $$;
revoke all on function public.save_state_v3(jsonb, text[], text, int, int, text) from public, anon;
grant execute on function public.save_state_v3(jsonb, text[], text, int, int, text) to authenticated;

-- 불러오기: 같은 모양 + cafe_coins
create or replace function public.get_my_state()
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
  update public.profiles set last_seen_at = now() where id = uid;
  select jsonb_build_object(
    'state', (select data from public.user_state where user_id = uid),
    'state_at', (select updated_at from public.user_state where user_id = uid),
    'state_ts', (select updated_at::text from public.user_state where user_id = uid),
    'carrots', (select carrots from public.wallets where user_id = uid),
    'cafe_coins', (select cafe_coins from public.wallets where user_id = uid),
    'paid', exists (select 1 from public.enrollments e where e.user_id = uid and e.status = 'active'
                    and (e.ends_on is null or e.ends_on >= public.kst_today())),
    'enrollments', coalesce((select jsonb_agg(jsonb_build_object('class', class_code, 'status', status, 'starts_on', starts_on, 'ends_on', ends_on))
                             from public.enrollments where user_id = uid), '[]'::jsonb),
    'config', (select jsonb_object_agg(key, value) from public.app_config),
    'member_code', upper(left(uid::text, 8))
  ) into r;
  return r;
end $function$;

-- 관리자: 카페 코인 주기/빼기 (선물은 grant 로 쌓아 두면 다음 동기화 때 들어감)
create or replace function public.admin_adjust_cafe_coins(p_user uuid, p_delta int, p_note text)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if coalesce(trim(p_note), '') = '' then raise exception 'note required'; end if;
  update public.wallets set cafe_coins = greatest(0, cafe_coins + p_delta), updated_at = now() where user_id = p_user returning cafe_coins into n;
  insert into public.admin_log (admin_id, target_id, action, detail) values (auth.uid(), p_user, 'adjust_cafe_coins', jsonb_build_object('delta', p_delta, 'note', p_note, 'result', n));
  return n;
end $$;
revoke all on function public.admin_adjust_cafe_coins(uuid, int, text) from public, anon;
grant execute on function public.admin_adjust_cafe_coins(uuid, int, text) to authenticated;
