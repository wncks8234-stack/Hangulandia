-- 2026-12-21: 예전 앱(v2·v3)이 가진 것(산 물건·하트·도장 등)을 기록 묶음에 다시 쓴 경우에도 잃지 않게.
-- 기록 묶음에 남은 지갑 키는 지갑과 합침: 모으는 것은 합치고, 장착·하트는 기록 묶음 쪽(더 최근에 쓴 것)을 씀.
create or replace function public.hl_wallet_absorb(it jsonb, d jsonb)
returns jsonb language plpgsql immutable set search_path to 'public' as $$
declare k text; v text; r jsonb := coalesce(it, '{}'::jsonb);
  grow text[] := array['yoolmi-owned', 'yoolmi-stamps', 'yoolmi-postcards', 'yoolmi-souvenirs'];
begin
  if d is null then return r; end if;
  for k, v in select key, value from jsonb_each_text(d) where key = any(public.hl_wallet_keys()) loop
    if k = any(grow) and r ? k then
      begin r := jsonb_set(r, array[k], to_jsonb(public.hl_merge_json((r ->> k)::jsonb, v::jsonb)::text), true);
      exception when others then r := jsonb_set(r, array[k], to_jsonb(v), true); end;
    else
      r := jsonb_set(r, array[k], to_jsonb(v), true);
    end if;
  end loop;
  return r;
end $$;
revoke all on function public.hl_wallet_absorb(jsonb, jsonb) from public, anon, authenticated;

create or replace function public.get_my_state()
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r jsonb; d jsonb; it jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
  update public.profiles set last_seen_at = now() where id = uid;
  select data into d from public.user_state where user_id = uid;
  select public.hl_wallet_absorb(coalesce(items, '{}'::jsonb), d) into it from public.wallets where user_id = uid;
  select jsonb_build_object(
    'state', case when d is null and it = '{}'::jsonb then null else (coalesce(d, '{}'::jsonb) - public.hl_wallet_keys()) || it end,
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

create or replace function public.save_state_v4(
  p_set jsonb, p_del text[] default '{}', p_base_at text default null,
  p_coins_delta int default 0, p_cafe_delta int default 0, p_client_ver text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid(); wk text[] := public.hl_wallet_keys();
  grow text[] := array['yoolmi-owned', 'yoolmi-stamps', 'yoolmi-postcards', 'yoolmi-souvenirs'];
  r jsonb; it jsonb; k text; v text; mv text; x text; d0 jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_set is null then p_set := '{}'::jsonb; end if;
  if jsonb_typeof(p_set) <> 'object' then raise exception 'bad state'; end if;
  r := public.save_state_v3(p_set - wk,
         array(select d from unnest(coalesce(p_del, '{}'::text[])) d where not (d = any(wk))),
         p_base_at, p_coins_delta, p_cafe_delta, p_client_ver);

  select coalesce(items, '{}'::jsonb) into it from public.wallets where user_id = uid for update;
  -- 예전 앱이 기록 묶음에 남긴 지갑 키는 지갑으로 옮김
  select data into d0 from public.user_state where user_id = uid for update;
  if d0 ?| wk then
    it := public.hl_wallet_absorb(it, d0);
    update public.user_state set data = data - wk where user_id = uid;
  end if;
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

  if r ? 'state' and jsonb_typeof(r -> 'state') = 'object' then
    r := jsonb_set(r, '{state}', ((r -> 'state') - wk) || it);
  end if;
  return r || jsonb_build_object('items', it);
end $$;
revoke all on function public.save_state_v4(jsonb, text[], text, int, int, text) from public, anon;
grant execute on function public.save_state_v4(jsonb, text[], text, int, int, text) to authenticated;
