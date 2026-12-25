-- owner 2026-12-25 20:55 승인: 학생 공간 온보딩을 봤다는 표시를 계정에 저장(휴대폰 · PC에서 두 번 안 보이게).
-- 저장하는 것: 결제 확인 화면을 본 시각 · 처음 온보딩을 본 시각 · 홈 화면 아이콘으로 처음 연 시각. 더하기만.
create table if not exists public.web_onboard (
  user_id uuid primary key references auth.users(id) on delete cascade,
  ready_at timestamptz, seen_at timestamptz, icon_at timestamptz
);
alter table public.web_onboard enable row level security;
revoke all on table public.web_onboard from anon, authenticated;
grant select on table public.web_onboard to authenticated;
drop policy if exists web_onboard_read_own on public.web_onboard;
create policy web_onboard_read_own on public.web_onboard for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.web_onb(p_mark text default null)
 returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare uid uuid := auth.uid(); r public.web_onboard;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_mark is not null then
    if p_mark not in ('ready','seen','icon') then raise exception 'bad mark'; end if;
    insert into public.web_onboard as o (user_id, ready_at, seen_at, icon_at)
    values (uid, case when p_mark='ready' then now() end, case when p_mark='seen' then now() end, case when p_mark='icon' then now() end)
    on conflict (user_id) do update set
      ready_at = coalesce(o.ready_at, excluded.ready_at),
      seen_at = coalesce(o.seen_at, excluded.seen_at),
      icon_at = coalesce(o.icon_at, excluded.icon_at);
  end if;
  select * into r from public.web_onboard where user_id = uid;
  return jsonb_build_object('ready', r.ready_at is not null, 'seen', r.seen_at is not null, 'icon', r.icon_at is not null,
    'gift', coalesce((select note like '%gift%' from public.web_purchases where user_id = uid and status = 'active' order by starts_at desc limit 1), false));
end $$;
revoke all on function public.web_onb(text) from public, anon;
grant execute on function public.web_onb(text) to authenticated;
