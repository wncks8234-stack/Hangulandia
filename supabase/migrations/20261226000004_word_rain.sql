-- 단어 비(학생 공간 웹 게임) 주간 순위 (2026-12-26 10:46 율미 승인: "서버에 순위 표를 만들고 ... 넣을까요?" "응")
-- 저장하는 것: 누가 · 어느 주 · 최고 점수 · 그 판의 단어 수와 콤보, 내 최고 기록, 오늘 맞힌 단어 수(당근 하루 한 번). 그 밖의 학생 정보는 없음.
-- 친구에게 보이는 것: 닉네임(카페와 같은 이름 거르기)과 점수뿐. 운영자 · 순위 숨김 학생은 목록에 안 나옴.
-- 추가만: 새 표 2개, 새 함수 4개.

create table if not exists public.rain_scores (
  user_id    uuid not null references auth.users(id) on delete cascade,
  week       date not null,
  best       int  not null default 0,
  words      int  not null default 0,
  combo      int  not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, week)
);
create index if not exists rain_scores_week_best on public.rain_scores (week, best desc);

create table if not exists public.rain_me (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  best     int  not null default 0,
  day      date,
  words    int  not null default 0,   -- 오늘 맞힌 단어 수
  paid     boolean not null default false, -- 오늘 당근을 받았나
  run      uuid,                      -- 지금 하는 판(한 번만 씀)
  run_at   timestamptz
);
alter table public.rain_scores enable row level security;
alter table public.rain_me enable row level security;
-- 정책 없음: 읽기 · 쓰기는 아래 함수로만.

-- 한 주의 시작: 월요일 06:00 UTC = 한국 월요일 오후 3시 = 멕시코 월요일 0시
create or replace function public.rain_week()
returns date language sql stable set search_path to 'public' as $$
  select (date_trunc('week', (now() at time zone 'UTC') - interval '6 hours'))::date
$$;

create or replace function public.rain_board()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); wk date := public.rain_week(); top jsonb; me jsonb; cnt int; m public.rain_me; td date := public.kst_today();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  select * into m from public.rain_me where user_id = uid;
  with r as (
    select s.user_id, public.cafe_nick(p.nickname) nick, s.best n, s.updated_at at,
           rank() over (order by s.best desc) rk
      from public.rain_scores s
      join public.profiles p on p.id = s.user_id
      left join public.cafe_profiles c on c.user_id = s.user_id
     where s.week = wk and s.best > 0
       and (s.user_id = uid or (public.cafe_is_student(s.user_id) and coalesce(c.hide_rank, false) = false))
  )
  select count(*)::int,
         jsonb_agg(jsonb_build_object('nick', nick, 'n', n, 'rank', rk, 'me', user_id = uid) order by rk, at) filter (where rk <= 60),
         (select jsonb_build_object('rank', rk, 'n', n) from r where user_id = uid)
    into cnt, top, me from r;
  return jsonb_build_object('state', 'ok', 'players', coalesce(cnt, 0),
    'top', coalesce(top, '[]'::jsonb), 'me', me, 'best', coalesce(m.best, 0),
    'today', case when m.day = td then m.words else 0 end,
    'paid', coalesce(m.day = td and m.paid, false),
    'reset', ((wk + 7)::timestamp + interval '6 hours') at time zone 'UTC');
end $$;

create or replace function public.rain_start()
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); r uuid := gen_random_uuid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('ok', false); end if;
  insert into public.rain_me (user_id, run, run_at) values (uid, r, now())
  on conflict (user_id) do update set run = excluded.run, run_at = excluded.run_at;
  return jsonb_build_object('ok', true, 'run', r);
end $$;

-- 한 판 저장. 시작할 때 받은 번호를 한 번만 쓰고, 걸린 시간과 단어 수로 나올 수 없는 점수는 받지 않음.
create or replace function public.rain_finish(p_run uuid, p_points int, p_words int, p_combo int)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); m public.rain_me; td date := public.kst_today(); wk date := public.rain_week();
        secs numeric; gave int := 0; w int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into m from public.rain_me where user_id = uid for update;
  if not found or p_run is null or m.run is distinct from p_run then return jsonb_build_object('ok', false, 'why', 'run'); end if;
  update public.rain_me set run = null where user_id = uid;
  secs := extract(epoch from now() - m.run_at);
  if not public.cafe_can_use() then return jsonb_build_object('ok', false, 'why', 'noclass'); end if;
  if p_points is null or p_words is null or p_combo is null or p_points < 0 or p_words < 0 or p_combo < 0 or p_combo > p_words
     or secs > 3600 or p_words > secs * 1.8 + 5
     or p_points > p_words * 100 + (p_words / 7 + 1) * 400 then
    return jsonb_build_object('ok', false, 'why', 'score'); end if;
  if p_words = 0 then return jsonb_build_object('ok', true, 'gave', 0); end if;
  w := case when m.day = td then m.words else 0 end + p_words;
  if w >= 15 and not (m.day is not distinct from td and m.paid) then
    gave := 5;
    insert into public.wallets (user_id) values (uid) on conflict (user_id) do nothing;
    update public.wallets set carrot_grant = coalesce(carrot_grant, 0) + gave where user_id = uid;
  end if;
  update public.rain_me set best = greatest(m.best, p_points), day = td, words = w,
    paid = (m.day is not distinct from td and m.paid) or gave > 0 where user_id = uid;
  insert into public.rain_scores (user_id, week, best, words, combo) values (uid, wk, p_points, p_words, p_combo)
  on conflict (user_id, week) do update set best = excluded.best, words = excluded.words, combo = excluded.combo, updated_at = now()
    where excluded.best > public.rain_scores.best;
  return jsonb_build_object('ok', true, 'gave', gave, 'best', greatest(m.best, p_points), 'new', p_points > m.best);
end $$;

revoke all on function public.rain_week(), public.rain_board(), public.rain_start(), public.rain_finish(uuid, int, int, int) from public, anon;
grant execute on function public.rain_board(), public.rain_start(), public.rain_finish(uuid, int, int, int) to authenticated;

-- 계정 '공부 기록 초기화'에 단어 비 기록도 넣음 (나머지는 그대로)
create or replace function public.reset_or_delete_my_account()
returns jsonb language plpgsql security definer set search_path to 'public', 'auth' as $$
declare uid uuid := auth.uid(); keep boolean;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  keep := exists (select 1 from public.enrollments where user_id = uid and status = 'active' and (ends_on is null or ends_on >= public.kst_today()))
       or exists (select 1 from public.web_purchases where user_id = uid and status = 'active' and ends_at > now())
       or exists (select 1 from public.staff_accounts s join auth.users u on lower(u.email) = lower(s.email) where u.id = uid);
  if not keep then
    perform public.delete_my_account();
    return jsonb_build_object('ok', true, 'mode', 'deleted');
  end if;
  update public.user_state set data = '{}'::jsonb, updated_at = now() where user_id = uid;
  update public.wallets set carrots = 0, carrot_grant = 0, cafe_coins = 0, cafe_coin_grant = 0, items = '{}'::jsonb, updated_at = now() where user_id = uid;
  delete from public.web_progress where user_id = uid;
  delete from public.web_study_days where user_id = uid;
  delete from public.cafe_profiles where user_id = uid;
  delete from public.cafe_weekly where user_id = uid;
  delete from public.cafe_hearts where from_id = uid or to_id = uid;
  delete from public.cafe_help where host = uid or helper = uid;
  delete from public.rain_scores where user_id = uid;
  delete from public.rain_me where user_id = uid;
  update public.profiles set nickname = null, age_range = null, country_code = null where id = uid;
  insert into public.admin_log (admin_id, target_id, action, detail) values (uid, uid, 'self_reset', '{}'::jsonb);
  perform public.staff_sync(uid);
  return jsonb_build_object('ok', true, 'mode', 'reset');
end $$;
