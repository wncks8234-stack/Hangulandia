-- 2026-12-24 율미 결정: 레벨 훈장. 강의 · 교재 100% + 앱 100%를 채운 레벨은 완주한 날을 남겨 영구 훈장으로 보여 줘요.
-- 더하기만 해요: 새 표 1개 + 함수 1개. 새로 저장하는 것은 (학생, 레벨, 완주한 날) 한 줄뿐이에요(사장님 허락 2026-12-24 13:42).
-- 훈장은 서버의 기록(web_progress, user_state)으로만 확인해서 줘요. 학생이 직접 쓸 수 없어요.
-- 계정을 지우면 함께 지워져요(auth.users on delete cascade).
create table if not exists public.level_badges (
  user_id uuid not null references auth.users(id) on delete cascade,
  level text not null check (level in ('LH','SS','GE')),
  done_at timestamptz not null default now(),
  primary key (user_id, level)
);
alter table public.level_badges enable row level security;
create policy "badges_own_read" on public.level_badges for select to authenticated using (user_id = auth.uid());
revoke insert, update, delete on public.level_badges from anon, authenticated;

create or replace function public.my_level_badges()
returns jsonb
language plpgsql
volatile
security definer
set search_path to 'public'
as $$
declare uid uuid := auth.uid(); d jsonb; c text; nw int; q int; n_all int; n_done int;
begin
  if uid is null then return '{}'::jsonb; end if;
  select data into d from public.user_state where user_id = uid;
  foreach c in array array['LH','SS','GE'] loop
    if exists (select 1 from public.level_badges where user_id = uid and level = c) then continue; end if;
    nw := case when c = 'LH' then 4 else 8 end;
    if d is not null and d->>('yoolmi-grad-' || c) = '1' then q := nw;
    else
      q := 0;
      while d is not null and q < nw and d->>('yoolmi-hw-' || c || '-w' || (q + 1)) = '1' loop q := q + 1; end loop;
    end if;
    select count(*), count(*) filter (where p.done) into n_all, n_done
      from public.web_lessons l left join public.web_progress p on p.lesson_id = l.id and p.user_id = uid
      where l.level = c;
    if q >= nw and n_all > 0 and n_done = n_all then
      insert into public.level_badges(user_id, level) values (uid, c) on conflict do nothing;
    end if;
  end loop;
  return coalesce((select jsonb_object_agg(level, done_at) from public.level_badges where user_id = uid), '{}'::jsonb);
end $$;
revoke all on function public.my_level_badges() from public, anon;
grant execute on function public.my_level_badges() to authenticated;
