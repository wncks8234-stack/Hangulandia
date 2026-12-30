-- 무료 = 씨앗 1강 전체 → 첫 조각만 (2026-12-30 사장님). **12/30 18시쯤 적용함**(사장님 "서버만 적용").
-- 차례: 이 파일 → video/worker.js 배포 → 홈페이지. 어느 하나만 먼저 올라가도 전처럼 전체를 틀어 줌(깨지지 않음).
-- 되돌리기: update public.web_lessons set free_part = null where id = 'LH-1';
alter table public.web_lessons add column if not exists free_part integer;
comment on column public.web_lessons.free_part is '무료 강의에서 레벨 없이 볼 수 있는 조각 수. 비어 있으면 강의 전체';
update public.web_lessons set free_part = 1 where id = 'LH-1' and is_free;

alter table public.web_video_tickets add column if not exists part integer;
comment on column public.web_video_tickets.part is '이 표로 볼 수 있는 조각 수(1 = 첫 조각만). 비어 있으면 전체';

-- 이 학생이 이 강의에서 볼 수 있는 조각 수. 비어 있음 = 제한 없음
create or replace function public.web_part_limit(p_user uuid, p_lesson text) returns integer
language sql stable security definer set search_path to 'public' as $$
  select l.free_part from public.web_lessons l where l.id = p_lesson and l.is_free
    and not public.web_has_level(p_user, l.level)
    and not exists (select 1 from public.profiles a where a.id = p_user and a.role = 'admin');
$$;
revoke all on function public.web_part_limit(uuid, text) from public, anon, authenticated;

-- 새 문지기가 부름: {left: 남은 초, part: 볼 수 있는 조각 수(없으면 전체)}. 옛 web_video_check는 그대로 둠
create or replace function public.web_video_check_v2(p_ticket text, p_video text) returns jsonb
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select jsonb_build_object('left', greatest(0, extract(epoch from t.expires_at - now()))::int, 'part', t.part)
    from public.web_video_tickets t
    where p_ticket ~ '^[0-9a-f]{48}$' and t.ticket_hash = sha256(convert_to(p_ticket, 'UTF8')) and t.video = p_video and t.expires_at > now()),
    jsonb_build_object('left', 0));
$$;
revoke all on function public.web_video_check_v2(text, text) from public;
grant execute on function public.web_video_check_v2(text, text) to anon, authenticated;

create or replace function public.web_play(p_lesson text) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); v_vid text; v_lib text; v_key text; v_exp bigint; v_t text; v_host text;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  select bunny_video_id into v_vid from public.web_lessons where id = p_lesson;
  if v_vid is null then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  if v_vid like 'r2:%' then
    select value #>> '{}' into v_host from public.app_config where key = 'video_host';
    if coalesce(v_host, '') !~ '^https://[a-z0-9.-]+$' then return jsonb_build_object('ok', false, 'why', 'setup'); end if;
    v_vid := substr(v_vid, 4);
    v_t := encode(extensions.gen_random_bytes(24), 'hex');
    delete from public.web_video_tickets where expires_at < now();
    insert into public.web_video_tickets (ticket_hash, video, expires_at, part)
      values (sha256(convert_to(v_t, 'UTF8')), v_vid, now() + interval '4 hours', public.web_part_limit(uid, p_lesson));
    return jsonb_build_object('ok', true, 'url', format('%s/e/%s?t=%s', v_host, v_vid, v_t));
  end if;
  select decrypted_secret into v_lib from vault.decrypted_secrets where name = 'bunny_library_id';
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'bunny_token_key';
  if v_lib is null or v_key is null or v_key = '' then return jsonb_build_object('ok', false, 'why', 'setup'); end if;
  v_exp := extract(epoch from now() + interval '4 hours')::bigint;
  return jsonb_build_object('ok', true, 'url', format('https://iframe.mediadelivery.net/embed/%s/%s?token=%s&expires=%s',
    v_lib, v_vid, encode(sha256(convert_to(v_key || v_vid || v_exp::text, 'UTF8')), 'hex'), v_exp));
end $function$;

create or replace function public.web_part_seen_mark(p_lesson text, p_no integer) returns jsonb
language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  if not exists (select 1 from public.web_lesson_parts where lesson_id = p_lesson and no = p_no) then
    return jsonb_build_object('ok', false, 'why', 'part'); end if;
  if not public.web_lesson_open(uid, p_lesson) or p_no > coalesce(public.web_part_limit(uid, p_lesson), p_no) then
    return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  insert into public.web_part_seen (user_id, lesson_id, no) values (uid, p_lesson, p_no)
  on conflict (user_id, lesson_id, no) do nothing;
  return jsonb_build_object('ok', true);
end $function$;

-- 첫 조각만 본 학생이 '1강을 다 봤다'로 남지 않게: 보던 곳은 무료 끝까지만, 다 봄은 절대 안 켬 (이미 켜진 기록은 그대로)
create or replace function public.web_progress_free_guard() returns trigger
language plpgsql security definer set search_path to 'public' as $function$
declare v_n integer := public.web_part_limit(new.user_id, new.lesson_id); v_end integer;
begin
  if v_n is null then return new; end if;
  select max(end_s) into v_end from public.web_lesson_parts where lesson_id = new.lesson_id and no <= v_n;
  if v_end is not null then new.seconds := least(new.seconds, v_end); end if;
  new.done := case when tg_op = 'UPDATE' then new.done and old.done else false end; -- 처음부터 다시 하기로 지우는 것은 됨
  return new;
end $function$;
revoke all on function public.web_progress_free_guard() from public, anon, authenticated;
drop trigger if exists web_progress_free_guard on public.web_progress;
create trigger web_progress_free_guard before insert or update on public.web_progress
  for each row execute function public.web_progress_free_guard();
