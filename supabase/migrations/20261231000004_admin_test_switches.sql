-- 2026-12-31 12:38 · 12:48 사장님 "응": 관리자 계정도 켠 레벨대로 + 관리자 화면의 스위치 두 개(앱 챕터 모두 열기 · 시험 바로 열기).
-- **12/31 12:55쯤 실제 서버에 적용함.**
-- 1) 앱 · 맛보기 제한 · 시험에서 관리자 예외를 뺌. 레벨을 하나도 안 켠 관리자는 앱이 '비회원'으로 막힘(관리자 화면에서 켜면 바로 열림)
-- 2) 스위치는 student_open 표. 학생의 공부 기록은 건드리지 않음. 앱은 get_my_state.open_ch, 학생 화면은 my_space.exam_open을 읽음
-- 되돌리기: app_max_level 20261224000010 · web_part_limit 20261230000006 · exam_start는 v_open 대신 role in ('admin','staff'). open_ch · exam_open · open 칸은 있어도 옛 화면에 문제없음
create table if not exists public.student_open (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  ch boolean not null default false,
  exam boolean not null default false,
  updated_at timestamptz not null default now());
alter table public.student_open enable row level security;
revoke all on public.student_open from public, anon, authenticated;

create or replace function public.app_max_level(p_user uuid) returns integer
language sql stable security definer set search_path to 'public' as $$
  select coalesce((select max(case class_code when 'LH' then 0 when 'SS' then 1 when 'GE' then 2 end)
                   from public.enrollments
                   where user_id = p_user and status = 'active' and (ends_on is null or ends_on >= public.kst_today())), -1);
$$;
create or replace function public.web_part_limit(p_user uuid, p_lesson text) returns integer
language sql stable security definer set search_path to 'public' as $$
  select l.free_part from public.web_lessons l where l.id = p_lesson and l.is_free
    and not public.web_has_level(p_user, l.level);
$$;

create or replace function public.admin_set_open(p_user uuid, p_key text, p_on boolean) returns jsonb
language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_key not in ('ch','exam') or p_on is null then raise exception 'key'; end if;
  if not exists (select 1 from public.profiles where id = p_user) then return jsonb_build_object('ok', false, 'why', 'no_account'); end if;
  insert into public.student_open (user_id, ch, exam) values (p_user, p_key = 'ch' and p_on, p_key = 'exam' and p_on)
  on conflict (user_id) do update set ch = case when p_key = 'ch' then p_on else student_open.ch end,
    exam = case when p_key = 'exam' then p_on else student_open.exam end, updated_at = now();
  insert into public.admin_log (admin_id, target_id, action, detail) values (auth.uid(), p_user, 'set_open', jsonb_build_object('key', p_key, 'on', p_on));
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.admin_set_open(uuid, text, boolean) from public, anon;
grant execute on function public.admin_set_open(uuid, text, boolean) to authenticated;

-- 이미 있는 함수 넷은 한 줄씩만 바꿈. 바꿀 줄이 정확히 한 번 있지 않으면 멈춤
do $do$
declare r record; d text; n int;
begin
  for r in select * from (values
    ('public.get_my_state()', $a$'app_level', public.app_max_level(uid),$a$,
      $b$'app_level', public.app_max_level(uid),
    'open_ch', coalesce((select ch from public.student_open where user_id = uid), false),$b$),
    ('public.my_space()', $a$'can', public.web_can_buy(uid),$a$,
      $b$'can', public.web_can_buy(uid),
    'exam_open', coalesce((select exam from public.student_open where user_id = uid), false),$b$),
    ('public.exam_start(text)', $a$if not exists (select 1 from public.profiles where id = uid and role in ('admin','staff')) then$a$,
      $b$if not exists (select 1 from public.student_open where user_id = uid and exam and public.web_has_level(uid, cf.lv)) then$b$),
    ('public.admin_students(text)', $a$'coins', coalesce(w.cafe_coins, 0),$a$,
      $b$'coins', coalesce(w.cafe_coins, 0),
        'open', (select jsonb_build_object('ch', so.ch, 'exam', so.exam) from public.student_open so where so.user_id = u.id),$b$)
  ) v(f, a, b) loop
    d := pg_get_functiondef(r.f::regprocedure);
    if position('student_open' in d) > 0 then continue; end if;
    n := (length(d) - length(replace(d, r.a, ''))) / length(r.a);
    if n <> 1 then raise exception '% : % times', r.f, n; end if;
    execute replace(d, r.a, r.b);
  end loop;
end $do$;
