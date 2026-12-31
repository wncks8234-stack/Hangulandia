-- 2026-12-31 12:38 사장님: 관리자 계정도 켠 레벨대로(결제 전 · 후, 씨앗 · 새싹 · 꽃잎 시험).
-- 아직 적용 안 함. 적용하면 레벨을 하나도 안 켠 관리자는 앱이 '비회원'으로 막힘(관리자 화면에서 켜면 바로 열림).
-- 되돌리기: 두 함수에 admin 예외를 다시 넣음(20261224000010, 20261230000006).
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
