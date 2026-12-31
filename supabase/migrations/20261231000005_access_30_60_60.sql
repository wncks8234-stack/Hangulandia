-- 2026-12-31 14:33 사장님 최종 확정: 이용 기간 씨앗 30일 · 새싹 60일 · 꽃잎 60일 (전에는 50 · 100 · 100일). 가격은 그대로 5 · 10 · 20달러(정가 10 · 20 · 20).
-- 이미 산 사람의 끝나는 날은 바꾸지 않음. 앞으로의 결제만. 세 레벨 묶음(ALL)은 지금 안 팔고, 셋을 더한 150일로 맞춤.
-- 되돌리기: 아래 숫자를 50 · 100 · 100 · 250으로 다시 실행
create or replace function public.level_days(p_level text) returns integer
language sql immutable set search_path to 'public' as $function$
  select case p_level when 'LH' then 30 when 'SS' then 60 when 'GE' then 60 when 'ALL' then 150 end;
$function$;

-- 연습용 줄과 꺼 둔 OXXO 줄에 남아 있던 옛 가격(꽃잎 10 · 정가 19)도 최종 가격으로. 실제 결제 줄은 이미 맞음
update public.pay_prices set usd = 20, usd_regular = 20 where level = 'GE' and (usd, usd_regular) is distinct from (20::numeric, 20::numeric);
update public.pay_prices set usd = 10, usd_regular = 20 where level = 'SS' and (usd, usd_regular) is distinct from (10::numeric, 20::numeric);
