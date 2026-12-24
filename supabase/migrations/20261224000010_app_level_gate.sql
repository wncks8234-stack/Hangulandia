-- 사장님 2026-12-24 21:06: 앱은 누구나 씨앗 1-1부터, 산 레벨까지만 열림.
-- 1) app_max_level: 그 학생이 앱에서 할 수 있는 가장 높은 레벨 (0 씨앗 · 1 새싹 · 2 꽃잎 · -1 이용 중 아님)
create or replace function public.app_max_level(p_user uuid)
 returns integer
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select case when exists (select 1 from public.profiles where id = p_user and role = 'admin') then 2
    else coalesce((select max(case class_code when 'LH' then 0 when 'SS' then 1 when 'GE' then 2 end)
                   from public.enrollments
                   where user_id = p_user and status = 'active' and (ends_on is null or ends_on >= public.kst_today())), -1) end;
$function$;
revoke all on function public.app_max_level(uuid) from public, anon, authenticated;

-- 2) 저장할 때 서버가 다시 확인: 산 레벨보다 높은 yoolmi-level은 산 레벨로 낮춰 저장. 공부 기록은 건드리지 않음.
create or replace function public.user_state_level_guard()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare m int; j jsonb; lv numeric; pl numeric;
begin
  if new.data is null or not (new.data ? 'yoolmi-level') then return new; end if;
  m := public.app_max_level(new.user_id);
  if m < 0 or m >= 2 then return new; end if;
  begin
    j := (new.data ->> 'yoolmi-level')::jsonb;
    if jsonb_typeof(j) <> 'object' then return new; end if;
    lv := (j ->> 'level')::numeric; pl := (j ->> 'place')::numeric;
  exception when others then return new; end;
  if coalesce(lv, 0) > m or coalesce(pl, 0) > m then
    j := j || jsonb_build_object('level', least(coalesce(lv, 0), m), 'place', least(coalesce(pl, 0), m));
    new.data := jsonb_set(new.data, '{yoolmi-level}', to_jsonb(j::text), true);
  end if;
  return new;
end $function$;
revoke all on function public.user_state_level_guard() from public, anon, authenticated;
create trigger user_state_level_guard before insert or update of data on public.user_state
  for each row execute function public.user_state_level_guard();

-- 3) get_my_state가 app_level도 알려 줌 (나머지는 그대로)
CREATE OR REPLACE FUNCTION public.get_my_state()
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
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
    'app_level', public.app_max_level(uid),
    'enrollments', coalesce((select jsonb_agg(jsonb_build_object('class', class_code, 'status', status, 'starts_on', starts_on, 'ends_on', ends_on))
                             from public.enrollments where user_id = uid), '[]'::jsonb),
    'config', (select jsonb_object_agg(key, value) from public.app_config),
    'member_code', upper(left(uid::text, 8))
  ) into r;
  return r;
end $function$;
