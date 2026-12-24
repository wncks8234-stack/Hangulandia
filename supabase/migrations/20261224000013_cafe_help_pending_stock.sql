-- 2026-12-24: 알바 재고 = 주인 재고 − 아직 주인이 안 받은(claim 전) 알바생 사용분. 여러 알바생이 같은 재고를 겹쳐 쓰지 않게.
create or replace function public.cafe_host_pending_used(p_host uuid)
returns jsonb language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (
    select u.key k, sum(greatest(0, least(coalesce((u.value #>> '{}')::numeric, 0), 99)))::int n
      from public.cafe_help h, jsonb_each(h.used) u
     where h.host = p_host and h.claimed = false and jsonb_typeof(u.value) = 'number'
     group by u.key) t
$$;
revoke all on function public.cafe_host_pending_used(uuid) from public, anon, authenticated;

create or replace function public.cafe_help_start_v2(p_host uuid)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); lk jsonb; ut jsonb; pu jsonb; m jsonb := '{}'::jsonb; k text; v jsonb; n int; today_n int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  if p_host is null or p_host = uid or not public.cafe_is_student(p_host) then return jsonb_build_object('state', 'none'); end if;
  select coalesce(look, '{}'::jsonb) into lk from public.cafe_profiles where user_id = p_host;
  if lk is null or coalesce((lk->'shop'->>'open')::boolean, false) = false then return jsonb_build_object('state', 'closed'); end if;
  if exists(select 1 from public.cafe_help where host = p_host and helper = uid and day = public.kst_today()) then
    return jsonb_build_object('state', 'done'); end if;
  select count(*) into today_n from public.cafe_help where helper = uid and day = public.kst_today();
  if today_n >= 5 then return jsonb_build_object('state', 'limit', 'max', 5); end if;
  ut := public.cafe_host_used_today(p_host); pu := public.cafe_host_pending_used(p_host);
  for k, v in select * from jsonb_each(coalesce(lk->'shop'->'m', '{}'::jsonb)) loop
    if jsonb_typeof(v) = 'number' and length(k) <= 8 then
      n := least(greatest(0, floor((v #>> '{}')::numeric)::int) - coalesce((pu->>k)::int, 0), 5 - coalesce((ut->>k)::int, 0));
      if n > 0 then m := m || jsonb_build_object(k, n); end if;
    end if;
  end loop;
  return jsonb_build_object('state', 'ok', 'menus', m, 'left', 5 - today_n);
end $$;

create or replace function public.cafe_help_finish_v2(p_host uuid, p_served integer, p_coins integer, p_used jsonb)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); sv int; cn int; ut jsonb; pu jsonb; lk jsonb; u jsonb := '{}'::jsonb; k text; v jsonb; n int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_host is null or p_host = uid or not public.cafe_can_use() or not public.cafe_is_student(p_host) then return jsonb_build_object('ok', false); end if;
  if (select count(*) from public.cafe_help where helper = uid and day = public.kst_today()) >= 5 then return jsonb_build_object('ok', false, 'why', 'limit'); end if;
  perform pg_advisory_xact_lock(hashtext('cafe_help:' || p_host::text));
  sv := greatest(0, least(coalesce(p_served, 0), 3));
  cn := greatest(0, least(coalesce(p_coins, 0), sv * 60));
  ut := public.cafe_host_used_today(p_host); pu := public.cafe_host_pending_used(p_host);
  select coalesce(look->'shop'->'m', '{}'::jsonb) into lk from public.cafe_profiles where user_id = p_host;
  lk := coalesce(lk, '{}'::jsonb);
  if p_used is not null and jsonb_typeof(p_used) = 'object' and pg_column_size(p_used) < 1024 then
    for k, v in select * from jsonb_each(p_used) loop
      if jsonb_typeof(v) = 'number' and jsonb_typeof(lk->k) = 'number' then
        n := least(greatest(0, floor((v #>> '{}')::numeric)::int), 5 - coalesce((ut->>k)::int, 0), sv * 2,
                   greatest(0, floor((lk->>k)::numeric)::int) - coalesce((pu->>k)::int, 0));
        if n > 0 then u := u || jsonb_build_object(k, n); end if;
      end if;
    end loop;
  end if;
  insert into public.cafe_help (host, helper, day, served, coins, used)
  values (p_host, uid, public.kst_today(), sv, cn, u)
  on conflict (host, helper, day) do nothing;
  return jsonb_build_object('ok', found, 'coins', cn);
end $$;
