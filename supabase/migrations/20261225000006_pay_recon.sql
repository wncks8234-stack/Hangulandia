-- 2026-12-25 율미 승인("일단 한번 해 봐"): 매일 Paddle 대조 + 월 정산 맞추기. 기존 표·함수는 바꾸지 않고 더하기만 해요.
--  - pay_ledger      : Paddle 거래를 우리 쪽에 한 줄씩 (금액 · 세금 · 수수료 · 율미 몫). 학생 이메일 · 주소는 넣지 않아요(나라 코드만).
--  - pay_recon_runs  : 대조를 돌린 기록
--  - pay_recon_apply : 엣지 함수 paddle-reconcile이 Paddle에서 받아 온 목록을 넣고, 빠진 결제 · 환불을 표시
--  - admin_ops_status: 빨간 불 'recon_missing', 회색 불 'recon_stale', 'ledger'(이번 달 정산 예정) 추가 (나머지는 그대로)
--  - 매일 한국 시간 새벽 3시 17분에 자동으로 돌아요 (pg_cron + pg_net). 호출 비밀값은 DB 안에서 만들어 Vault에만 있어요.

create table if not exists public.pay_ledger (
  txn_id text primary key,
  env text not null,
  status text,
  user_id uuid,
  level text,
  price_id text,
  currency text,           -- 학생이 낸 통화
  grand_total numeric,     -- 학생이 낸 금액(세금 포함)
  payout_currency text,    -- 율미에게 정산되는 통화
  p_total numeric,         -- 정산 통화 기준 합계
  p_tax numeric,           -- 세금
  p_fee numeric,           -- Paddle 수수료
  p_earnings numeric,      -- 율미 몫
  country text,
  billed_at timestamptz,
  adj_action text,         -- refund / chargeback (승인된 것만)
  adj_amount numeric,
  recon text,              -- null = 맞음, 'missing_grant' = Paddle은 결제 완료인데 우리는 안 열림, 'missing_refund' = Paddle은 환불 승인인데 우리는 열려 있음
  updated_at timestamptz not null default now()
);
alter table public.pay_ledger enable row level security;

create table if not exists public.pay_recon_runs (
  id bigserial primary key,
  ran_at timestamptz not null default now(),
  env text not null,
  ok boolean not null default true,
  checked int not null default 0,
  missing int not null default 0,
  detail jsonb
);
alter table public.pay_recon_runs enable row level security;

create or replace function public.pay_recon_apply(p_env text, p_txns jsonb, p_adjs jsonb, p_err text default null)
returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare r jsonb; n_chk int := 0; n_miss int := 0;
begin
  if p_err is not null then
    insert into public.pay_recon_runs (env, ok, detail) values (p_env, false, jsonb_build_object('err', left(p_err, 300)));
    return jsonb_build_object('ok', false);
  end if;
  for r in select * from jsonb_array_elements(coalesce(p_txns, '[]'::jsonb)) loop
    insert into public.pay_ledger (txn_id, env, status, user_id, level, price_id, currency, grand_total, payout_currency,
        p_total, p_tax, p_fee, p_earnings, country, billed_at, updated_at)
    values (r->>'txn', p_env, r->>'status', nullif(r->>'user', '')::uuid, r->>'level', r->>'price', r->>'currency',
        (r->>'grand_total')::numeric, r->>'pcur', (r->>'p_total')::numeric, (r->>'p_tax')::numeric, (r->>'p_fee')::numeric,
        (r->>'p_earnings')::numeric, r->>'country', (r->>'billed_at')::timestamptz, now())
    on conflict (txn_id) do update set status = excluded.status, user_id = coalesce(excluded.user_id, pay_ledger.user_id),
        level = excluded.level, price_id = excluded.price_id, currency = excluded.currency, grand_total = excluded.grand_total,
        payout_currency = excluded.payout_currency, p_total = excluded.p_total, p_tax = excluded.p_tax, p_fee = excluded.p_fee,
        p_earnings = excluded.p_earnings, country = excluded.country, billed_at = excluded.billed_at, updated_at = now();
    n_chk := n_chk + 1;
  end loop;
  for r in select * from jsonb_array_elements(coalesce(p_adjs, '[]'::jsonb)) loop
    update public.pay_ledger set adj_action = r->>'action', adj_amount = (r->>'amount')::numeric, updated_at = now()
      where txn_id = r->>'txn';
  end loop;

  -- 다시 계산: 이번에 받은 범위(같은 env)만
  update public.pay_ledger l set recon = null where l.env = p_env;
  update public.pay_ledger l set recon = 'missing_grant'
    where l.env = p_env and l.status in ('completed', 'paid') and l.adj_action is null
      and not exists (select 1 from public.web_purchases w where w.source = 'paddle' and w.ref = l.txn_id)
      and not exists (select 1 from public.pay_gifts g where g.txn_id = l.txn_id)
      and not exists (select 1 from public.pay_events e where e.txn_id = l.txn_id and e.result in ('blocked', 'sandbox_not_admin'))
      and l.billed_at < now() - interval '10 minutes';
  update public.pay_ledger l set recon = 'missing_refund'
    where l.env = p_env and l.adj_action in ('refund', 'chargeback')
      and exists (select 1 from public.web_purchases w where w.source = 'paddle' and w.ref = l.txn_id and w.status = 'active');
  select count(*) into n_miss from public.pay_ledger where env = p_env and recon is not null;
  insert into public.pay_recon_runs (env, ok, checked, missing, detail)
    values (p_env, true, n_chk, n_miss, jsonb_build_object('adjs', jsonb_array_length(coalesce(p_adjs, '[]'::jsonb))));
  return jsonb_build_object('ok', true, 'checked', n_chk, 'missing', n_miss);
end $function$;

create or replace function public.pay_ledger_month()
returns jsonb language sql stable security definer set search_path to 'public' as $function$
  select coalesce(jsonb_agg(jsonb_build_object('cur', payout_currency, 'n', n, 'total', t, 'tax', x, 'fee', f, 'earnings', e, 'refunds', rf)), '[]'::jsonb)
  from (
    select payout_currency, count(*) n, sum(p_total) t, sum(p_tax) x, sum(p_fee) f, sum(p_earnings) e,
           count(*) filter (where adj_action is not null) rf
    from public.pay_ledger
    where env = 'live' and status in ('completed', 'paid')
      and billed_at >= date_trunc('month', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul'
    group by payout_currency) m;
$function$;

-- 엣지 함수가 자동 호출을 믿어도 되는지 확인 (비밀값은 Vault에만)
create or replace function public.recon_secret_ok(p text)
returns boolean language sql stable security definer set search_path to 'public' as $function$
  select coalesce(p, '') <> '' and exists (select 1 from vault.decrypted_secrets where name = 'recon_secret' and decrypted_secret = p);
$function$;

revoke all on function public.pay_recon_apply(text, jsonb, jsonb, text) from public, anon, authenticated;
revoke all on function public.recon_secret_ok(text) from public, anon, authenticated;
revoke all on function public.pay_ledger_month() from public, anon, authenticated;
grant execute on function public.pay_recon_apply(text, jsonb, jsonb, text) to service_role;
grant execute on function public.recon_secret_ok(text) to service_role;
grant execute on function public.pay_ledger_month() to service_role;

do $$ begin
  if not exists (select 1 from vault.secrets where name = 'recon_secret') then
    perform vault.create_secret(encode(extensions.gen_random_bytes(24), 'hex'), 'recon_secret');
  end if;
end $$;

-- 운영 현황에 불 2개 + 이번 달 정산 예정 추가 (나머지 내용은 그대로 두고 끼워 넣어요)
do $do$
declare d text; a text; b text;
begin
  d := pg_get_functiondef('public.admin_ops_status()'::regprocedure);
  if position('recon_missing' in d) > 0 then return; end if;
  a := E'  return jsonb_build_object(\n    ''at'', now(),';
  if position(a in d) = 0 then raise exception 'admin_ops_status anchor not found'; end if;
  b := $snip$
  select coalesce(sum(missing), 0) into n from (
    select distinct on (env) env, missing from public.pay_recon_runs
    where ok and ran_at > now() - interval '3 days' order by env, ran_at desc) rr;
  if n > 0 then v := v || jsonb_build_object('lv', 'red', 'key', 'recon_missing', 'n', n,
    'items', (select coalesce(jsonb_agg(jsonb_build_object('txn', l.txn_id, 'at', l.billed_at, 'env', l.env, 'why', l.recon, 'user', l.user_id,
               'name', (select p.nickname from public.profiles p where p.id = l.user_id)) order by l.billed_at desc), '[]')
             from public.pay_ledger l where l.recon is not null),
    'text', 'Paddle에는 있는데 우리 서버와 안 맞는 결제 · 환불이 ' || n || '건 있어요 (매일 대조)',
    'todo', '결제 번호로 ''수강권 복구''(missing_grant) 또는 ''수강권 회수''(missing_refund)를 눌러요'); end if;
  if exists (select 1 from public.web_purchases where source = 'paddle')
     and not exists (select 1 from public.pay_recon_runs where ok and ran_at > now() - interval '36 hours') then
    v := v || jsonb_build_object('lv', 'grey', 'key', 'recon_stale',
      'text', '매일 Paddle 대조가 36시간 넘게 안 돌았어요', 'todo', 'Claude에게 알려요 (자동 실행 또는 Paddle 키 확인)');
  end if;
  return jsonb_build_object(
    'at', now(), 'ledger', public.pay_ledger_month(),$snip$;
  d := replace(d, a, b);
  execute d;
end $do$;

-- 매일 자동 실행
create extension if not exists pg_net;
create extension if not exists pg_cron;

create or replace function public.pay_recon_kick()
returns void language plpgsql security definer set search_path to 'public' as $function$
begin
  perform net.http_post(
    url := 'https://ycjnjjcmnxwsgclllzch.supabase.co/functions/v1/paddle-reconcile',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-recon-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'recon_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 60000);
end $function$;
revoke all on function public.pay_recon_kick() from public, anon, authenticated;

do $$ begin
  if not exists (select 1 from cron.job where jobname = 'paddle-recon-daily') then
    perform cron.schedule('paddle-recon-daily', '17 18 * * *', 'select public.pay_recon_kick()');
  end if;
end $$;
