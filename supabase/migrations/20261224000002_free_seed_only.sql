-- 2026-12-24 율미 결정: '레벨마다 1강 무료' 규칙을 없애고 씨앗(LH) 1강만 무료.
-- 새싹(SS)·꽃잎(GE) 1강은 그 레벨을 산 학생만 열림 (web_lesson_open · my_space · web_pdf_allowed 는 is_free 값만 봄).
update public.web_lessons set is_free = false where level in ('SS','GE');
update public.web_lessons set is_free = true where id = 'LH-1';
