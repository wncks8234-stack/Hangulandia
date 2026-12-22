-- owner 2026-12-22: 상담 예약용 남은 도우미 함수 2개도 삭제(쓰는 곳 없음)
drop function if exists public.office_consult_ok(timestamptz);
drop function if exists public.office_today();
