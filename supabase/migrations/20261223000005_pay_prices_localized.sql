-- 2026-12-23 율미 결정: 학생 나라 돈 · 그 나라 세금 방식(Paddle tax_mode=location)으로 받아요.
-- 기준 가격(세금 포함 달러): 씨앗 9.99 / 새싹 · 꽃잎 32.99. 멕시코는 Paddle 가격 덮어쓰기로 199 / 649페소.
-- 화면은 Paddle.PricePreview로 학생 나라 가격을 보여 주고, 이 usd 값은 그게 안 될 때만 써요.
update public.pay_prices set usd = 9.99 where level = 'LH';
update public.pay_prices set usd = 32.99 where level in ('SS', 'GE');
