-- 카페 친구는 10명까지 (2026-12-27 15:40 사장님). 이용 기간이 끝나 목록에 안 보이는 친구는 세지 않음
create or replace function public.cafe_friend_count(p_id uuid)
returns int language sql stable security definer set search_path to 'public' as $$
  select count(*)::int from public.cafe_friends f
   where (f.a = p_id or f.b = p_id) and public.cafe_is_student(case when f.a = p_id then f.b else f.a end)
$$;
revoke all on function public.cafe_friend_count(uuid) from public, anon, authenticated;

create or replace function public.cafe_friend_add(p_code text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cd text := left(regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g'), 6); fr uuid; ms int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  insert into public.cafe_friend_codes (user_id, code) values (uid, lpad((100000 + floor(random() * 900000))::int::text, 6, '0')) on conflict do nothing;
  select case when day = public.kst_today() then miss else 0 end into ms from public.cafe_friend_codes where user_id = uid for update;
  if coalesce(ms, 0) >= 20 then return jsonb_build_object('state', 'wait'); end if;
  select user_id into fr from public.cafe_friend_codes where code = cd;
  if fr = uid then return jsonb_build_object('state', 'self'); end if;
  if fr is null or not public.cafe_is_student(fr) then
    update public.cafe_friend_codes set day = public.kst_today(), miss = coalesce(ms, 0) + 1 where user_id = uid;
    return jsonb_build_object('state', 'none');
  end if;
  if exists(select 1 from public.cafe_friends where a = least(uid, fr) and b = greatest(uid, fr)) then return jsonb_build_object('state', 'already'); end if;
  if public.cafe_friend_count(uid) >= 10 then return jsonb_build_object('state', 'full'); end if;
  if public.cafe_friend_count(fr) >= 10 then return jsonb_build_object('state', 'full_them'); end if;
  insert into public.cafe_friends (a, b) values (least(uid, fr), greatest(uid, fr)) on conflict do nothing;
  return jsonb_build_object('state', 'ok', 'id', fr, 'nick', (select public.cafe_nick(nickname) from public.profiles where id = fr));
end $$;
