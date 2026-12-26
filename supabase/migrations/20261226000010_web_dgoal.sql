-- 2026-12-26 16:07 사장님 승인: 하루 목표 숫자 3개(강의 분 v · 교재 쪽 b · 앱 미션 개수 a)를 학생별로 저장.
-- user_state.data 'yoolmi-dgoal'(문자열 JSON)에 넣어서 앱 동기화(yoolmi-* 키)로 앱에도 내려가요. 더하기만: 새 함수 2개.
create or replace function public.web_dgoal_set(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v int; b int; a int; r jsonb;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'bad goal'; end if;
  v := (p ->> 'v')::int; b := (p ->> 'b')::int; a := (p ->> 'a')::int;
  if v is null or b is null or a is null or v < 0 or v > 60 or b < 0 or b > 10 or a < 0 or a > 3 or v + b + a = 0 then raise exception 'bad goal'; end if;
  r := jsonb_build_object('v', v, 'b', b, 'a', a);
  insert into public.user_state (user_id, data, updated_at) values (uid, jsonb_build_object('yoolmi-dgoal', r::text), now())
  on conflict (user_id) do update set data = coalesce(public.user_state.data, '{}'::jsonb) || jsonb_build_object('yoolmi-dgoal', r::text), updated_at = now();
  return r;
end $$;
revoke all on function public.web_dgoal_set(jsonb) from public, anon;
grant execute on function public.web_dgoal_set(jsonb) to authenticated;

create or replace function public.web_dgoal_get() returns jsonb
language plpgsql security definer stable set search_path = public as $$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then return null; end if;
  begin select (data ->> 'yoolmi-dgoal')::jsonb into r from public.user_state where user_id = uid; exception when others then r := null; end;
  return r;
end $$;
revoke all on function public.web_dgoal_get() from public, anon;
grant execute on function public.web_dgoal_get() to authenticated;
