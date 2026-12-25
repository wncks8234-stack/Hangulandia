-- owner 2026-12-25: 이용 기간을 개월에서 정확한 날수로. 씨앗 50일 · 새싹 100일 · 꽃잎 100일.
-- 더하기만: 새 함수 level_days, 기존 함수는 모양(인자 · 돌려주는 값) 그대로 두고 날수 계산만 바꿈. months 칸은 기록용으로 남김.
-- 결제한 날 D → D+50(또는 100)일 밤 11:59:59(한국 시간)까지. 이용 중에 다시 사면 지금 끝나는 날 뒤로 이어 붙임.

create or replace function public.level_days(p_level text)
 returns integer language sql immutable set search_path to 'public' as $$
  select case p_level when 'LH' then 50 when 'SS' then 100 when 'GE' then 100 end;
$$;
revoke all on function public.level_days(text) from public, anon;
grant execute on function public.level_days(text) to authenticated, service_role;

create or replace function public.pay_open_level(p_user uuid, p_level text, p_months integer, p_txn text, p_amount numeric, p_currency text, p_country text, p_env text, p_action text, p_extra jsonb)
 returns date language plpgsql security definer set search_path to 'public' as $function$
declare v_from timestamptz; v_end timestamptz; v_endd date;
begin
  select greatest(now(), coalesce(max(ends_at), now())) into v_from
    from public.web_purchases where user_id = p_user and level = p_level and status = 'active' and ends_at > now();
  v_endd := (v_from at time zone 'Asia/Seoul')::date + public.level_days(p_level);
  v_end := ((v_endd + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
  insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, ref, country, note)
  values (p_user, p_level, now(), v_end, 'active', p_amount, p_currency, 'paddle', p_txn, p_country, p_env || case when p_action = 'paddle_gift' then ' gift' else '' end);
  insert into public.enrollments (user_id, class_code, status, starts_on, ends_on, updated_at)
  values (p_user, p_level, 'active', public.kst_today(), v_endd, now())
  on conflict (user_id, class_code) do update set status = 'active',
    ends_on = greatest(coalesce(public.enrollments.ends_on, v_endd), v_endd), updated_at = now();
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_user, p_user, p_action, jsonb_build_object('level', p_level, 'ends', v_endd, 'txn', p_txn, 'amount', p_amount, 'currency', p_currency, 'env', p_env) || coalesce(p_extra, '{}'::jsonb));
  return v_endd;
end $function$;

create or replace function public.pay_grant(p_event_id text, p_event_type text, p_env text, p_txn text, p_user uuid, p_price text, p_amount numeric, p_currency text, p_country text, p_payload jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_level text; v_from timestamptz; v_end timestamptz; v_endd date;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, user_id, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_user, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;

  select level into v_level from public.pay_prices where price_id = p_price and env = p_env;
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

  select greatest(now(), coalesce(max(ends_at), now())) into v_from
    from public.web_purchases where user_id = p_user and level = v_level and status = 'active' and ends_at > now();
  v_endd := (v_from at time zone 'Asia/Seoul')::date + public.level_days(v_level);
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
end $function$;

create or replace function public.pay_checkout_config()
 returns jsonb language plpgsql stable security definer set search_path to 'public' as $function$
declare c public.pay_config%rowtype;
begin
  select * into c from public.pay_config where in_use and client_token is not null
    order by (env = 'live') desc limit 1;
  if c.env is null or (c.env = 'sandbox' and not coalesce(public.is_admin(), false)) then
    return jsonb_build_object('env', null);
  end if;
  return jsonb_build_object('env', c.env, 'token', c.client_token,
    'prices', coalesce((select jsonb_object_agg(p.level, jsonb_build_object('id', p.price_id, 'usd', p.usd, 'regular', p.usd_regular, 'months', p.months, 'days', public.level_days(p.level)))
               from public.pay_prices p where p.env = c.env and p.active), '{}'::jsonb));
end $function$;

create or replace function public.my_payments()
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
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
        'kind', 'gave_gift', 'level', g.level, 'at', g.created_at, 'months', g.months, 'days', public.level_days(g.level),
        'amount', g.amount, 'currency', g.currency, 'status', g.status, 'to', g.to_email,
        'refund_until', g.created_at + interval '14 days', 'card', g.card) order by g.created_at desc)
      from public.pay_gifts g where g.buyer_id = auth.uid()), '[]'::jsonb)
  );
$function$;
