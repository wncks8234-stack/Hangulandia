CREATE OR REPLACE FUNCTION public.pay_refund(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare v_row public.web_purchases%rowtype; v_left timestamptz;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;

  update public.pay_gifts set status = 'refunded' where txn_id = p_txn and status = 'waiting';
  if found then
    update public.pay_events set result = 'gift_refunded' where event_id = p_event_id;
    return jsonb_build_object('ok', true, 'gift', 'refunded');
  end if;

  select * into v_row from public.web_purchases where source = 'paddle' and ref = p_txn and status = 'active';
  if v_row.id is null then
    update public.pay_events set result = 'no_purchase' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_purchase');
  end if;
  update public.web_purchases set status = 'refunded', ends_at = least(ends_at, now()) where id = v_row.id;
  update public.pay_gifts set status = 'refunded' where txn_id = p_txn;
  update public.pay_events set user_id = v_row.user_id, result = 'refunded' where event_id = p_event_id;

  -- 2026-12-25: 같은 레벨을 두 번 결제한 뒤 앞 결제를 환불하면, 뒤에 이어 붙인 결제를 한 번 값만큼 당겨요
  -- (전에는 환불받고도 앞 결제 기간까지 그대로 남아 두 배로 열렸어요). 뒤 결제가 원래 받을 기간보다 짧아지지는 않아요.
  update public.web_purchases p set ends_at = ((greatest(
        (p.ends_at at time zone 'Asia/Seoul')::date - public.level_days(p.level) - coalesce(v_row.ext_days, 0),
        (p.created_at at time zone 'Asia/Seoul')::date + public.level_days(p.level) + coalesce(p.ext_days, 0)) + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second'
    where p.user_id = v_row.user_id and p.level = v_row.level and p.status = 'active' and p.source = 'paddle'
      and p.ends_at > v_row.ends_at and p.ends_at > now();

  select max(ends_at) into v_left from public.web_purchases
    where user_id = v_row.user_id and level = v_row.level and status = 'active' and ends_at > now();
  if v_left is null then
    update public.enrollments set status = 'ended', ends_on = public.kst_today() - 1, updated_at = now()
      where user_id = v_row.user_id and class_code = v_row.level;
  else
    update public.enrollments set ends_on = (v_left at time zone 'Asia/Seoul')::date, updated_at = now()
      where user_id = v_row.user_id and class_code = v_row.level;
  end if;
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (v_row.user_id, v_row.user_id, 'paddle_refund', jsonb_build_object('level', v_row.level, 'txn', p_txn, 'env', p_env));
  perform public.staff_sync(v_row.user_id);
  return jsonb_build_object('ok', true);
end $function$;
