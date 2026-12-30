-- 조각을 모두 보면 그 강의는 '다 들음' (2026-12-30 사장님). **아직 적용 안 함.** 새 홈페이지를 올릴 때 같이(20261230000006 다음).
-- 까닭: 전에는 마지막에 보던 곳이 영상의 90%를 넘어야만 다 들음이라, 조각 순서를 바꿔 들으면 시험이 안 열렸음. 옛 기준도 그대로 둠(더하기만).
-- 속이기 막기: 조각 표시만 보내서는 안 되고, 실제로 본 시간(watched_s)이 영상의 70%를 넘어야 함(1.5배속으로 90%씩 봐도 80%쯤 쌓임).
-- 이름 순서로 web_progress_free_guard보다 먼저 돌아서, 무료 학생은 여전히 다 들음이 안 켜짐
-- 되돌리기: drop trigger web_progress_all_parts on public.web_progress; drop trigger web_part_seen_done on public.web_part_seen;
create or replace function public.web_progress_all_parts() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare v_n integer; v_end integer; v_seen integer;
begin
  if new.done then return new; end if;
  select count(*), max(end_s) into v_n, v_end from public.web_lesson_parts where lesson_id = new.lesson_id;
  if coalesce(v_n, 0) = 0 or coalesce(new.watched_s, 0) < v_end * 0.7 then return new; end if;
  select count(*) into v_seen from public.web_part_seen s join public.web_lesson_parts x on x.lesson_id = s.lesson_id and x.no = s.no
    where s.user_id = new.user_id and s.lesson_id = new.lesson_id;
  if v_seen >= v_n then new.done := true; end if;
  return new;
end $function$;
revoke all on function public.web_progress_all_parts() from public, anon, authenticated;
drop trigger if exists web_progress_all_parts on public.web_progress;
create trigger web_progress_all_parts before insert or update on public.web_progress
  for each row execute function public.web_progress_all_parts();

-- 마지막 조각 표시가 진도 저장보다 늦게 올 때: 진도 줄을 한 번 건드려 위를 다시 돌림
create or replace function public.web_part_seen_done() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
begin
  update public.web_progress set done = done where user_id = new.user_id and lesson_id = new.lesson_id and not done;
  return null;
end $function$;
revoke all on function public.web_part_seen_done() from public, anon, authenticated;
drop trigger if exists web_part_seen_done on public.web_part_seen;
create trigger web_part_seen_done after insert on public.web_part_seen
  for each row execute function public.web_part_seen_done();
-- 이미 조각을 다 본 학생도 바로
update public.web_progress set done = done where not done;
