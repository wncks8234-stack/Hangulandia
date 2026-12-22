-- 2026-12-23: 테스트(sandbox) 결제는 관리자 계정에만 보이고, 관리자 계정만 열려요.
-- 실제 학생이 테스트 카드로 "결제"해서 열리는 일을 막아요.
create or replace function public.pay_checkout_config()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c public.pay_config%rowtype;
begin
  select * into c from public.pay_config where in_use and client_token is not null
    order by (env = 'live') desc limit 1;
  if c.env is null or (c.env = 'sandbox' and not coalesce(public.is_admin(), false)) then
    return jsonb_build_object('env', null);
  end if;
  return jsonb_build_object('env', c.env, 'token', c.client_token,
    'prices', coalesce((select jsonb_object_agg(p.level, jsonb_build_object('id', p.price_id, 'usd', p.usd, 'regular', p.usd_regular, 'months', p.months))
               from public.pay_prices p where p.env = c.env and p.active), '{}'::jsonb));
end $$;
grant execute on function public.pay_checkout_config() to anon, authenticated;

-- 테스트 결제는 관리자 계정만 열어요 (몸체만 바꿈, 모양은 그대로)
create or replace function public.pay_grant(p_event_id text, p_event_type text, p_env text, p_txn text,
  p_user uuid, p_price text, p_amount numeric, p_currency text, p_country text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_level text; v_months int; v_from timestamptz; v_end timestamptz; v_endd date;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, user_id, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_user, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;

  select level, months into v_level, v_months from public.pay_prices where price_id = p_price and env = p_env;
  if v_level is null then
    update public.pay_events set result = 'unknown_price' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'unknown_price');
  end if;
  if p_user is null or not exists (select 1 from public.profiles where id = p_user) then
    update public.pay_events set result = 'no_user' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_user');
  end if;
  if p_env = 'sandbox' and not exists (select 1 from public.profiles where id = p_user and role = 'admin') then
    update public.pay_events set result = 'sandbox_not_admin' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'sandbox_not_admin');
  end if;
  if exists (select 1 from public.web_purchases where source = 'paddle' and ref = p_txn) then
    update public.pay_events set result = 'already' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'already', true);
  end if;

  -- 이미 이용 중이면 끝나는 날 뒤로 이어 붙여요
  select greatest(now(), coalesce(max(ends_at), now())) into v_from
    from public.web_purchases where user_id = p_user and level = v_level and status = 'active' and ends_at > now();
  v_endd := ((v_from at time zone 'Asia/Seoul') + make_interval(months => v_months))::date;
  v_end := ((v_endd + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';

  insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, ref, country, note)
  values (p_user, v_level, now(), v_end, 'active', p_amount, p_currency, 'paddle', p_txn, p_country, p_env);

  insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
  values (p_user, v_level, 'active', public.kst_today(), v_endd, now())
  on conflict (user_id, class_code) do update set status = 'active',
    ends_on = greatest(coalesce(public.enrollments.ends_on, v_endd), v_endd), updated_at = now();

  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_user, p_user, 'paddle_paid', jsonb_build_object('level', v_level, 'ends', v_endd, 'txn', p_txn, 'amount', p_amount, 'currency', p_currency, 'env', p_env));
  update public.pay_events set result = 'granted' where event_id = p_event_id;
  return jsonb_build_object('ok', true, 'level', v_level, 'ends', v_endd);
end $$;
