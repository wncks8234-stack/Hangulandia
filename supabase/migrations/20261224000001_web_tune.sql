-- 2026-12-24 사장님 승인: AI 코치 튜닝 값(성격 x·y, 공부 스타일 st)을 학생별로 저장.
-- user_state.data 'yoolmi-tune'(문자열 JSON)에 넣어서 앱 동기화(yoolmi-* 키)로 앱에도 그대로 내려가요.
-- 더하기만: 새 함수 2개. 개인정보 아님(숫자 3개).

create or replace function public.web_tune_set(p jsonb) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); x numeric; y numeric; st int; v jsonb;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'bad tune'; end if;
  x := (p ->> 'x')::numeric; y := (p ->> 'y')::numeric; st := (p ->> 'st')::int;
  if x is null or y is null or st is null or x < 0 or x > 1 or y < 0 or y > 1 or st < 0 or st > 2 then raise exception 'bad tune'; end if;
  v := jsonb_build_object('x', round(x, 3), 'y', round(y, 3), 'st', st, 'at', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'));
  insert into public.user_state (user_id, data, updated_at) values (uid, jsonb_build_object('yoolmi-tune', v::text), now())
  on conflict (user_id) do update set data = coalesce(public.user_state.data, '{}'::jsonb) || jsonb_build_object('yoolmi-tune', v::text), updated_at = now();
  return v;
end $$;
revoke all on function public.web_tune_set(jsonb) from public, anon;
grant execute on function public.web_tune_set(jsonb) to authenticated;

create or replace function public.web_tune_get() returns jsonb
language plpgsql security definer stable set search_path = public as $$
declare uid uuid := auth.uid(); v jsonb;
begin
  if uid is null then return null; end if;
  begin select (data ->> 'yoolmi-tune')::jsonb into v from public.user_state where user_id = uid; exception when others then v := null; end;
  return v;
end $$;
revoke all on function public.web_tune_get() from public, anon;
grant execute on function public.web_tune_get() to authenticated;
