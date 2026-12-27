-- 카페 친구 (2026-12-27 15:21 사장님: "카페에 친구 추가 기능 ... 친구 카페에 항상 들어갈 수 있고 일일 알바도 할 수 있게끔")
-- 저장하는 것: 내 친구 코드(숫자 6자리), 친구 관계(누구와 누구, 언제). 그 밖의 학생 정보는 없음.
-- 코드를 넣으면 바로 서로 친구. 도와주기 규칙(같은 친구 하루 1번, 하루 5번)은 그대로.
-- 추가만: 새 표 2개, 새 함수 3개, 카페 기록을 지울 때 친구 관계도 지우는 트리거 1개.

create table if not exists public.cafe_friend_codes (
  user_id uuid primary key references auth.users(id) on delete cascade,
  code    text not null unique check (code ~ '^[0-9]{6}$'),
  day     date,                      -- 틀린 코드를 넣은 날
  miss    int  not null default 0    -- 그날 틀린 횟수(마구 넣어 보기 막기)
);
create table if not exists public.cafe_friends (
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (a, b), check (a < b)
);
create index if not exists cafe_friends_b on public.cafe_friends (b);
alter table public.cafe_friend_codes enable row level security;
alter table public.cafe_friends enable row level security;
-- 정책 없음: 읽기 · 쓰기는 아래 함수로만.
revoke all on public.cafe_friend_codes, public.cafe_friends from anon, authenticated;

-- 내 코드 + 친구 카페 목록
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
  return jsonb_build_object('state', 'ok', 'code', cd, 'cafes', coalesce((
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

-- 코드로 친구 추가: ok · already · self · none(없는 코드) · full(50명) · wait(하루 20번 틀림)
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
  if (select count(*) from public.cafe_friends where a = uid or b = uid) >= 50
     or (select count(*) from public.cafe_friends where a = fr or b = fr) >= 50 then return jsonb_build_object('state', 'full'); end if;
  insert into public.cafe_friends (a, b) values (least(uid, fr), greatest(uid, fr)) on conflict do nothing;
  return jsonb_build_object('state', 'ok', 'id', fr, 'nick', (select public.cafe_nick(nickname) from public.profiles where id = fr));
end $$;

create or replace function public.cafe_friend_remove(p_id uuid)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_id is null then return jsonb_build_object('ok', false); end if;
  delete from public.cafe_friends where a = least(uid, p_id) and b = greatest(uid, p_id);
  return jsonb_build_object('ok', found);
end $$;

-- 학생이 기록을 초기화해 카페가 지워지면 친구 관계도 지움(하트 · 도와주기와 같은 규칙)
create or replace function public.cafe_friends_clear()
returns trigger language plpgsql security definer set search_path to 'public' as $$
begin
  delete from public.cafe_friends where a = old.user_id or b = old.user_id;
  return old;
end $$;
create trigger cafe_friends_clear after delete on public.cafe_profiles for each row execute function public.cafe_friends_clear();

-- 운영자끼리는 서로 보이게(시험용). 학생에게는 지금처럼 운영자가 안 보임
create or replace function public.cafe_is_student(p_id uuid)
returns boolean language sql stable security definer set search_path to 'public' as $$
  select p_id is not null
     and exists(select 1 from public.enrollments e where e.user_id = p_id and e.status = 'active'
                  and (e.ends_on is null or e.ends_on >= public.kst_today()))
     and (not exists(select 1 from public.profiles p where p.id = p_id and p.role = 'admin')
          or exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
$$;

revoke all on function public.cafe_friend_list(), public.cafe_friend_add(text), public.cafe_friend_remove(uuid), public.cafe_friends_clear() from public, anon, authenticated;
grant execute on function public.cafe_friend_list(), public.cafe_friend_add(text), public.cafe_friend_remove(uuid) to authenticated;
