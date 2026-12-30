-- 환불 50분 계산: 1강은 통째로 무료가 아니라 첫 조각(1-1)만 무료 (2026-12-30 16:36 사장님). **아직 적용 안 함.** 06 · 07 다음에, 새 홈페이지를 올릴 때 같이.
-- 전: is_free 강의(1강)는 본 시간을 통째로 뺌 → 뒤: 무료 조각이 끝나는 곳(free_part)까지 본 시간만 뺌
-- 되돌리기: drop trigger web_progress_free_time on public.web_progress; web_paid_watched를 'not coalesce(l.is_free, false)' 조건으로 되돌림(watched_free_s 칸은 둬도 됨)
alter table public.web_progress add column if not exists watched_free_s integer;
comment on column public.web_progress.watched_free_s is '본 시간(watched_s) 가운데 무료 조각에서 본 시간. 환불 50분에 안 셈';
-- 이 파일을 적용하기 전에 본 1강 시간은 그때 규칙(통째로 무료)대로 모두 무료로 침
update public.web_progress p set watched_free_s = coalesce(p.watched_s, 0)
  from public.web_lessons l where l.id = p.lesson_id and l.is_free and p.watched_free_s is null;

create or replace function public.web_progress_free_time() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare v_n integer; v_end integer; v_add integer;
begin
  select l.free_part into v_n from public.web_lessons l where l.id = new.lesson_id and l.is_free;
  if not found then return new; end if;
  v_add := greatest(0, coalesce(new.watched_s, 0) - case when tg_op = 'UPDATE' then coalesce(old.watched_s, 0) else 0 end);
  new.watched_free_s := coalesce(case when tg_op = 'UPDATE' then old.watched_free_s end, 0);
  if v_add = 0 then return new; end if;
  if v_n is null then new.watched_free_s := new.watched_free_s + v_add; return new; end if;
  select max(end_s) into v_end from public.web_lesson_parts where lesson_id = new.lesson_id and no <= v_n;
  -- 방금 본 곳 = (seconds - v_add, seconds]. 무료 끝보다 앞은 무료, 뒤만 유료
  new.watched_free_s := new.watched_free_s + greatest(0, least(v_add, coalesce(v_end, 0) - (coalesce(new.seconds, 0) - v_add)));
  return new;
end $function$;
revoke all on function public.web_progress_free_time() from public, anon, authenticated;
drop trigger if exists web_progress_free_time on public.web_progress;
create trigger web_progress_free_time before insert or update on public.web_progress
  for each row execute function public.web_progress_free_time();

create or replace function public.web_paid_watched(p_user uuid, p_level text) returns integer
language sql stable security definer set search_path to 'public' as $function$
  select coalesce(sum(greatest(0, coalesce(p.watched_s, 0) - case when coalesce(l.is_free, false) then coalesce(p.watched_free_s, 0) else 0 end)), 0)::int
  from public.web_progress p join public.web_lessons l on l.id = p.lesson_id
  where p.user_id = p_user and l.level = p_level;
$function$;
