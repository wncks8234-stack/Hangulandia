-- 선물 받은 학생의 결제 내역에 산 사람의 금액 · 카드 끝자리 · 환불 신청이 보이던 것 고침 (2026-12-30 환불 점검에서 찾음). **아직 적용 안 함.**
-- 까닭: 선물로 연 구매는 source가 'paddle'이고 ref가 선물 결제 번호인데, my_payments는 source = 'gift'만 선물로 봤음
-- 학생 기록은 바꾸지 않음. 돌려놓기: 20261226000009 뒤의 my_payments로 다시 만들면 됨
create or replace function public.my_payments() returns jsonb
language sql stable security definer set search_path to 'public' as $function$
  select jsonb_build_object(
    'buys', coalesce((select jsonb_agg(jsonb_build_object(
        'kind', case when p.got then 'got_gift' else 'buy' end,
        'level', p.level, 'pack', p.pack, 'days', public.level_days(case when p.pack then 'ALL' else p.level end), 'at', p.created_at, 'starts_at', p.starts_at, 'ends_at', p.ends_at,
        'amount', case when p.got and p.source = 'paddle' then null else p.amount end, 'currency', p.currency, 'status', p.status, 'source', p.source,
        'refund_until', case when p.source = 'paddle' and not p.got then p.created_at + interval '14 days' end,
        'card', case when p.got then null else p.card end,
        'extended_at', p.extended_at, 'ext_days', p.ext_days) order by p.created_at desc)
      from (select w.*, (w.source = 'gift' or exists (select 1 from public.pay_gifts g where g.txn_id = w.ref)) got
              from public.web_purchases w where w.user_id = auth.uid()) p), '[]'::jsonb),
    'gifts', coalesce((select jsonb_agg(jsonb_build_object(
        'kind', 'gave_gift', 'level', g.level, 'at', g.created_at, 'months', g.months, 'days', public.level_days(g.level),
        'amount', g.amount, 'currency', g.currency, 'status', g.status, 'to', g.to_email,
        'refund_until', g.created_at + interval '14 days', 'card', g.card) order by g.created_at desc)
      from public.pay_gifts g where g.buyer_id = auth.uid()), '[]'::jsonb)
  );
$function$;
revoke all on function public.my_payments() from public, anon;
grant execute on function public.my_payments() to authenticated, service_role;
