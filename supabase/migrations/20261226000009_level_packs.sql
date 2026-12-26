-- !! 2026-12-26: 진짜 서버에는 아직 적용 안 함(사장님 허락 뒤). 서버 사본 시험은 통과: tools/qa/level-packs-test.sql
-- 사장님 2026-12-26 14:56 ~ 15:04: 레벨별 패키지 + 세 레벨(250일, 15:47 결정) 패키지, 월 구독 없음.
-- 1) 레벨 테스트에서 새싹 기준(한글 6/6 · 생활 표현 5/7)이 나오면 새싹을 바로 살 수 있음(상담 없음). 꽃잎은 새싹 시험 합격으로만.
-- 2) 레벨 테스트는 하루 한 번(한국 날짜). 3) 이어서 사면 어느 레벨이든 남은 날이 더해짐.
-- 4) 전에 산 레벨은 지금 이용 중인 더 높은 레벨이 끝날 때까지 같이 열림. 5) 250일 패키지: 세 레벨 모두, 다음 레벨은 합격하면 열림.
-- 함수 모양(인자 · 돌려주는 값)은 그대로, 칸은 더하기만.
alter table public.web_purchases add column if not exists pack boolean not null default false;
alter table public.pay_prices drop constraint pay_prices_level_check, add constraint pay_prices_level_check check (level in ('LH','SS','GE','ALL'));
alter table public.pay_tickets drop constraint pay_tickets_level_check, add constraint pay_tickets_level_check check (level in ('LH','SS','GE','ALL'));

create or replace function public.level_days(p_level text)
 returns integer language sql immutable set search_path to 'public' as $$
  select case p_level when 'LH' then 50 when 'SS' then 100 when 'GE' then 100 when 'ALL' then 250 end;
$$;
create or replace function public.level_ord(p_level text)
 returns integer language sql immutable set search_path to 'public' as $$
  select case p_level when 'LH' then 0 when 'SS' then 1 when 'GE' then 2 end;
$$;

create or replace function public.web_can_buy(p_user uuid)
 returns jsonb language sql stable security definer set search_path to 'public' as $function$
  with b as (select level from public.web_purchases where user_id = p_user and status in ('active','refunded') group by level),
       u as (select level from public.level_unlocks where user_id = p_user and active),
       s as (select role in ('admin','staff') st from public.profiles where id = p_user)
  select jsonb_build_object('LH', true, 'ALL', true,
    'SS', coalesce((select st from s), false) or exists (select 1 from b where level in ('SS','GE')) or exists (select 1 from u)
          or exists (select 1 from public.level_certs where user_id = p_user and level = 'LH')
          or exists (select 1 from public.level_tests where user_id = p_user and best = 'SS'),
    'GE', coalesce((select st from s), false) or exists (select 1 from b where level = 'GE') or exists (select 1 from u where level = 'GE'));
$function$;

-- 이 레벨을 언제까지 볼 수 있나 (안 산 레벨이면 null)
create or replace function public.web_level_end(p_user uuid, p_level text)
 returns timestamptz language sql stable security definer set search_path to 'public' as $function$
  with r as (select level, pack, ends_at from public.web_purchases where user_id = p_user and status = 'active' and starts_at <= now()),
       o as (select exists (select 1 from r where level = p_level)
                 or exists (select 1 from r where pack and (public.level_ord(p_level) <= public.level_ord(r.level)
                                                            or coalesce((public.web_can_buy(p_user) ->> p_level)::boolean, false))) own)
  select max(r.ends_at) from r, o where o.own and (r.pack or public.level_ord(r.level) >= public.level_ord(p_level));
$function$;

create or replace function public.web_has_level(p_user uuid, p_level text)
 returns boolean language sql stable security definer set search_path to 'public' as $function$
  select coalesce(public.web_level_end(p_user, p_level) > now(), false);
$function$;

-- 새로 산 기간이 시작되는 때: 지금 이용 중이면 가장 늦게 끝나는 날 뒤 (운영자의 2099년 이용권은 셈에서 뺌)
create or replace function public.pay_base(p_user uuid)
 returns timestamptz language sql stable security definer set search_path to 'public' as $function$
  select greatest(now(), coalesce(max(ends_at), now())) from public.web_purchases
   where user_id = p_user and status = 'active' and ends_at > now() and ends_at < now() + interval '10 years';
$function$;

-- 앱 이용 기간을 이용권에 맞춤. p_exact = 환불처럼 줄어들 수 있을 때
create or replace function public.pay_enroll_sync(p_user uuid, p_exact boolean)
 returns void language plpgsql security definer set search_path to 'public' as $function$
declare l text; e timestamptz; d date;
begin
  foreach l in array array['LH','SS','GE'] loop
    select greatest(public.web_level_end(p_user, l), max(ends_at)) into e from public.web_purchases
      where user_id = p_user and status = 'active' and pack;
    if e > now() then
      d := (e at time zone 'Asia/Seoul')::date;
      insert into public.enrollments as n (user_id, class_code, status, starts_on, ends_on, updated_at)
      values (p_user, l, 'active', public.kst_today(), d, now())
      on conflict (user_id, class_code) do update set status = 'active',
        ends_on = case when p_exact then d else greatest(coalesce(n.ends_on, d), d) end, updated_at = now();
    elsif p_exact then
      update public.enrollments set status = 'ended', ends_on = public.kst_today() - 1, updated_at = now()
        where user_id = p_user and class_code = l and status = 'active'
          and exists (select 1 from public.web_purchases where user_id = p_user and (level = l or pack));
    end if;
  end loop;
end $function$;

create or replace function public.pay_open_level(p_user uuid, p_level text, p_months integer, p_txn text, p_amount numeric, p_currency text, p_country text, p_env text, p_action text, p_extra jsonb)
 returns date language plpgsql security definer set search_path to 'public' as $function$
declare v_end timestamptz; v_endd date;
begin
  v_endd := (public.pay_base(p_user) at time zone 'Asia/Seoul')::date + public.level_days(p_level);
  v_end := ((v_endd + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
  insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, ref, country, note)
  values (p_user, p_level, now(), v_end, 'active', p_amount, p_currency, 'paddle', p_txn, p_country, p_env || case when p_action = 'paddle_gift' then ' gift' else '' end);
  perform public.pay_enroll_sync(p_user, false);
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_user, p_user, p_action, jsonb_build_object('level', p_level, 'ends', v_endd, 'txn', p_txn, 'amount', p_amount, 'currency', p_currency, 'env', p_env) || coalesce(p_extra, '{}'::jsonb));
  return v_endd;
end $function$;

create or replace function public.pay_grant(p_event_id text, p_event_type text, p_env text, p_txn text, p_user uuid, p_price text, p_amount numeric, p_currency text, p_country text, p_payload jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_level text; v_pack boolean; v_can jsonb; v_end timestamptz; v_endd date;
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

  v_endd := (public.pay_base(p_user) at time zone 'Asia/Seoul')::date + public.level_days(v_level);
  v_end := ((v_endd + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second';
  v_pack := v_level = 'ALL';
  if v_pack then  -- 패키지: 지금 시작할 수 있는 가장 높은 레벨로 기록, 나머지는 합격하면 자동으로 열림
    v_can := public.web_can_buy(p_user);
    v_level := case when (v_can ->> 'GE')::boolean then 'GE' when (v_can ->> 'SS')::boolean then 'SS' else 'LH' end;
  end if;

  insert into public.web_purchases (user_id, level, starts_at, ends_at, status, amount, currency, source, ref, country, note, pack)
  values (p_user, v_level, now(), v_end, 'active', p_amount, p_currency, 'paddle', p_txn, p_country, p_env, v_pack);
  perform public.pay_enroll_sync(p_user, false);

  insert into public.admin_log (admin_id, target_id, action, detail)
  values (p_user, p_user, 'paddle_paid', jsonb_build_object('level', v_level, 'pack', v_pack, 'ends', v_endd, 'txn', p_txn, 'amount', p_amount, 'currency', p_currency, 'env', p_env));
  update public.pay_events set result = 'granted' where event_id = p_event_id;
  return jsonb_build_object('ok', true, 'level', v_level, 'pack', v_pack, 'ends', v_endd);
end $function$;

create or replace function public.pay_refund(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare v_row public.web_purchases%rowtype;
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

  -- 앞 결제를 환불하면 뒤에 이어 붙인 결제(레벨이 달라도)를 그 날수만큼 당겨요. 뒤 결제가 원래 받을 기간보다 짧아지지는 않아요.
  update public.web_purchases p set ends_at = ((greatest(
        (p.ends_at at time zone 'Asia/Seoul')::date - public.level_days(case when v_row.pack then 'ALL' else v_row.level end) - coalesce(v_row.ext_days, 0),
        (p.created_at at time zone 'Asia/Seoul')::date + public.level_days(case when p.pack then 'ALL' else p.level end) + coalesce(p.ext_days, 0)) + 1)::timestamp at time zone 'Asia/Seoul') - interval '1 second'
    where p.user_id = v_row.user_id and p.status = 'active' and p.source = 'paddle'
      and p.ends_at > v_row.ends_at and p.ends_at > now();

  perform public.pay_enroll_sync(v_row.user_id, true);
  insert into public.admin_log (admin_id, target_id, action, detail)
  values (v_row.user_id, v_row.user_id, 'paddle_refund', jsonb_build_object('level', v_row.level, 'pack', v_row.pack, 'txn', p_txn, 'env', p_env));
  perform public.staff_sync(v_row.user_id);
  return jsonb_build_object('ok', true);
end $function$;

-- 몸체에서 한 부분만 바꾸는 함수들
do $do$
declare d text; n text;
  procedure_missing text := '바꿀 곳을 못 찾음: ';
begin
  d := pg_get_functiondef('public.pay_ticket(text,text)'::regprocedure);
  n := replace(d, $q$p_level not in ('LH','SS','GE')$q$, $q$p_level not in ('LH','SS','GE','ALL')$q$);
  if n = d then raise exception '%pay_ticket', procedure_missing; end if; execute n;

  d := pg_get_functiondef('public.my_space()'::regprocedure);
  n := replace(d, $q$'purchases', coalesce((select jsonb_agg(jsonb_build_object('level', level, 'starts_at', starts_at, 'ends_at', ends_at,
        'active', now() >= starts_at and now() < ends_at, 'amount', amount, 'currency', currency) order by starts_at desc)
      from public.web_purchases where user_id = uid and status = 'active'), '[]'::jsonb)$q$,
    $q$'purchases', coalesce((select jsonb_agg(jsonb_build_object('level', x.l, 'starts_at', x.s, 'ends_at', x.e, 'active', x.e > now(), 'pack', x.k) order by public.level_ord(x.l) desc)
      from (select v.l, public.web_level_end(uid, v.l) e,
          (select max(w.starts_at) from public.web_purchases w where w.user_id = uid and w.status = 'active' and (w.level = v.l or w.pack)) s,
          exists (select 1 from public.web_purchases w where w.user_id = uid and w.status = 'active' and w.pack and w.ends_at > now()) k
        from (values ('LH'),('SS'),('GE')) v(l)) x where x.e is not null), '[]'::jsonb)$q$);
  if n = d then raise exception '%my_space', procedure_missing; end if; execute n;

  d := pg_get_functiondef('public.my_payments()'::regprocedure);
  n := replace(d, $q$'level', p.level, 'at', p.created_at$q$, $q$'level', p.level, 'pack', p.pack, 'days', public.level_days(case when p.pack then 'ALL' else p.level end), 'at', p.created_at$q$);
  if n = d then raise exception '%my_payments', procedure_missing; end if; execute n;

  d := pg_get_functiondef('public.my_refund_info()'::regprocedure);
  n := replace(replace(d, 'public.web_paid_watched(p.user_id, p.level)', $q$(case when p.pack then public.web_paid_watched(p.user_id, 'LH') + public.web_paid_watched(p.user_id, 'SS') + public.web_paid_watched(p.user_id, 'GE') else public.web_paid_watched(p.user_id, p.level) end)$q$),
    $q$'level', p.level,$q$, $q$'level', p.level, 'pack', p.pack,$q$);
  if n = d then raise exception '%my_refund_info', procedure_missing; end if; execute n;

  d := pg_get_functiondef('public.extend_my_access(text)'::regprocedure);
  n := replace(d, $q$case when p_level = 'LH' then 3 else 5 end$q$, $q$case when p_level = 'LH' and not v_p.pack then 3 else 5 end$q$);
  if n = d then raise exception '%extend', procedure_missing; end if; execute n;

  d := pg_get_functiondef('public.admin_students(text)'::regprocedure);
  n := replace(d, $q$(select max(wp.ends_at) from public.web_purchases wp where wp.user_id = u.id and wp.level = l.code and wp.status = 'active')$q$, $q$public.web_level_end(u.id, l.code)$q$);
  if n = d then raise exception '%admin_students', procedure_missing; end if; execute n;

  d := pg_get_functiondef('public.level_test_submit(integer[])'::regprocedure);
  n := replace(d, $q$raise exception 'answers'; end if;$q$, $q$raise exception 'answers'; end if;
  -- 2026-12-26 사장님: 하루 한 번(한국 날짜). 운영자는 제한 없음
  if exists (select 1 from public.level_tests where user_id = uid and (taken_at at time zone 'Asia/Seoul')::date = public.kst_today())
     and not exists (select 1 from public.profiles where id = uid and role in ('admin','staff')) then
    raise exception 'tomorrow'; end if;$q$);
  if n = d then raise exception '%level_test', procedure_missing; end if; execute n;
end $do$;

revoke all on function public.web_level_end(uuid,text), public.pay_base(uuid), public.pay_enroll_sync(uuid,boolean) from public, anon, authenticated;
revoke all on function public.level_ord(text) from public, anon;
grant execute on function public.level_ord(text) to authenticated, service_role;
grant execute on function public.web_level_end(uuid,text), public.pay_base(uuid), public.pay_enroll_sync(uuid,boolean) to service_role;
