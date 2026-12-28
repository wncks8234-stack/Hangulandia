-- 2026-12-28 사장님: 닉네임 대신 카페 이름만 받음. 처음 한 번 정하고, 바꾸기는 일주일에 한 번.
-- 다른 학생에게 보이는 곳(카페 거리 · 순위 · 친구 · 도움 소식 · 단어 비)은 모두 카페 이름으로.
-- 더하기만: 학생 기록은 지우지 않음. 이름이 없으면 '토순이 카페'.
alter table public.cafe_profiles add column if not exists name_at timestamptz;

create or replace function public.cafe_lb(p_name text) returns text
language sql immutable set search_path to 'public' as $$
  select case when public.cafe_nm(p_name) = '' then '토순이 카페' else public.cafe_nm(p_name) end
$$;
create or replace function public.cafe_label(p_id uuid) returns text
language sql stable security definer set search_path to 'public' as $$
  select public.cafe_lb((select cafe_name from public.cafe_profiles where user_id = p_id))
$$;

-- 이름 하나를 규칙대로 넣기(안에서만 씀). 돌려주는 name = 지금 서버의 이름
create or replace function public.cafe_name_put(p_uid uuid, p_name text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare nm text; cur text; at_ timestamptz;
begin
  nm := btrim(left(btrim(regexp_replace(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), '\s+', ' ', 'g')), 16));
  insert into public.cafe_profiles (user_id) values (p_uid) on conflict (user_id) do nothing;
  select cafe_name, name_at into cur, at_ from public.cafe_profiles where user_id = p_uid for update;
  cur := coalesce(cur, '');
  if nm = '' or nm = cur then return jsonb_build_object('state', 'same', 'name', cur); end if;
  if not public.cafe_name_ok(nm) then return jsonb_build_object('state', 'bad', 'name', cur); end if;
  if cur <> '' and at_ > now() - interval '7 days' then
    return jsonb_build_object('state', 'wait', 'name', cur, 'left', greatest(1, ceil(extract(epoch from at_ + interval '7 days' - now()) / 86400))::int);
  end if;
  update public.cafe_profiles set cafe_name = nm, name_at = now(), updated_at = now() where user_id = p_uid;
  return jsonb_build_object('state', 'ok', 'name', nm);
end $$;

create or replace function public.cafe_name_set(p_name text) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  return public.cafe_name_put(uid, p_name);
end $$;

create or replace function public.cafe_profile_save_v2(p_name text, p_look jsonb, p_hide boolean) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_look is null or jsonb_typeof(p_look) <> 'object' or pg_column_size(p_look) >= 4096 then raise exception 'bad look'; end if;
  insert into public.cafe_profiles (user_id, look, hide_rank, updated_at)
  values (uid, p_look, coalesce(p_hide, false), now())
  on conflict (user_id) do update set look = excluded.look, hide_rank = excluded.hide_rank, updated_at = now();
  r := public.cafe_name_put(uid, p_name);
  return jsonb_build_object('ok', true, 'name_ok', r->>'state' <> 'bad', 'name', r->>'name', 'name_state', r->>'state');
end $$;

-- 옛 앱이 부르는 저장도 같은 규칙으로
create or replace function public.cafe_profile_save(p_name text, p_look jsonb, p_hide boolean) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
begin
  perform public.cafe_profile_save_v2(p_name, p_look, p_hide);
  return jsonb_build_object('ok', true);
end $$;

-- 보여 주는 함수들: 닉네임 자리에 카페 이름. 지금 있는 함수에서 그 부분만 바꿈(나머지 내용은 그대로)
do $mig$
declare f text; d text; o text; k text[];
begin
  foreach f in array array['cafe_school_street','cafe_school_week','cafe_school_regulars','cafe_visit_v2','cafe_friend_list','cafe_friend_add','cafe_friend_answer','cafe_help_claim','rain_board'] loop
    select pg_get_functiondef(p.oid) into d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = f;
    if d is null then raise exception '함수 없음 %', f; end if;
    o := d;
    foreach k slice 1 in array array[
      ['jsonb_agg(public.cafe_nick(p.nickname) order by', 'jsonb_agg(public.cafe_label(p.id) order by'],
      ['select public.cafe_nick(nickname) into nk from public.profiles where id = fr;', 'nk := public.cafe_label(fr);'],
      ['(select public.cafe_nick(nickname) from public.profiles where id = p_from)', 'public.cafe_label(p_from)'],
      ['coalesce(nullif(p.nickname, ''''), ''토순이 친구'')', 'public.cafe_label(c.helper)'],
      ['public.cafe_nick(p.nickname) ilike', 'public.cafe_lb(c.cafe_name) ilike'],
      ['public.cafe_nick(p.nickname)', 'public.cafe_lb(c.cafe_name)'],
      ['public.cafe_nm(c.cafe_name)', 'public.cafe_lb(c.cafe_name)']] loop
      d := replace(d, k[1], k[2]);
    end loop;
    if position('nickname' in d) > 0 then raise exception '닉네임이 남음 %', f; end if;
    if d <> o then execute d; end if;
  end loop;
end $mig$;

revoke all on function public.cafe_lb(text), public.cafe_label(uuid), public.cafe_name_put(uuid, text), public.cafe_name_set(text) from public, anon, authenticated;
grant execute on function public.cafe_name_set(text) to authenticated;
