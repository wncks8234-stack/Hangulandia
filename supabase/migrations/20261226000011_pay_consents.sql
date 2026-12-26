-- 적용됨: 2026-12-26 17:00 진짜 서버(사장님 허락). 시험: tools/qa/pay-consents-test.sql
-- 사장님 2026-12-26 16:53 "응": 결제할 때 약관 동의 기록(언제 · 어떤 약관 · 어떤 레벨과 기간). 다툼이 생겼을 때 증거.
-- 더하기만: 새 표 pay_consents, 새 함수 pay_ticket_v2 · admin_pay_consents. 옛 pay_ticket은 그대로.
-- 결제까지 가지 않은 동의는 하루 뒤 지움. 계정을 지우면 같이 지워짐.
create table if not exists public.pay_consents (
  ticket text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  level text not null check (level in ('LH','SS','GE','ALL')),
  days integer,
  gift boolean not null default false,
  terms_ver text not null,
  lang text not null check (lang in ('ko','es')),
  agreed_at timestamptz not null default now()
);
alter table public.pay_consents enable row level security;
revoke all on table public.pay_consents from public, anon, authenticated;
create index if not exists pay_consents_user on public.pay_consents (user_id, agreed_at);

create or replace function public.pay_ticket_v2(p_level text, p_gift_to text, p_terms text, p_lang text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $function$
declare uid uuid := auth.uid(); r jsonb;
begin
  if uid is null then raise exception 'login' using errcode = '28000'; end if;
  if coalesce(p_terms, '') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[a-z0-9-]{0,12}$' then return jsonb_build_object('ok', false, 'why', 'terms'); end if;
  if coalesce(p_lang, '') not in ('ko','es') then return jsonb_build_object('ok', false, 'why', 'lang'); end if;
  r := public.pay_ticket(p_level, p_gift_to);
  if not coalesce((r ->> 'ok')::boolean, false) then return r; end if;
  delete from public.pay_consents c where c.user_id = uid and c.agreed_at < now() - interval '1 day'
    and not exists (select 1 from public.pay_tickets t where t.token = c.ticket and t.used_txn is not null);
  insert into public.pay_consents (ticket, user_id, level, days, gift, terms_ver, lang)
  values (r ->> 'ticket', uid, p_level, public.level_days(p_level), nullif(trim(coalesce(p_gift_to, '')), '') is not null, p_terms, p_lang);
  return r;
end $function$;
revoke all on function public.pay_ticket_v2(text,text,text,text) from public, anon;
grant execute on function public.pay_ticket_v2(text,text,text,text) to authenticated, service_role;

-- 관리자: 결제까지 간 동의 기록
create or replace function public.admin_pay_consents(p_limit integer default 50)
 returns jsonb language plpgsql stable security definer set search_path to 'public', 'auth' as $function$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(x order by x ->> 'at' desc) from (
    select jsonb_build_object('at', c.agreed_at, 'level', c.level, 'days', c.days, 'gift', c.gift, 'terms', c.terms_ver, 'lang', c.lang,
      'txn', t.used_txn, 'email', u.email) x
    from public.pay_consents c join public.pay_tickets t on t.token = c.ticket and t.used_txn is not null
      join auth.users u on u.id = c.user_id
    order by c.agreed_at desc limit least(greatest(coalesce(p_limit, 50), 1), 200)) q), '[]'::jsonb);
end $function$;
revoke all on function public.admin_pay_consents(integer) from public, anon;
grant execute on function public.admin_pay_consents(integer) to authenticated, service_role;
