-- 적용됨: 2026-12-30 실제 서버(사장님 11:49 · 11:55)
-- 2026-12-30 11:49 사장님 "응": 교재 PDF도 강의 영상처럼 Cloudflare R2에서. 더하기만(새 함수 하나), 새 학생 기록 없음
-- 이용 중인 학생에게만 15분짜리 표를 만들어 문지기(video/worker.js의 /b/) 주소를 줌. 문지기는 전처럼 web_video_check로 확인
-- app_config.book_r2 = true 일 때만 켜짐. 꺼져 있거나 R2에 파일이 없으면 학생 화면이 옛 길(Supabase)로 엶 → 되돌리기 = book_r2를 false로
create or replace function public.web_book(p_path text) returns jsonb
 language plpgsql security definer set search_path to 'public' as $function$
declare v_t text; v_host text;
begin
  if auth.uid() is null then raise exception 'login' using errcode = '28000'; end if;
  if coalesce(p_path, '') !~ '^(LH|SS|GE)/[A-Za-z0-9-]{1,60}[.]pdf$' or not public.web_pdf_allowed(p_path) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  if coalesce((select value from public.app_config where key = 'book_r2'), 'false'::jsonb) <> 'true'::jsonb then return jsonb_build_object('ok', false, 'why', 'off'); end if;
  select value #>> '{}' into v_host from public.app_config where key = 'video_host';
  if coalesce(v_host, '') !~ '^https://[a-z0-9.-]+$' then return jsonb_build_object('ok', false, 'why', 'setup'); end if;
  v_t := encode(extensions.gen_random_bytes(24), 'hex');
  delete from public.web_video_tickets where expires_at < now();
  insert into public.web_video_tickets values (sha256(convert_to(v_t, 'UTF8')), 'book/' || p_path, now() + interval '15 minutes');
  return jsonb_build_object('ok', true, 'url', format('%s/b/%s/%s', v_host, v_t, p_path));
end $function$;
revoke all on function public.web_book(text) from public, anon;
grant execute on function public.web_book(text) to authenticated;
