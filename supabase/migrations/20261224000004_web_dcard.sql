-- 2026-12-24 사장님 승인: 오늘의 카드 기록을 학생별로 저장해서 PC와 휴대폰에 같은 카드가 나오게 해요.
-- user_state.data 'yoolmi-dcard'(문자열 JSON): {day:'YYYY-MM-DD', t:'A'|'B'|'D', i:0~14, seen:{A:[..],B:[..],D:[..]}}
-- 더하기만: 새 함수 2개. 개인정보 아님(날짜, 주제, 카드 번호).
-- 뽑기는 서버에서 해요: 같은 날 두 기기에서 눌러도 먼저 뽑힌 한 장만 남아요. 날짜는 학생 기기의 날짜(서버 날짜 ±1일 안)만 받아요.

create or replace function public.web_dcard_get() returns jsonb
language plpgsql security definer stable set search_path = public as $$
declare uid uuid := auth.uid(); v jsonb;
begin
  if uid is null then return null; end if;
  begin select (data ->> 'yoolmi-dcard')::jsonb into v from public.user_state where user_id = uid; exception when others then v := null; end;
  return v;
end $$;
revoke all on function public.web_dcard_get() from public, anon;
grant execute on function public.web_dcard_get() to authenticated;

create or replace function public.web_dcard_draw(p_topic text, p_day date) returns jsonb
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v jsonb; seen jsonb; arr int[]; left_ int[]; k int;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_topic is null or p_topic not in ('A','B','D') then raise exception 'bad topic'; end if;
  if p_day is null or abs(p_day - (now() at time zone 'utc')::date) > 1 then raise exception 'bad day'; end if;
  perform 1 from public.user_state where user_id = uid for update;
  begin select (data ->> 'yoolmi-dcard')::jsonb into v from public.user_state where user_id = uid; exception when others then v := null; end;
  if v is not null and v ->> 'day' = to_char(p_day, 'YYYY-MM-DD') and v ? 't' then return v; end if;
  seen := coalesce(v -> 'seen', '{}'::jsonb);
  select coalesce(array_agg(x::int), '{}') into arr from jsonb_array_elements_text(coalesce(seen -> p_topic, '[]'::jsonb)) x where x ~ '^\d+$' and x::int between 0 and 14;
  if coalesce(array_length(arr, 1), 0) >= 15 then arr := '{}'; end if;
  select array_agg(n) into left_ from generate_series(0, 14) n where not (n = any(arr));
  k := left_[1 + floor(random() * array_length(left_, 1))::int];
  arr := arr || k;
  seen := seen || jsonb_build_object(p_topic, to_jsonb(arr));
  v := jsonb_build_object('day', to_char(p_day, 'YYYY-MM-DD'), 't', p_topic, 'i', k, 'seen', seen);
  insert into public.user_state (user_id, data, updated_at) values (uid, jsonb_build_object('yoolmi-dcard', v::text), now())
  on conflict (user_id) do update set data = coalesce(public.user_state.data, '{}'::jsonb) || jsonb_build_object('yoolmi-dcard', v::text), updated_at = now();
  return v;
end $$;
revoke all on function public.web_dcard_draw(text, date) from public, anon;
grant execute on function public.web_dcard_draw(text, date) to authenticated;
