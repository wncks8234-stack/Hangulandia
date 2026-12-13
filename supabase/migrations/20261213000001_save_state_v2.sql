-- 2026-12-13 save_state_v2: send only changed keys, merge when two phones wrote.
-- Additive only: save_state (v1) stays for older app builds.

-- Deep merge for "grow-only" progress values: numbers -> larger, arrays -> union, objects -> per key.
create or replace function public.hl_merge_json(a jsonb, b jsonb)
returns jsonb language plpgsql immutable set search_path to 'public' as $$
declare k text; r jsonb;
begin
  if a is null then return b; end if;
  if b is null then return a; end if;
  if jsonb_typeof(a) = 'number' and jsonb_typeof(b) = 'number' then
    return case when (a #>> '{}')::numeric >= (b #>> '{}')::numeric then a else b end;
  end if;
  if jsonb_typeof(a) = 'array' and jsonb_typeof(b) = 'array' then
    select a || coalesce(jsonb_agg(x), '[]'::jsonb) into r
      from jsonb_array_elements(b) x where not (a @> jsonb_build_array(x));
    return r;
  end if;
  if jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
    r := a;
    for k in select jsonb_object_keys(b) loop
      r := jsonb_set(r, array[k], public.hl_merge_json(a -> k, b -> k), true);
    end loop;
    return r;
  end if;
  return b;
end $$;

-- One stored value (localStorage strings). Only listed progress keys are merged; others: the newer write wins.
create or replace function public.hl_merge_val(k text, a text, b text)
returns text language plpgsql immutable set search_path to 'public' as $$
declare ja jsonb; jb jsonb;
begin
  if a is null then return b; end if;
  if b is null or a = b then return a; end if;
  if k !~ '^yoolmi-(tg-|v3-|v3g-|v3q-|hw-|qwater-|qc-|qm-|wm-|book-|wr-|tut-|tour|level$|owned$|souvenirs$|postcards$|map-restored$|vw-tools$|dia-words$|grad|planted|map-plant|qok-d)' then
    return b;
  end if;
  begin ja := a::jsonb; jb := b::jsonb; exception when others then return b; end;
  return public.hl_merge_json(ja, jb)::text;
end $$;

create or replace function public.save_state_v2(
  p_set jsonb, p_del text[] default '{}', p_base_at text default null,
  p_coins_delta int default 0, p_client_ver text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  uid uuid := auth.uid();
  cur jsonb; cur_at timestamptz; base timestamptz; conflict boolean := false;
  nd jsonb; k text; v text; at timestamptz; g int; newc int;
  prot text[] := array['yoolmi-coins', 'yoolmi-paid', 'yoolmi-pay', 'yoolmi-chat-ban', 'yoolmi-chat-strike'];
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_set is null then p_set := '{}'::jsonb; end if;
  if jsonb_typeof(p_set) <> 'object' then raise exception 'bad state'; end if;
  if pg_column_size(p_set) > 1048576 or coalesce(array_length(p_del, 1), 0) > 5000 then
    raise exception 'state too large' using errcode = '54000';
  end if;
  insert into public.profiles (id) values (uid) on conflict (id) do nothing;
  insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;

  select data, updated_at into cur, cur_at from public.user_state where user_id = uid for update;
  begin base := nullif(p_base_at, '')::timestamptz; exception when others then base := null; end;
  -- another phone saved after this phone last synced
  conflict := cur_at is not null and (base is null or cur_at > base);

  nd := coalesce(cur, '{}'::jsonb) - coalesce(p_del, '{}'::text[]);
  for k, v in select key, value from jsonb_each_text(p_set) loop
    if k = any(prot) or k not like 'yoolmi-%' then continue; end if;
    if conflict then
      nd := jsonb_set(nd, array[k], to_jsonb(public.hl_merge_val(k, cur ->> k, v)), true);
    else
      nd := jsonb_set(nd, array[k], to_jsonb(v), true);
    end if;
  end loop;
  if pg_column_size(nd) > 1048576 then raise exception 'state too large' using errcode = '54000'; end if;

  insert into public.user_state (user_id, data, client_ver, updated_at) values (uid, nd, left(p_client_ver, 40), clock_timestamp())
  on conflict (user_id) do update set data = excluded.data, client_ver = excluded.client_ver, updated_at = clock_timestamp()
  returning updated_at into at;

  -- carrots: this phone sends only how much it changed since the last sync
  select coalesce(carrot_grant, 0), carrots into g, newc from public.wallets where user_id = uid for update;
  newc := greatest(0, coalesce(newc, 0) + coalesce(p_coins_delta, 0) + coalesce(g, 0));
  update public.wallets set carrots = newc, carrot_grant = 0, updated_at = now() where user_id = uid;

  if p_set ?| array['yoolmi-nick', 'yoolmi-lang', 'yoolmi-age', 'yoolmi-country'] then
    update public.profiles set
      nickname = coalesce(left(nullif(nd->>'yoolmi-nick', ''), 24), nickname),
      lang = case when nd->>'yoolmi-lang' in ('ko', 'es') then nd->>'yoolmi-lang' else lang end,
      age_range = coalesce(left(nullif(nd->>'yoolmi-age', ''), 16), age_range),
      country_code = coalesce(left(nullif(trim(both '"' from nd->>'yoolmi-country'), ''), 4), country_code),
      last_seen_at = now()
    where id = uid;
  else
    update public.profiles set last_seen_at = now() where id = uid and last_seen_at < now() - interval '10 minutes';
  end if;

  return jsonb_build_object('carrots', newc, 'state_at', at::text,
    'state', case when conflict then nd else null end,
    'paid', exists (select 1 from public.enrollments e where e.user_id = uid and e.status = 'active'
                    and (e.ends_on is null or e.ends_on >= public.kst_today())));
end $$;

revoke all on function public.save_state_v2(jsonb, text[], text, int, text) from public, anon;
grant execute on function public.save_state_v2(jsonb, text[], text, int, text) to authenticated;
revoke all on function public.hl_merge_val(text, text, text) from public, anon, authenticated;
revoke all on function public.hl_merge_json(jsonb, jsonb) from public, anon, authenticated;

-- exact timestamp for the app to send back as p_base_at (get_my_state keeps its shape; this is a new field)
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
    'paid', exists (select 1 from public.enrollments e where e.user_id = uid and e.status = 'active'
                    and (e.ends_on is null or e.ends_on >= public.kst_today())),
    'enrollments', coalesce((select jsonb_agg(jsonb_build_object('class', class_code, 'status', status, 'starts_on', starts_on, 'ends_on', ends_on))
                             from public.enrollments where user_id = uid), '[]'::jsonb),
    'config', (select jsonb_object_agg(key, value) from public.app_config),
    'member_code', upper(left(uid::text, 8))
  ) into r;
  return r;
end $function$;
