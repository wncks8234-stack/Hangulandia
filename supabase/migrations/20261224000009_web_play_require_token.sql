-- 2026-12-24 율미 결정("막아줘"): Bunny 토큰 키가 금고(Vault)에 없으면 강의 재생을 막아요.
-- 전에는 키가 없으면 서명 없는 주소를 줘서, 그 주소를 받은 누구나 열 수 있었어요.
-- 함수 모양(인자 · 돌려주는 값)은 그대로, 안쪽만 바꿔요. 키가 없으면 'not_ready'(학생 화면: 영상 준비 중).
create or replace function public.web_play(p_lesson text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare uid uuid := auth.uid(); v_vid text; v_lib text; v_key text; v_exp bigint;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.web_lesson_open(uid, p_lesson) then return jsonb_build_object('ok', false, 'why', 'locked'); end if;
  select bunny_video_id into v_vid from public.web_lessons where id = p_lesson;
  if v_vid is null then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  select decrypted_secret into v_lib from vault.decrypted_secrets where name = 'bunny_library_id';
  select decrypted_secret into v_key from vault.decrypted_secrets where name = 'bunny_token_key';
  if v_lib is null or v_key is null or v_key = '' then return jsonb_build_object('ok', false, 'why', 'not_ready'); end if;
  v_exp := extract(epoch from now() + interval '4 hours')::bigint;
  return jsonb_build_object('ok', true, 'url', format('https://iframe.mediadelivery.net/embed/%s/%s?token=%s&expires=%s',
    v_lib, v_vid, encode(sha256(convert_to(v_key || v_vid || v_exp::text, 'UTF8')), 'hex'), v_exp));
end $function$;
