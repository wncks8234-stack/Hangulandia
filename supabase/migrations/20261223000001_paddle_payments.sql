-- 2026-12-23 율미 결정: 온라인 결제는 Paddle(판매 대행, 세금 대납).
-- 씨앗 US$9(정가 15) 1개월, 새싹·꽃잎 US$29(정가 35) 2개월. 환불 14일 조건 없이.
-- 더하기만 해요: 새 표 2개, web_purchases에 열 1개와 source 값 'paddle', 새 함수.

-- 1) 결제 설정: 공개 키(client token)와 가격 ID. 비밀이 아니라서 누구나 읽어요.
create table if not exists public.pay_prices (
  price_id text primary key,
  env text not null check (env in ('sandbox','live')),
  level text not null check (level in ('LH','SS','GE')),
  months int not null check (months between 1 and 24),
  usd numeric not null,
  usd_regular numeric,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.pay_prices enable row level security;

create table if not exists public.pay_config (
  env text primary key check (env in ('sandbox','live')),
  client_token text,
  in_use boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table public.pay_config enable row level security;

-- 2) Paddle이 보낸 알림 기록(같은 알림이 두 번 와도 한 번만 처리)
create table if not exists public.pay_events (
  event_id text primary key,
  event_type text not null,
  txn_id text,
  env text,
  user_id uuid,
  result text,
  payload jsonb,
  received_at timestamptz not null default now()
);
alter table public.pay_events enable row level security;
-- 정책 없음 = 함수와 서버만 접근

-- 3) 구매 기록에 결제 나라, source 'paddle'
alter table public.web_purchases add column if not exists country text;
alter table public.web_purchases drop constraint if exists web_purchases_source_check;
alter table public.web_purchases add constraint web_purchases_source_check
  check (source = any (array['manual','dlocal','gift','paddle']));
create unique index if not exists web_purchases_paddle_ref on public.web_purchases (ref) where source = 'paddle';

-- 4) 학생 화면이 쓰는 결제 설정 (지금 쓰는 환경 하나)
create or replace function public.pay_checkout_config()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((
    select jsonb_build_object('env', c.env, 'token', c.client_token,
      'prices', coalesce((select jsonb_object_agg(p.level, jsonb_build_object('id', p.price_id, 'usd', p.usd, 'regular', p.usd_regular, 'months', p.months))
                 from public.pay_prices p where p.env = c.env and p.active), '{}'::jsonb))
    from public.pay_config c where c.in_use and c.client_token is not null limit 1
  ), jsonb_build_object('env', null));
$$;
grant execute on function public.pay_checkout_config() to anon, authenticated;

-- 5) 결제 완료 → 그 레벨 열기 (웹훅 함수만 부름)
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

-- 6) 환불 승인 → 그 결제로 열린 기간 닫기
create or replace function public.pay_refund(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_row public.web_purchases%rowtype; v_left timestamptz;
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, payload)
  values (p_event_id, p_event_type, p_txn, p_env, p_payload)
  on conflict (event_id) do nothing;
  if not found then return jsonb_build_object('ok', true, 'dup', true); end if;

  select * into v_row from public.web_purchases where source = 'paddle' and ref = p_txn and status = 'active';
  if v_row.id is null then
    update public.pay_events set result = 'no_purchase' where event_id = p_event_id;
    return jsonb_build_object('ok', false, 'why', 'no_purchase');
  end if;
  update public.web_purchases set status = 'refunded', ends_at = least(ends_at, now()) where id = v_row.id;
  update public.pay_events set user_id = v_row.user_id, result = 'refunded' where event_id = p_event_id;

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
end $$;

-- 7) 기타 알림 기록만
create or replace function public.pay_note(p_event_id text, p_event_type text, p_env text, p_txn text, p_payload jsonb)
returns void language sql security definer set search_path = public as $$
  insert into public.pay_events (event_id, event_type, txn_id, env, payload, result)
  values (p_event_id, p_event_type, p_txn, p_env, p_payload, 'noted') on conflict (event_id) do nothing;
$$;

revoke all on function public.pay_grant(text,text,text,text,uuid,text,numeric,text,text,jsonb) from public, anon, authenticated;
revoke all on function public.pay_refund(text,text,text,text,jsonb) from public, anon, authenticated;
revoke all on function public.pay_note(text,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.pay_grant(text,text,text,text,uuid,text,numeric,text,text,jsonb) to service_role;
grant execute on function public.pay_refund(text,text,text,text,jsonb) to service_role;
grant execute on function public.pay_note(text,text,text,text,jsonb) to service_role;
