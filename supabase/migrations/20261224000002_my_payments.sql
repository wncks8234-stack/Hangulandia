-- 2026-12-24 율미 결정: 결제 관리를 계정 칸 창으로. 학생이 자기 결제 내역을 한눈에 봐요.
-- 더하기만 해요: 읽기 전용 새 함수 1개. 새 데이터를 저장하지 않아요.
-- 카드 정보(종류·끝 4자리)는 아직 저장하지 않아서 card는 항상 null이에요(저장은 사장님 승인 뒤).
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
        'card', null) order by p.created_at desc)
      from public.web_purchases p where p.user_id = auth.uid()), '[]'::jsonb),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object(
        'kind', 'gave_gift', 'level', g.level, 'at', g.created_at, 'months', g.months,
        'amount', g.amount, 'currency', g.currency, 'status', g.status, 'to', g.to_email,
        'refund_until', g.created_at + interval '14 days', 'card', null) order by g.created_at desc)
      from public.pay_gifts g where g.buyer_id = auth.uid()), '[]'::jsonb)
  );
$$;
revoke all on function public.my_payments() from public, anon;
grant execute on function public.my_payments() to authenticated;
