-- 카페 친구 요청 · 수락 (2026-12-27 15:43 사장님: "무조건 서로 친구 개념 ... 요청을 보내면 그 사람이 수락하면 친구")
-- 새로 저장: 요청(누가 누구에게, 언제, 거절했나). 14일이 지나면 무효. 거절은 보낸 사람에게 알리지 않음(계속 '기다리는 중').
-- 서로 코드를 넣으면 수락 없이 바로 친구. 이미 적용됨(서버 migration 이름 cafe_friend_requests).

create table if not exists public.cafe_friend_requests (
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id   uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  declined boolean not null default false,
  primary key (from_id, to_id), check (from_id <> to_id)
);
create index if not exists cafe_friend_requests_to on public.cafe_friend_requests (to_id);
alter table public.cafe_friend_requests enable row level security;
revoke all on public.cafe_friend_requests from anon, authenticated;

create or replace function public.cafe_friend_list()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cd text; i int := 0;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  select code into cd from public.cafe_friend_codes where user_id = uid;
  while cd is null and i < 20 loop
    i := i + 1;
    insert into public.cafe_friend_codes (user_id, code) values (uid, lpad((100000 + floor(random() * 900000))::int::text, 6, '0'))
      on conflict do nothing;
    select code into cd from public.cafe_friend_codes where user_id = uid;
  end loop;
  return jsonb_build_object('state', 'ok', 'code', cd,
   'reqs', coalesce((
    select jsonb_agg(jsonb_build_object('id', p.id, 'nick', public.cafe_nick(p.nickname), 'cloth', left(coalesce(c.look->'eq'->>'cloth', ''), 16)) order by q.created_at)
      from public.cafe_friend_requests q join public.profiles p on p.id = q.from_id left join public.cafe_profiles c on c.user_id = p.id
     where q.to_id = uid and not q.declined and q.created_at > now() - interval '14 days' and public.cafe_is_student(p.id)), '[]'::jsonb),
   'sent', coalesce((
    select jsonb_agg(public.cafe_nick(p.nickname) order by q.created_at)
      from public.cafe_friend_requests q join public.profiles p on p.id = q.to_id
     where q.from_id = uid and q.created_at > now() - interval '14 days' and public.cafe_is_student(p.id)), '[]'::jsonb),
   'cafes', coalesce((
    select jsonb_agg(x order by (x->>'helped')::boolean, (x->>'open')::boolean desc, x->>'nick') from (
      select jsonb_build_object(
        'id', p.id, 'nick', public.cafe_nick(p.nickname), 'name', public.cafe_nm(c.cafe_name),
        'lv', least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))),
        'days', greatest(0, coalesce((c.look->>'days')::int, 0)),
        'open', coalesce((c.look->'shop'->>'open')::boolean, false),
        'room', left(coalesce(c.look->'eq'->>'room', 'wood'), 16),
        'cloth', left(coalesce(c.look->'eq'->>'cloth', ''), 16),
        'hearts', (select count(*) from public.cafe_hearts h where h.to_id = p.id),
        'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = p.id and h.day = public.kst_today()),
        'helped', exists(select 1 from public.cafe_help w where w.helper = uid and w.host = p.id and w.day = public.kst_today()),
        'fresh', f.created_at > now() - interval '1 day') x
      from public.cafe_friends f
      join public.profiles p on p.id = case when f.a = uid then f.b else f.a end
      left join public.cafe_profiles c on c.user_id = p.id
      where (f.a = uid or f.b = uid) and public.cafe_is_student(p.id)
      limit 50) t), '[]'::jsonb));
end $$;

create or replace function public.cafe_friend_join(p_a uuid, p_b uuid)
returns text language plpgsql security definer set search_path to 'public' as $$
begin
  perform pg_advisory_xact_lock(hashtext('cafe_friend:' || least(p_a, p_b)::text));
  perform pg_advisory_xact_lock(hashtext('cafe_friend:' || greatest(p_a, p_b)::text));
  if public.cafe_friend_count(p_a) >= 10 then return 'full'; end if;
  if public.cafe_friend_count(p_b) >= 10 then return 'full_them'; end if;
  insert into public.cafe_friends (a, b) values (least(p_a, p_b), greatest(p_a, p_b)) on conflict do nothing;
  delete from public.cafe_friend_requests where (from_id = p_a and to_id = p_b) or (from_id = p_b and to_id = p_a);
  return 'ok';
end $$;

create or replace function public.cafe_friend_add(p_code text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); cd text := left(regexp_replace(coalesce(p_code, ''), '[^0-9]', '', 'g'), 6); fr uuid; ms int; nk text;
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
  select public.cafe_nick(nickname) into nk from public.profiles where id = fr;
  if exists(select 1 from public.cafe_friend_requests where from_id = fr and to_id = uid and created_at > now() - interval '14 days') then
    return jsonb_build_object('state', public.cafe_friend_join(uid, fr), 'id', fr, 'nick', nk);
  end if;
  delete from public.cafe_friend_requests where from_id = uid and created_at <= now() - interval '14 days';
  if exists(select 1 from public.cafe_friend_requests where from_id = uid and to_id = fr) then return jsonb_build_object('state', 'waiting', 'nick', nk); end if;
  if (select count(*) from public.cafe_friend_requests where from_id = uid) >= 10 then return jsonb_build_object('state', 'sent_full'); end if;
  insert into public.cafe_friend_requests (from_id, to_id) values (uid, fr) on conflict do nothing;
  return jsonb_build_object('state', 'sent', 'nick', nk);
end $$;

create or replace function public.cafe_friend_answer(p_from uuid, p_yes boolean)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  if not exists(select 1 from public.cafe_friend_requests where from_id = p_from and to_id = uid and not declined and created_at > now() - interval '14 days')
     or not public.cafe_is_student(p_from) then return jsonb_build_object('state', 'gone'); end if;
  if coalesce(p_yes, false) then
    return jsonb_build_object('state', public.cafe_friend_join(uid, p_from), 'nick', (select public.cafe_nick(nickname) from public.profiles where id = p_from));
  end if;
  update public.cafe_friend_requests set declined = true where from_id = p_from and to_id = uid;
  return jsonb_build_object('state', 'no');
end $$;

create or replace function public.cafe_friends_clear()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  delete from public.cafe_friends where a = old.user_id or b = old.user_id;
  delete from public.cafe_friend_requests where from_id = old.user_id or to_id = old.user_id;
  return old;
end $$;

revoke all on function public.cafe_friend_join(uuid, uuid), public.cafe_friend_answer(uuid, boolean) from public, anon, authenticated;
grant execute on function public.cafe_friend_answer(uuid, boolean) to authenticated;
