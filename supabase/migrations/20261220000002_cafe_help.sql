-- 2026-12-20 owner 승인: 친구 카페 "일일 알바".
-- 같은 반 친구가 내 카페에서 3명짜리 미니 영업을 대신 해 주고, 번 코인 반을 나에게 남긴다.
-- 친구마다 하루 1번. 주인은 "알바 받기"를 켜고 끌 수 있다 (look.shop.open, 학생 앱이 보냄).
-- 저장하는 것: 누가(helper) 누구 카페(host)에서, 날짜, 받은 손님 수, 남긴 코인, 쓴 재료 개수. 받아 간 기록은 30일 뒤 지움.
-- 실명·이메일·나라·당근·결제는 보내지 않는다. 더하기만 (새 표 1개, 새 함수 4개).

create table if not exists public.cafe_help (
  id         bigint generated always as identity primary key,
  host       uuid not null references public.profiles(id) on delete cascade,
  helper     uuid not null references public.profiles(id) on delete cascade,
  day        date not null,
  served     int  not null default 0 check (served between 0 and 10),
  coins      int  not null default 0 check (coins between 0 and 300),
  used       jsonb not null default '{}'::jsonb check (pg_column_size(used) < 1024),
  claimed    boolean not null default false,
  created_at timestamptz not null default now(),
  check (host <> helper),
  unique (host, helper, day)
);
create index if not exists cafe_help_host_idx on public.cafe_help (host, claimed);
create index if not exists cafe_help_helper_idx on public.cafe_help (helper);

alter table public.cafe_help enable row level security;
drop policy if exists cafe_help_own on public.cafe_help;
create policy cafe_help_own on public.cafe_help for select to authenticated
  using (host = (select auth.uid()) or helper = (select auth.uid()));

-- 알바 시작: 같은 반, 가게가 열려 있음, 오늘 아직 안 함
create or replace function public.cafe_help_start(p_host uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class(); lk jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null then return jsonb_build_object('state', 'noclass'); end if;
  if p_host is null or p_host = uid then return jsonb_build_object('state', 'none'); end if;
  if not exists(select 1 from public.enrollments where user_id = p_host and status = 'active' and class_code = my) then
    return jsonb_build_object('state', 'none'); end if;
  select coalesce(look, '{}'::jsonb) into lk from public.cafe_profiles where user_id = p_host;
  if lk is null or coalesce((lk->'shop'->>'open')::boolean, false) = false then return jsonb_build_object('state', 'closed'); end if;
  if exists(select 1 from public.cafe_help where host = p_host and helper = uid and day = public.kst_today()) then
    return jsonb_build_object('state', 'done'); end if;
  return jsonb_build_object('state', 'ok', 'menus', coalesce(lk->'shop'->'m', '{}'::jsonb));
end $$;

-- 알바 끝: 기록 남기기 (친구마다 하루 1번)
create or replace function public.cafe_help_finish(p_host uuid, p_served int, p_coins int, p_used jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); my text := public.cafe_my_class();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if my is null or p_host is null or p_host = uid then return jsonb_build_object('ok', false); end if;
  if not exists(select 1 from public.enrollments where user_id = p_host and status = 'active' and class_code = my) then
    return jsonb_build_object('ok', false); end if;
  if p_used is null or jsonb_typeof(p_used) <> 'object' or pg_column_size(p_used) >= 1024 then p_used := '{}'::jsonb; end if;
  insert into public.cafe_help (host, helper, day, served, coins, used)
  values (p_host, uid, public.kst_today(), greatest(0, least(coalesce(p_served, 0), 10)), greatest(0, least(coalesce(p_coins, 0), 300)), p_used)
  on conflict (host, helper, day) do nothing;
  return jsonb_build_object('ok', found);
end $$;

-- 주인: 아직 안 받은 알바 기록 받기 (받은 것은 표시, 30일 지난 받은 기록은 지움)
create or replace function public.cafe_help_claim()
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); res jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  with c as (
    update public.cafe_help h set claimed = true
     where h.host = uid and h.claimed = false
    returning h.helper, h.served, h.coins, h.used, h.created_at)
  select coalesce(jsonb_agg(jsonb_build_object(
           'nick', coalesce(nullif(p.nickname, ''), '토순이 친구'),
           'served', c.served, 'coins', c.coins, 'used', c.used) order by c.created_at), '[]'::jsonb)
    into res from c left join public.profiles p on p.id = c.helper;
  delete from public.cafe_help where claimed = true and created_at < now() - interval '30 days' and host = uid;
  return jsonb_build_object('state', 'ok', 'rows', res);
end $$;

-- 주인: 안 받은 알바 수 (카페 탭 알림 점)
create or replace function public.cafe_help_pending()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('state', 'ok', 'n', (select count(*) from public.cafe_help where host = auth.uid() and claimed = false))
$$;

revoke all on function public.cafe_help_start(uuid) from public, anon;
revoke all on function public.cafe_help_finish(uuid, int, int, jsonb) from public, anon;
revoke all on function public.cafe_help_claim() from public, anon;
revoke all on function public.cafe_help_pending() from public, anon;
grant execute on function public.cafe_help_start(uuid) to authenticated;
grant execute on function public.cafe_help_finish(uuid, int, int, jsonb) to authenticated;
grant execute on function public.cafe_help_claim() to authenticated;
grant execute on function public.cafe_help_pending() to authenticated;
