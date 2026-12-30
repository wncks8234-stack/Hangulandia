-- 아직 적용 안 함(꺼진 채로 준비). 2026-12-30 12:43 · 12:56 사장님: 카드는 Paddle, OXXO · 계좌이체는 Hotmart. 학생이 둘 중에 고름
-- 시험: tools/qa/hotmart/test.sql · test.mjs. 켜는 법과 끄는 법: supabase/functions/hotmart-webhook/README.md
-- 이미 있는 pay_grant · pay_refund · 결제표를 그대로 씀. 새 학생 기록 없음(결제 메일 · 주소는 저장하지 않음). web_purchases.source는 'paddle'(= 온라인 결제) 그대로이고 ref가 'HP…'면 Hotmart
create table if not exists public.pay_hotmart (
  level text primary key check (level in ('LH','SS','GE','ALL')),
  product_id text unique,                                   -- Hotmart 상품 번호(웹훅 data.product.id)
  url text check (url ~ '^https://pay[.]hotmart[.]com/[A-Za-z0-9]+([?][A-Za-z0-9=&_-]*)?$'),  -- 결제 주소
  in_use boolean not null default false,
  admin_only boolean not null default true,                 -- 처음에는 관리자에게만 보이게 켜서 시험
  updated_at timestamptz not null default now()
);
alter table public.pay_hotmart enable row level security;
revoke all on public.pay_hotmart from anon, authenticated;
insert into public.pay_hotmart (level) values ('LH'),('SS'),('GE') on conflict do nothing;

-- 가격표의 자리(레벨을 찾는 데만 씀). active = false라 Paddle 화면의 가격에는 섞이지 않음
insert into public.pay_prices (price_id, env, level, months, usd, usd_regular, active) values
  ('hotmart:LH','live','LH',1,5,10,false), ('hotmart:SS','live','SS',2,10,19,false), ('hotmart:GE','live','GE',2,10,19,false)
on conflict (price_id) do nothing;
create index if not exists pay_tickets_short on public.pay_tickets (left(token, 24));

-- 지금 이 학생에게 Hotmart로 살 수 있는 레벨
create or replace function public.pay_hotmart_open() returns jsonb
 language sql stable security definer set search_path to 'public' as $$
  select coalesce(jsonb_agg(level order by level), '[]'::jsonb) from public.pay_hotmart
   where auth.uid() is not null and in_use and url is not null and product_id is not null and (not admin_only or coalesce(public.is_admin(), false));
$$;

-- 결제표를 만들고 결제 주소를 줌. Hotmart 추적 번호는 30자까지라 결제표의 앞 24자(96비트)만 붙임. OXXO는 며칠 뒤에 내기도 해서 8일 동안 살아 있음
create or replace function public.pay_hotmart_ticket(p_level text, p_terms text, p_lang text) returns jsonb
 language plpgsql security definer set search_path to 'public' as $$
declare r jsonb; h public.pay_hotmart%rowtype; v_c text;
begin
  if auth.uid() is null then raise exception 'login' using errcode = '28000'; end if;
  if not public.pay_hotmart_open() ? p_level then return jsonb_build_object('ok', false, 'why', 'off'); end if;
  select * into h from public.pay_hotmart where level = p_level;
  r := public.pay_ticket_v2(p_level, null, p_terms, p_lang);
  if not coalesce((r ->> 'ok')::boolean, false) then return r; end if;
  update public.pay_tickets set expires_at = now() + interval '8 days' where token = r ->> 'ticket' and user_id = auth.uid();
  v_c := left(r ->> 'ticket', 24);
  return jsonb_build_object('ok', true, 'url', h.url || case when position('?' in h.url) > 0 then '&' else '?' end || 'sck=' || v_c || '&xcod=' || v_c);
end $$;

-- Hotmart 알림 하나를 처리. 서버 함수 hotmart-webhook만 부름(비밀 번호를 확인한 뒤)
create or replace function public.pay_hotmart_event(p_id text, p_event text, p_txn text, p_product text, p_code text, p_email text,
    p_amount numeric, p_currency text, p_country text, p_method text, p_payload jsonb) returns jsonb
 language plpgsql security definer set search_path to 'public' as $$
declare v_level text; t public.pay_tickets%rowtype; v_user uuid; v_price text; chk jsonb; r jsonb; v_id text := 'hm:' || p_id;
  pl jsonb; v_why text; n int;
begin
  if coalesce(p_id, '') = '' or coalesce(p_txn, '') !~ '^[A-Za-z0-9-]{3,60}$' then return jsonb_build_object('ok', false, 'why', 'shape'); end if;
  select level into v_level from public.pay_hotmart where product_id = p_product;
  v_price := 'hotmart:' || v_level;
  pl := coalesce(p_payload, '{}'::jsonb) || jsonb_build_object('via', 'hotmart', 'items', jsonb_build_array(jsonb_build_object('price_id', v_price, 'quantity', 1)));

  if p_event in ('PURCHASE_REFUNDED', 'PURCHASE_CHARGEBACK') then
    return public.pay_refund(v_id, 'adjustment.' || lower(p_event), 'live', p_txn, pl);
  end if;
  if p_event = 'PURCHASE_PROTEST' then
    perform public.pay_flag(v_id, 'adjustment.' || lower(p_event), 'live', p_txn, pl); return jsonb_build_object('ok', true, 'flag', true);
  end if;
  if p_event not in ('PURCHASE_APPROVED', 'PURCHASE_COMPLETE') then
    perform public.pay_note(v_id, lower(p_event), 'live', p_txn, pl); return jsonb_build_object('ok', true, 'noted', true);
  end if;
  -- 보장 기간이 끝나면 같은 결제로 COMPLETE가 한 번 더 옴
  if exists (select 1 from public.web_purchases where source = 'paddle' and ref = p_txn) then
    perform public.pay_note(v_id, lower(p_event), 'live', p_txn, pl); return jsonb_build_object('ok', true, 'already', true);
  end if;

  if v_level is null then v_why := 'unknown_product';
  else
    if p_code ~ '^[0-9a-f]{24}$' then select * into t from public.pay_tickets where left(token, 24) = p_code; end if;
    if t.token is not null then
      v_user := t.user_id;
      chk := public.pay_ticket_check('live', p_txn, v_user, v_price, t.token, null);
      if not coalesce((chk ->> 'ok')::boolean, false) then v_why := chk ->> 'why'; end if;
    elsif v_level = 'LH' and p_email is not null then
      -- Hotmart 가게에서 바로 산 경우: 결제한 메일이 우리 학생의 구글 메일과 같을 때만. 씨앗만(새싹부터는 시험을 봐야 살 수 있음)
      select count(*), min(id::text)::uuid into n, v_user from auth.users where lower(email) = lower(trim(p_email));
      if n <> 1 then v_user := null; v_why := 'no_ticket'; end if;
    else v_why := 'no_ticket'; end if;
  end if;
  if v_why is not null then
    return public.pay_block(v_id, lower(p_event), 'live', p_txn, v_user, v_why, pl);
  end if;
  r := public.pay_grant(v_id, lower(p_event), 'live', p_txn, v_user, v_price, p_amount, p_currency, p_country, pl);
  if coalesce((r ->> 'ok')::boolean, false) then
    perform public.pay_set_card(p_txn, left('Hotmart' || coalesce(' · ' || nullif(regexp_replace(coalesce(p_method, ''), '[^A-Za-z ]', '', 'g'), ''), ''), 40));
  end if;
  return r;
end $$;

-- 약관 동의 기록: 아직 살아 있는 결제표(OXXO를 며칠 뒤에 낼 때)의 것은 지우지 않게. 나머지는 전과 같음
do $$
declare s text; a text := 'and not exists (select 1 from public.pay_tickets t where t.token = c.ticket and t.used_txn is not null)';
begin
  s := pg_get_functiondef('public.pay_ticket_v2(text,text,text,text)'::regprocedure);
  if position('t.expires_at > now()' in s) = 0 then
    if position(a in s) = 0 then raise exception 'pay_ticket_v2가 달라짐: 손으로 맞춰야 함'; end if;
    execute replace(s, a, 'and not exists (select 1 from public.pay_tickets t where t.token = c.ticket and (t.used_txn is not null or t.expires_at > now()))');
  end if;
end $$;

revoke all on function public.pay_hotmart_open(), public.pay_hotmart_ticket(text,text,text),
  public.pay_hotmart_event(text,text,text,text,text,text,numeric,text,text,text,jsonb) from public, anon, authenticated;
grant execute on function public.pay_hotmart_open(), public.pay_hotmart_ticket(text,text,text) to authenticated;
grant execute on function public.pay_hotmart_event(text,text,text,text,text,text,numeric,text,text,text,jsonb) to service_role;
