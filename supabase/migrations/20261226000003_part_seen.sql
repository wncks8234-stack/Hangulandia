-- 본 강의 조각을 계정에 저장 (2026-12-26 08:34 율미 승인: "남은 점 하나 진행하자")
-- 학생 공간과 앱에서 본 조각이 서로 이어지게. 저장하는 것: 누가 · 어느 강의 · 몇 번 조각 · 언제. 그 밖의 학생 정보는 없음.
-- 추가만: 새 표 1개, 새 함수 1개, web_parts는 'seen'(내가 본 조각 번호)을 더해서 다시 만듦(응답에 키만 늘어남).

create table if not exists public.web_part_seen (
  user_id   uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  no        int  not null,
  seen_at   timestamptz not null default now(),
  primary key (user_id, lesson_id, no)
);
alter table public.web_part_seen enable row level security;
-- 정책 없음: 읽기 · 쓰기는 함수로만.

create or replace function public.web_part_seen_mark(p_lesson text, p_no int)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  if not exists (select 1 from public.web_lesson_parts where lesson_id = p_lesson and no = p_no) then
    return jsonb_build_object('ok', false, 'why', 'part'); end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  insert into public.web_part_seen (user_id, lesson_id, no) values (uid, p_lesson, p_no)
  on conflict (user_id, lesson_id, no) do nothing;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.web_part_seen_mark(text, int) from public;
revoke execute on function public.web_part_seen_mark(text, int) from anon;
grant execute on function public.web_part_seen_mark(text, int) to authenticated;

create or replace function public.web_parts(p_level text default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'lesson', l.id, 'level', l.level, 'no', l.no,
      'ready', l.bunny_video_id is not null,
      'open', case when uid is null then coalesce(l.is_free, false) else public.web_lesson_open(uid, l.id) end,
      'seconds', (select p.seconds from public.web_progress p where uid is not null and p.user_id = uid and p.lesson_id = l.id),
      'done', coalesce((select p.done from public.web_progress p where uid is not null and p.user_id = uid and p.lesson_id = l.id), false),
      'seen', coalesce((select jsonb_agg(s.no order by s.no) from public.web_part_seen s where uid is not null and s.user_id = uid and s.lesson_id = l.id), '[]'::jsonb),
      'parts', (select jsonb_agg(jsonb_build_object(
                  'no', x.no, 'ko', x.title_ko, 'es', x.title_es, 's', x.start_s, 'e', x.end_s,
                  'book', x.book_id, 'recall', x.recall) order by x.no)
                from public.web_lesson_parts x where x.lesson_id = l.id)
    ) order by l.level, l.no)
    from public.web_lessons l
    where (p_level is null or l.level = p_level)
      and exists (select 1 from public.web_lesson_parts x where x.lesson_id = l.id)
  ), '[]'::jsonb);
end $$;
