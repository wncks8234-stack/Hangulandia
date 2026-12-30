-- 적용됨: 2026-12-30 실제 서버(사장님 11:49 · 11:55)
-- 2026-12-30 11:55 사장님 "네가 넣어": 서버가 교재를 Supabase 보관함에서 Cloudflare R2로 옮김(함수 book-sync가 부름). 새 교재를 올렸을 때도 씀
-- 넣기 표는 'bookput/'로 시작해서 읽기 표와 섞이지 않음. 서버(service_role)만 만들 수 있음
create or replace function public.web_book_put(p_path text) returns text
 language plpgsql security definer set search_path to 'public' as $function$
declare v_t text := encode(extensions.gen_random_bytes(24), 'hex'); v_host text;
begin
  if coalesce(p_path, '') !~ '^(LH|SS|GE)/[A-Za-z0-9-]{1,60}[.]pdf$' then return null; end if;
  select value #>> '{}' into v_host from public.app_config where key = 'video_host';
  if coalesce(v_host, '') !~ '^https://[a-z0-9.-]+$' then return null; end if;
  insert into public.web_video_tickets values (sha256(convert_to(v_t, 'UTF8')), 'bookput/' || p_path, now() + interval '5 minutes');
  return format('%s/b/%s/%s', v_host, v_t, p_path);
end $function$;
revoke all on function public.web_book_put(text) from public, anon, authenticated;
grant execute on function public.web_book_put(text) to service_role;
