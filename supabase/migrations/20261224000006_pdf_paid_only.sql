-- 2026-12-24 율미 결정: 교재 무료 공개는 씨앗 교재 6쪽까지.
-- 맛보기 6쪽은 학생 공간의 공개 파일(_me/free/LH-sample.pdf)로 보여 주고,
-- 저장소의 강의별 교재 PDF는 그 레벨을 산 학생(운영자 포함)에게만 열어요. (무료 1강 영상은 그대로)
create or replace function public.web_pdf_allowed(p_path text)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $$
  select exists (select 1 from public.web_lessons l where l.pdf_path = p_path
    and public.web_has_level(auth.uid(), l.level));
$$;
