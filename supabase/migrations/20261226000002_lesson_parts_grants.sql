-- 2026-12-26: 새 함수 두 개는 로그인한 사람만 (함수 안에서도 확인하지만 한 번 더)
revoke execute on function public.admin_lesson_parts_set(text, jsonb) from anon;
revoke execute on function public.web_save_progress_v2(text, integer, integer) from anon;
