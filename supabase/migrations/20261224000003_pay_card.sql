-- 2026-12-24 율미 승인: 결제 관리 창에 카드 종류와 끝 4자리를 보여 줘요.
-- 더하기만 해요: 열 2개, 새 함수 1개, my_payments가 그 열을 읽도록.
-- 저장하는 것은 "Visa ···4242", "PayPal" 같은 짧은 글자뿐이에요. 카드 번호 전체·유효기간·이름은 받지도 저장하지도 않아요.
alter table public.web_purchases add column if not exists card text;
alter table public.pay_gifts add column if not exists card text;

-- 웹훅이 결제를 기록한 뒤 부르는 함수 (서버 전용)
create or replace function public.pay_set_card(p_txn text, p_card text)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if p_txn is null or p_card is null or length(p_card) > 40 then return; end if;
  update public.web_purchases set card = p_card where ref = p_txn and card is null;
  update public.pay_gifts set card = p_card where txn_id = p_txn and card is null;
end $$;
revoke all on function public.pay_set_card(text, text) from public, anon, authenticated;
grant execute on function public.pay_set_card(text, text) to service_role;

create or replace function public.my_payments()
returns jsonb
language sql
stable
security definer
set search_path to 'public'
as $$
  select jsonb_build_object(
    'buys', coalesce((select jsonb_agg(jsonb_build_object(
        'kind', case when p.source = 'gift' then 'got_gift' else 'buy' end,
        'level', p.level, 'at', p.created_at, 'starts_at', p.starts_at, 'ends_at', p.ends_at,
        'amount', p.amount, 'currency', p.currency, 'status', p.status, 'source', p.source,
        'refund_until', case when p.source = 'paddle' then p.created_at + interval '14 days' end,
        'card', case when p.source = 'gift' then null else p.card end) order by p.created_at desc)
      from public.web_purchases p where p.user_id = auth.uid()), '[]'::jsonb),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object(
        'kind', 'gave_gift', 'level', g.level, 'at', g.created_at, 'months', g.months,
        'amount', g.amount, 'currency', g.currency, 'status', g.status, 'to', g.to_email,
        'refund_until', g.created_at + interval '14 days', 'card', g.card) order by g.created_at desc)
      from public.pay_gifts g where g.buyer_id = auth.uid()), '[]'::jsonb)
  );
$$;
revoke all on function public.my_payments() from public, anon;
grant execute on function public.my_payments() to authenticated;
