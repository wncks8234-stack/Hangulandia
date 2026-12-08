-- "우리 반" for the Hangul cafe (owner approved 2026-12-08: build together with the cafe).
-- Classmates = students with an active enrollment in the same class_code.
-- Tables are private (own rows only); everything a classmate sees comes from the functions below.
-- Classmates never see: real name, email, country, carrots, payment.

create table if not exists public.cafe_profiles (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  cafe_name  text not null default '' check (char_length(cafe_name) <= 16),
  look       jsonb not null default '{}'::jsonb check (pg_column_size(look) < 4096),
  hide_rank  boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.cafe_weekly (
  user_id  uuid not null references public.profiles(id) on delete cascade,
  week     date not null,                 -- Monday (KST)
  correct  int  not null default 0 check (correct >= 0),
  day      date,
  day_n    int  not null default 0,
  primary key (user_id, week)
);

create table if not exists public.cafe_hearts (
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id   uuid not null references public.profiles(id) on delete cascade,
  day     date not null,
  primary key (from_id, to_id, day),
  check (from_id <> to_id)
);
create index if not exists cafe_hearts_to_idx on public.cafe_hearts (to_id);
create index if not exists cafe_weekly_week_idx on public.cafe_weekly (week);

alter table public.cafe_profiles enable row level security;
alter table public.cafe_weekly   enable row level security;
alter table public.cafe_hearts   enable row level security;
drop policy if exists cafe_profiles_own on public.cafe_profiles;
drop policy if exists cafe_weekly_own on public.cafe_weekly;
drop policy if exists cafe_hearts_own on public.cafe_hearts;
create policy cafe_profiles_own on public.cafe_profiles for select using (user_id = (select auth.uid()));
create policy cafe_weekly_own   on public.cafe_weekly   for select using (user_id = (select auth.uid()));
create policy cafe_hearts_own   on public.cafe_hearts   for select using (from_id = (select auth.uid()));

create or replace function public.cafe_week_start() returns date
language sql stable set search_path = public as $$
  select (date_trunc('week', (now() at time zone 'Asia/Seoul')))::date
$$;

create or replace function public.cafe_my_class() returns text
language sql stable security definer set search_path = public as $$
  select class_code from public.enrollments
   where user_id = auth.uid() and status = 'active'
   order by updated_at desc limit 1
$$;

-- save my cafe card (name, look, ranking visibility)
create or replace function public.cafe_profile_save(p_name text, p_look jsonb, p_hide boolean)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nm text;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  nm := left(regexp_replace(coalesce(p_name, ''), '[[:cntrl:]<>]', '', 'g'), 16);
  if p_look is null or jsonb_typeof(p_look) <> 'object' or pg_column_size(p_look) >= 4096 then raise exception 'bad look'; end if;
  insert into public.cafe_profiles (user_id, cafe_name, look, hide_rank, updated_at)
  values (uid, nm, p_look, coalesce(p_hide, false), now())
  on conflict (user_id) do update set cafe_name = excluded.cafe_name, look = excluded.look,
    hide_rank = excluded.hide_rank, updated_at = now();
  return jsonb_build_object('ok', true);
end $$;

-- count correct orders for this week: at most 10 per call, 150 per day
create or replace function public.cafe_add_correct(p_n int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); wk date := public.cafe_week_start(); td date := public.kst_today();
        n int := greatest(0, least(coalesce(p_n, 0), 10)); r public.cafe_weekly%rowtype; room int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  insert into public.cafe_weekly (user_id, week, correct, day, day_n) values (uid, wk, 0, td, 0)
  on conflict (user_id, week) do nothing;
  select * into r from public.cafe_weekly where user_id = uid and week = wk for update;
  if r.day is distinct from td then r.day_n := 0; end if;
  room := greatest(0, 150 - r.day_n); n := least(n, room);
  update public.cafe_weekly set correct = correct + n, day = td, day_n = r.day_n + n
   where user_id = uid and week = wk;
  if random() < 0.02 then delete from public.cafe_weekly where week < wk - 56; end if;
  return jsonb_build_object('added', n, 'week', r.correct + n);
end $$;

-- give a heart to a classmate (once per friend per day)
create or replace function public.cafe_heart(p_to uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class(); ok boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_to is null or p_to = uid then return jsonb_build_object('ok', false); end if;
  select exists(select 1 from public.enrollments where user_id = p_to and status = 'active' and class_code = my) into ok;
  if not ok then return jsonb_build_object('ok', false); end if;
  insert into public.cafe_hearts (from_id, to_id, day) values (uid, p_to, public.kst_today()) on conflict do nothing;
  return jsonb_build_object('ok', true, 'hearts', (select count(*) from public.cafe_hearts where to_id = p_to));
end $$;

-- cafe street: my classmates' cafes
create or replace function public.cafe_class_street()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  return jsonb_build_object('state', 'ok', 'cls', my, 'cafes', coalesce((
    select jsonb_agg(x order by x->>'me' desc, (x->>'hearts')::int desc) from (
      select jsonb_build_object(
        'id', e.user_id, 'me', (e.user_id = uid),
        'nick', coalesce(nullif(p.nickname, ''), '토순이 친구'),
        'name', coalesce(nullif(c.cafe_name, ''), ''),
        'look', coalesce(c.look, '{}'::jsonb),
        'hearts', (select count(*) from public.cafe_hearts h where h.to_id = e.user_id),
        'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = e.user_id and h.day = public.kst_today())
      ) x
      from public.enrollments e
      join public.profiles p on p.id = e.user_id
      left join public.cafe_profiles c on c.user_id = e.user_id
      where e.class_code = my and e.status = 'active'
      limit 60) t), '[]'::jsonb));
end $$;

-- this week: class jar (total) + ranking (top 3, me, the one just above me)
create or replace function public.cafe_class_week()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class(); wk date := public.cafe_week_start();
        total int; members int; ranked jsonb; me jsonb; above jsonb; myn int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  select count(*) into members from public.enrollments where class_code = my and status = 'active';
  select coalesce(sum(w.correct), 0) into total from public.cafe_weekly w
    join public.enrollments e on e.user_id = w.user_id and e.class_code = my and e.status = 'active'
   where w.week = wk;
  select coalesce(correct, 0) into myn from public.cafe_weekly where user_id = uid and week = wk;
  myn := coalesce(myn, 0);
  if members <= 3 then
    return jsonb_build_object('state', 'ok', 'total', total, 'members', members, 'mine', myn, 'rank', null);
  end if;
  with r as (
    select e.user_id, coalesce(nullif(p.nickname, ''), '토순이 친구') nick, coalesce(w.correct, 0) n,
           rank() over (order by coalesce(w.correct, 0) desc) rk
      from public.enrollments e
      join public.profiles p on p.id = e.user_id
      left join public.cafe_profiles c on c.user_id = e.user_id
      left join public.cafe_weekly w on w.user_id = e.user_id and w.week = wk
     where e.class_code = my and e.status = 'active' and (coalesce(c.hide_rank, false) = false or e.user_id = uid)
  )
  select jsonb_agg(jsonb_build_object('nick', nick, 'n', n, 'rank', rk, 'me', user_id = uid) order by rk) filter (where rk <= 3),
         (select jsonb_build_object('rank', rk, 'n', n) from r where user_id = uid),
         (select jsonb_build_object('nick', nick, 'n', n, 'rank', rk) from r
           where n > myn order by n asc limit 1)
    into ranked, me, above from r;
  return jsonb_build_object('state', 'ok', 'total', total, 'members', members, 'mine', myn,
    'top', coalesce(ranked, '[]'::jsonb), 'me', me, 'above', above);
end $$;

revoke all on function public.cafe_profile_save(text, jsonb, boolean) from public, anon;
revoke all on function public.cafe_add_correct(int) from public, anon;
revoke all on function public.cafe_heart(uuid) from public, anon;
revoke all on function public.cafe_class_street() from public, anon;
revoke all on function public.cafe_class_week() from public, anon;
revoke all on function public.cafe_my_class() from public, anon;
grant execute on function public.cafe_profile_save(text, jsonb, boolean) to authenticated;
grant execute on function public.cafe_add_correct(int) to authenticated;
grant execute on function public.cafe_heart(uuid) to authenticated;
grant execute on function public.cafe_class_street() to authenticated;
grant execute on function public.cafe_class_week() to authenticated;
grant execute on function public.cafe_my_class() to authenticated;
