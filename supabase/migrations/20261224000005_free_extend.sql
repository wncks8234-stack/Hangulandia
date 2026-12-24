-- 2026-12-24 율미 결정: 무료 기간 늘리기
--  · 씨앗 +3일, 새싹 · 꽃잎 +5일
--  · 결제 한 번마다 1번. 다시 결제하면 또 1번 생겨요.
--  · 끝나기 7일 전부터 누를 수 있어요. 끝난 뒤에는 다시 결제해야 해요.
-- 더하기만 해요: 열 2개, 새 함수 1개, my_payments가 그 열을 읽도록.
alter table public.web_purchases add column if not exists extended_at timestamptz;
alter table public.web_purchases add column if not exists ext_days int;

create or replace function public.extend_my_access(p_level text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_uid uuid := auth.uid();
  v_p public.web_purchases%rowtype;
  v_days int;
  v_end timestamptz;
  v_endd date;
begin
  if v_uid is null then return jsonb_build_object('ok', false, 'why', 'login'); end if;
  if p_level not in ('LH','SS','GE') then return jsonb_build_object('ok', false, 'why', 'level'); end if;
  -- 그 레벨에서 가장 늦게 끝나는 이용권(이어 붙인 결제가 있으면 맨 뒤 것)
  select * into v_p from public.web_purchases
    where user_id = v_uid and level = p_level and status = 'active' and ends_at > now()
    order by ends_at desc limit 1;
  if not found then return jsonb_build_object('ok', false, 'why', 'none'); end if;
  if v_p.source = 'gift' and v_p.ends_at > now() + interval '1 year' then
    return jsonb_build_object('ok', false, 'why', 'staff');
  end if;
  if v_p.extended_at is not null then return jsonb_build_object('ok', false, 'why', 'used'); end if;
  if v_p.ends_at > now() + interval '7 days' then
    return jsonb_build_object('ok', false, 'why', 'early', 'from', v_p.ends_at - interval '7 days');
  end if;
  v_days := case when p_level = 'LH' then 3 else 5 end;
  v_end := v_p.ends_at + make_interval(days => v_days);
  v_endd := (v_end at time zone 'Asia/Seoul')::date;
  update public.web_purchases set ends_at = v_end, extended_at = now(), ext_days = v_days where id = v_p.id;
  update public.enrollments set ends_on = greatest(coalesce(ends_on, v_endd), v_endd), status = 'active', updated_at = now()
    where user_id = v_uid and class_code = p_level;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (v_uid, v_uid, 'free_extend', jsonb_build_object('level', p_level, 'days', v_days, 'ends', v_endd, 'purchase', v_p.id));
  return jsonb_build_object('ok', true, 'days', v_days, 'ends_at', v_end);
end $$;
revoke all on function public.extend_my_access(text) from public, anon;
grant execute on function public.extend_my_access(text) to authenticated;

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
        'card', case when p.source = 'gift' then null else p.card end,
        'extended_at', p.extended_at, 'ext_days', p.ext_days) order by p.created_at desc)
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
