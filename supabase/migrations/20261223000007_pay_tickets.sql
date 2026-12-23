-- 2026-12-23 율미 결정: 결제를 서버에서도 막아요.
-- 결제창을 열기 전에 서버가 "살 수 있는지" 확인하고 결제표(ticket)를 줘요. 결제표는 그 학생 · 그 레벨에만 쓸 수 있어요.
-- 결제 알림이 오면 결제표가 맞는지 다시 확인해요. 맞지 않으면 레벨을 열지 않고 "막힌 결제"로 남겨요(관리자가 환불).
-- 관리자 · 운영자 결제는 결제표 없이도 열려요(테스트 · 예전 화면 대비).
-- 더하기만 해요: 새 표 1개, 새 함수 4개.

create table if not exists public.pay_tickets (
  token text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  level text not null check (level in ('LH','SS','GE')),
  gift_to text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '1 day',
  used_txn text
);
alter table public.pay_tickets enable row level security;
-- 정책 없음: 함수로만 읽고 써요
create index if not exists pay_tickets_user on public.pay_tickets (user_id, created_at);

-- 학생: 결제창 열기 전에 결제표 받기
create or replace function public.pay_ticket(p_level text, p_gift_to text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); v text; g text := nullif(lower(trim(coalesce(p_gift_to, ''))), '');
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if p_level not in ('LH','SS','GE') then raise exception 'level'; end if;
  -- 선물은 지금 규칙상 레벨을 막지 않아요. 내 것은 살 수 있는 레벨만.
  if g is null and not coalesce((public.web_can_buy(uid) ->> p_level)::boolean, false) then
    return jsonb_build_object('ok', false, 'why', 'not_allowed');
  end if;
  if (select count(*) from public.pay_tickets where user_id = uid and created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'why', 'too_many');
  end if;
  delete from public.pay_tickets where user_id = uid and used_txn is null and expires_at < now();
  v := replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '');
  insert into public.pay_tickets (token, user_id, level, gift_to) values (v, uid, p_level, g);
  return jsonb_build_object('ok', true, 'ticket', v);
end $$;
revoke all on function public.pay_ticket(text, text) from public, anon;
grant execute on function public.pay_ticket(text, text) to authenticated;

-- 웹훅: 결제표 확인 (맞으면 쓴 것으로 표시)
create or replace function public.pay_ticket_check(p_env text, p_txn text, p_user uuid, p_price text, p_ticket text, p_gift_to text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare v_level text; t record; g text := nullif(lower(trim(coalesce(p_gift_to, ''))), '');
begin
  select level into v_level from public.pay_prices where price_id = p_price and env = p_env;
  if v_level is null then return jsonb_build_object('ok', true, 'why', 'unknown_price'); end if; -- pay_grant가 따로 거절해요
  if p_user is not null and exists (select 1 from public.profiles where id = p_user and role in ('admin','staff')) then
    return jsonb_build_object('ok', true, 'why', 'staff');
  end if;
  select * into t from public.pay_tickets where token = coalesce(p_ticket, '') for update;
  if t.token is null then return jsonb_build_object('ok', false, 'why', 'no_ticket'); end if;
  if t.user_id is distinct from p_user then return jsonb_build_object('ok', false, 'why', 'other_user'); end if;
  if t.level <> v_level then return jsonb_build_object('ok', false, 'why', 'other_level'); end if;
  if t.gift_to is distinct from g then return jsonb_build_object('ok', false, 'why', 'gift_mismatch'); end if;
  if t.used_txn is not null and t.used_txn <> p_txn then return jsonb_build_object('ok', false, 'why', 'used'); end if;
  if t.used_txn is null and t.expires_at < now() - interval '1 day' then return jsonb_build_object('ok', false, 'why', 'expired'); end if;
  update public.pay_tickets set used_txn = p_txn where token = t.token;
  return jsonb_build_object('ok', true);
end $$;
revoke all on function public.pay_ticket_check(text,text,uuid,text,text,text) from public, anon, authenticated;
grant execute on function public.pay_ticket_check(text,text,uuid,text,text,text) to service_role;

-- 웹훅: 막힌 결제 기록 (레벨은 열지 않아요)
create or replace function public.pay_block(p_event_id text, p_event_type text, p_env text, p_txn text, p_user uuid, p_why text, p_payload jsonb)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  insert into public.pay_events (event_id, event_type, txn_id, env, user_id, payload, result)
  values (p_event_id, p_event_type, p_txn, p_env, p_user, coalesce(p_payload, '{}'::jsonb) || jsonb_build_object('why', p_why), 'blocked')
  on conflict (event_id) do nothing;
  if found and p_user is not null and exists (select 1 from public.profiles where id = p_user) then
    insert into public.admin_log (admin_id, target_id, action, detail)
    values (p_user, p_user, 'paddle_blocked', jsonb_build_object('txn', p_txn, 'why', p_why, 'env', p_env));
  end if;
  return jsonb_build_object('ok', true, 'blocked', true, 'why', p_why);
end $$;
revoke all on function public.pay_block(text,text,text,text,uuid,text,jsonb) from public, anon, authenticated;
grant execute on function public.pay_block(text,text,text,text,uuid,text,jsonb) to service_role;

-- 관리자: 막힌 결제 목록 (Paddle에서 환불해 주세요)
create or replace function public.admin_pay_blocked(p_limit int default 30)
returns jsonb language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(r order by r.at desc) from (
    select e.received_at as at, e.txn_id, e.env, e.payload->>'why' as why, u.email,
           (select p.level from public.pay_prices p where p.price_id = e.payload->'items'->0->>'price_id' and p.env = e.env) as level
      from public.pay_events e left join auth.users u on u.id = e.user_id
     where e.result = 'blocked'
     order by e.received_at desc limit greatest(1, least(coalesce(p_limit, 30), 200))) r), '[]'::jsonb);
end $$;
revoke all on function public.admin_pay_blocked(int) from public, anon;
grant execute on function public.admin_pay_blocked(int) to authenticated;
