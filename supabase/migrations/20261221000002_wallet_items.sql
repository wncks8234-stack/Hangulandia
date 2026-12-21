-- 2026-12-21 owner: 지갑(wallets)에 "가진 것"도 모음.
--   산 물건 yoolmi-owned · 장착 yoolmi-equip · 퀴즈 하트 yoolmi-hp · 여행 도장 yoolmi-stamps · 엽서 yoolmi-postcards · 기념품 yoolmi-souvenirs
-- 저장은 wallets.items (jsonb, 키 = 앱의 저장 이름, 값 = 앱과 같은 글자).
-- 모으는 것(산 물건·도장·엽서·기념품)은 늘 합침(두 폰에서 얻은 것이 사라지지 않게). 장착·하트는 마지막에 쓴 값.
-- 앱은 지금처럼 기록 묶음으로 보내고, save_state_v4 가 이 키들만 지갑으로 나눠 넣음. get_my_state 는 둘을 합쳐서 돌려줌.
-- 더하기만 함: 새 열 1개, 새 함수 save_state_v4, 도움 함수 hl_wallet_keys. v2·v3 는 그대로 둠.

alter table public.wallets add column if not exists items jsonb not null default '{}'::jsonb;

create or replace function public.hl_wallet_keys()
returns text[] language sql immutable set search_path to 'public' as $$
  select array['yoolmi-owned', 'yoolmi-equip', 'yoolmi-hp', 'yoolmi-stamps', 'yoolmi-postcards', 'yoolmi-souvenirs']::text[]
$$;
revoke all on function public.hl_wallet_keys() from public, anon, authenticated;

-- 지금 기록 묶음에 있는 것을 지갑으로 옮김
update public.wallets w
set items = coalesce(w.items, '{}'::jsonb) || coalesce((
      select jsonb_object_agg(e.key, e.value) from jsonb_each(s.data) e where e.key = any(public.hl_wallet_keys())), '{}'::jsonb),
    updated_at = now()
from public.user_state s
where s.user_id = w.user_id and s.data ?| public.hl_wallet_keys();
update public.user_state set data = data - public.hl_wallet_keys() where data ?| public.hl_wallet_keys();

create or replace function public.save_state_v4(
  p_set jsonb, p_del text[] default '{}', p_base_at text default null,
  p_coins_delta int default 0, p_cafe_delta int default 0, p_client_ver text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid(); wk text[] := public.hl_wallet_keys();
  grow text[] := array['yoolmi-owned', 'yoolmi-stamps', 'yoolmi-postcards', 'yoolmi-souvenirs'];
  r jsonb; it jsonb; k text; v text; mv text; x text;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_set is null then p_set := '{}'::jsonb; end if;
  if jsonb_typeof(p_set) <> 'object' then raise exception 'bad state'; end if;
  r := public.save_state_v3(p_set - wk,
         array(select d from unnest(coalesce(p_del, '{}'::text[])) d where not (d = any(wk))),
         p_base_at, p_coins_delta, p_cafe_delta, p_client_ver);

  select coalesce(items, '{}'::jsonb) into it from public.wallets where user_id = uid for update;
  for k, v in select key, value from jsonb_each_text(p_set) where key = any(wk) loop
    mv := v;
    if k = any(grow) and it ? k then
      begin mv := public.hl_merge_json((it ->> k)::jsonb, v::jsonb)::text; exception when others then mv := v; end;
    end if;
    if length(mv) > 200000 then raise exception 'item too large' using errcode = '54000'; end if;
    it := jsonb_set(it, array[k], to_jsonb(mv), true);
  end loop;
  foreach x in array coalesce(p_del, '{}'::text[]) loop
    if x = any(wk) then it := it - x; end if;
  end loop;
  update public.wallets set items = it, updated_at = now() where user_id = uid;

  -- 다른 폰이 그사이 저장해서 합친 기록을 돌려줄 때: 지갑 것도 함께 (빠지면 앱이 지워 버림)
  if r ? 'state' and jsonb_typeof(r -> 'state') = 'object' then
    r := jsonb_set(r, '{state}', (r -> 'state') || it);
  end if;
  return r || jsonb_build_object('items', it);
end $$;
revoke all on function public.save_state_v4(jsonb, text[], text, int, int, text) from public, anon;
grant execute on function public.save_state_v4(jsonb, text[], text, int, int, text) to authenticated;

-- 불러오기: 기록 묶음 + 지갑의 가진 것
create or replace function public.get_my_state()
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r jsonb; d jsonb; it jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
  update public.profiles set last_seen_at = now() where id = uid;
  select data into d from public.user_state where user_id = uid;
  select coalesce(items, '{}'::jsonb) into it from public.wallets where user_id = uid;
  select jsonb_build_object(
    'state', case when d is null and it = '{}'::jsonb then null else coalesce(d, '{}'::jsonb) || it end,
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
