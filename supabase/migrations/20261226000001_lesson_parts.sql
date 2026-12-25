-- 강의 조각 (2026-12-26 율미 승인: "응 다 해봐")
-- 50분 강의 파일은 그대로 두고, 시작·끝 시각으로 학습 목표 단위 조각을 나눠요.
-- 조각마다 앱 책(book_id)과 이어지고, 떠올리기 1문제(recall)를 둘 수 있어요.
-- 학생 데이터는 새로 저장하지 않아요. 시청 기록은 기존 web_progress 그대로.
-- 추가만: 새 표 1개, 새 함수 3개. 기존 표 · 함수는 바꾸지 않아요.

create table if not exists public.web_lesson_parts (
  lesson_id  text not null references public.web_lessons(id) on delete cascade,
  no         int  not null check (no between 1 and 40),
  title_ko   text not null check (char_length(title_ko) between 1 and 60),
  title_es   text check (char_length(title_es) <= 80),
  start_s    int  not null check (start_s >= 0),
  end_s      int  not null,
  book_id    text check (book_id ~ '^[a-z0-9]{2,12}$'),
  recall     jsonb,
  updated_at timestamptz not null default now(),
  primary key (lesson_id, no),
  check (end_s > start_s and end_s - start_s <= 1800)
);
alter table public.web_lesson_parts enable row level security;
-- 정책 없음: 읽기 · 쓰기는 아래 함수로만.

-- 학생(학생 공간 · 앱): 레벨(없으면 전체)의 조각 목록. 영상이 연결된 강의만 ready.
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
revoke all on function public.web_parts(text) from public;
grant execute on function public.web_parts(text) to anon, authenticated;

-- 관리자: 한 강의의 조각을 통째로 바꿔요(율미가 검토 화면에서 저장).
create or replace function public.admin_lesson_parts_set(p_lesson text, p_parts jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n int;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if not exists (select 1 from public.web_lessons where id = p_lesson) then return jsonb_build_object('ok', false, 'why', 'lesson'); end if;
  if jsonb_typeof(coalesce(p_parts, '[]'::jsonb)) <> 'array' or jsonb_array_length(coalesce(p_parts, '[]'::jsonb)) > 40 then
    return jsonb_build_object('ok', false, 'why', 'shape'); end if;
  delete from public.web_lesson_parts where lesson_id = p_lesson;
  insert into public.web_lesson_parts (lesson_id, no, title_ko, title_es, start_s, end_s, book_id, recall)
  select p_lesson, (e.ord)::int, left(trim(e.v->>'ko'), 60), nullif(left(trim(coalesce(e.v->>'es', '')), 80), ''),
         greatest(0, (e.v->>'s')::int), (e.v->>'e')::int, nullif(e.v->>'book', ''),
         case when jsonb_typeof(e.v->'recall') = 'object' then e.v->'recall' end
  from jsonb_array_elements(coalesce(p_parts, '[]'::jsonb)) with ordinality as e(v, ord);
  get diagnostics n = row_count;
  begin
    insert into public.admin_log (admin_id, action, detail)
    values (auth.uid(), 'lesson_parts', jsonb_build_object('lesson', p_lesson, 'n', n));
  exception when others then null; end;
  return jsonb_build_object('ok', true, 'n', n);
end $$;
revoke all on function public.admin_lesson_parts_set(text, jsonb) from public;
grant execute on function public.admin_lesson_parts_set(text, jsonb) to authenticated;

-- 진도 저장 v2: 조각을 건너뛰어 보면 위치가 끝 가까이 가도 실제로 본 시간이 적을 수 있어요.
-- 그래서 '다 봄'은 위치 90% + 실제로 본 시간(watched_s) 80% 둘 다일 때만. 나머지(환불용 watched_s 등)는 v1과 같아요.
create or replace function public.web_save_progress_v2(p_lesson text, p_seconds integer, p_duration integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v_old int; v_at timestamptz; v_add int; v_w int; v_tot int; v_done boolean;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false); end if;
  p_seconds := greatest(0, least(coalesce(p_seconds,0), 36000));
  p_duration := nullif(greatest(0, least(coalesce(p_duration,0), 36000)), 0);
  select seconds, updated_at, coalesce(watched_s, 0) into v_old, v_at, v_tot from public.web_progress where user_id = uid and lesson_id = p_lesson;
  v_add := greatest(0, least(p_seconds - coalesce(v_old, 0), 60));
  v_w := greatest(0, least(p_seconds - coalesce(v_old, 0), 60,
           case when v_at is null then 60 else extract(epoch from now() - v_at)::int + 5 end));
  v_done := p_duration is not null and p_seconds >= p_duration * 0.9 and coalesce(v_tot, 0) + v_w >= p_duration * 0.8;
  insert into public.web_progress (user_id, lesson_id, seconds, duration, done, updated_at, watched_s)
  values (uid, p_lesson, p_seconds, p_duration, v_done, now(), v_w)
  on conflict (user_id, lesson_id) do update set seconds = excluded.seconds,
    duration = coalesce(excluded.duration, web_progress.duration),
    done = web_progress.done or excluded.done, updated_at = now(),
    watched_s = web_progress.watched_s + excluded.watched_s;
  if v_add > 0 then
    insert into public.web_study_days (user_id, day, seconds) values (uid, public.web_user_today(uid), v_add)
    on conflict (user_id, day) do update set seconds = web_study_days.seconds + excluded.seconds;
  end if;
  return jsonb_build_object('ok', true, 'done', v_done);
end $$;
revoke all on function public.web_save_progress_v2(text, integer, integer) from public;
grant execute on function public.web_save_progress_v2(text, integer, integer) to authenticated;
