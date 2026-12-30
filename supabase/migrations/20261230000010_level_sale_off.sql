-- 새싹 · 꽃잎은 사장님이 여는 날을 말씀하실 때까지 서버에서도 결제표를 안 줌 (2026-12-30 14:51 사장님). **아직 적용 안 함.**
-- 선물하기도 2월까지 막음(12/30 17:13 사장님, 'GIFT'). 선물을 열 때는 GIFT를 빼고 js/01-core의 GIFTON을 true로. 아래 예에서 선물이 아직이면 GIFT를 그대로 둘 것
-- 여는 법: update public.app_config set value = '["GE","GIFT"]' where key = 'sale_off';  (꽃잎까지 열 때는 '["GIFT"]') + 학생 화면 js/01-core의 LVOFF에서 그 레벨 빼기
-- 관리자는 시험해 볼 수 있게 지나감. OXXO(pay_hotmart_ticket)도 같은 pay_ticket을 거치므로 같이 막힘
insert into public.app_config (key, value) values ('sale_off', '["SS","GE","GIFT"]') on conflict (key) do nothing;
create or replace function public.pay_level_off(p_level text) returns boolean
language sql stable security definer set search_path to 'public' as $function$
  select not coalesce(public.is_admin(), false) and exists (
    select 1 from public.app_config c where c.key = 'sale_off' and jsonb_typeof(c.value) = 'array'
      and (c.value ? p_level or (p_level = 'ALL' and jsonb_array_length(c.value - 'GIFT') > 0)));
$function$;
revoke all on function public.pay_level_off(text) from public, anon, authenticated;
do $do$
declare s text; a text := 'if g is not null and p_level <> ''LH'' then';
begin
  -- pay_ticket_v2와 OXXO가 모두 부르는 pay_ticket에서 막음(학생이 pay_ticket을 바로 불러도 막힘)
  s := pg_get_functiondef('public.pay_ticket(text,text)'::regprocedure);
  if position('pay_level_off' in s) > 0 then return; end if;
  if position(a in s) = 0 then raise exception 'pay_ticket이 달라짐: 손으로 맞춰야 함'; end if;
  execute replace(s, a, 'if public.pay_level_off(p_level) then return jsonb_build_object(''ok'', false, ''why'', ''not_open''); end if;' || chr(10) || '  if g is not null and public.pay_level_off(''GIFT'') then return jsonb_build_object(''ok'', false, ''why'', ''not_open''); end if;' || chr(10) || '  ' || a);
end $do$;
