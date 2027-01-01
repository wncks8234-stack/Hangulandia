-- 흐름 기록 줄이기(2027-01-01 14:23 사장님 "1번으로 변경"): 로그인 전 방문은 35일만(한 달 31일을 사람 수로 정확히 세려고 30일보다 조금 길게), 가입한 학생 기록은 90일.
-- 그 뒤에는 하루 · 한 주 · 한 달마다 온 곳 · 나라별 합계 숫자만 남김(번호 · 계정 없음). 합계는 지우지 않음
create table if not exists public.web_flow_sum (
  unit text not null check (unit in ('day','week','month')), d date not null, src text not null default '', cc text not null default '',
  land int not null default 0, cta int not null default 0, joined int not null default 0, paid int not null default 0, refund int not null default 0,
  primary key (unit, d, src, cc));
alter table public.web_flow_sum enable row level security;
revoke all on public.web_flow_sum from public, anon, authenticated;
create table if not exists public.web_flow_done (unit text not null, d date not null, primary key (unit, d));
alter table public.web_flow_done enable row level security;
revoke all on public.web_flow_done from public, anon, authenticated;

-- 지금 남아 있는 기록에서 시기마다 세기(한국 시간). 안에서만 씀
create or replace function public.web_flow_live(p_unit text, p_t0 timestamptz)
returns table (d date, src text, cc text, land int, cta int, joined int, paid int, refund int) language sql stable security definer set search_path to 'public','auth' as $$
  with adm as (select id from profiles where role = 'admin' union select uid from web_flow_skip),
  f0 as materialized (select * from web_flow w where not exists (select 1 from adm where adm.id = w.uid)),
  vs as (select vid, (array_agg(src order by (src='direct'), at))[1] src, (array_agg(cc order by at) filter (where cc is not null))[1] cc from f0 group by vid),
  lu as (select distinct on (f0.uid) f0.uid, vs.src, vs.cc from f0 join vs using (vid) where f0.uid is not null order by f0.uid, f0.at),
  us as (select u0.id, u0.created_at, lu.src, lu.cc from auth.users u0 left join lu on lu.uid = u0.id where not exists (select 1 from adm where adm.id = u0.id)),
  pu as (select w.user_id, w.status, w.created_at, us.src, us.cc, (select min(e.received_at) from pay_events e where e.txn_id = w.ref and e.event_type like 'adjustment%') rat
         from web_purchases w join us on us.id = w.user_id where w.source in ('paddle','hotmart')),
  ev as (select 'land' x, f0.vid who, f0.at, vs.src, vs.cc from f0 join vs using (vid) where k = 'land' and f0.at >= p_t0
         union all select 'cta', f0.vid, f0.at, vs.src, vs.cc from f0 join vs using (vid) where k in ('cta','login') and f0.at >= p_t0
         union all select 'join', id::text, created_at, src, cc from us where created_at >= p_t0
         union all select 'paid', user_id::text, created_at, src, cc from pu where created_at >= p_t0
         union all select 'refund', user_id::text, coalesce(rat, created_at), src, cc from pu where status = 'refunded' and coalesce(rat, created_at) >= p_t0)
  select date_trunc(p_unit, at at time zone 'Asia/Seoul')::date, coalesce(src,''), coalesce(cc,''),
    (count(distinct who) filter (where x='land'))::int, (count(distinct who) filter (where x='cta'))::int, (count(distinct who) filter (where x='join'))::int,
    (count(distinct who) filter (where x='paid'))::int, (count(distinct who) filter (where x='refund'))::int
  from ev group by 1, 2, 3
$$;
revoke all on function public.web_flow_live(text,timestamptz) from public, anon, authenticated;

-- 날마다: 끝난 시기의 합계를 남긴 다음에만 오래된 기록을 지움(한 묶음이라 합계가 실패하면 지우지 않음)
create or replace function public.web_flow_roll() returns void language plpgsql security definer set search_path to 'public' as $$
declare u text; cur timestamp; t0 timestamp; m0 timestamptz;
begin
  foreach u in array array['day','week','month'] loop
    cur := date_trunc(u, now() at time zone 'Asia/Seoul');
    t0 := case u when 'month' then cur - interval '1 month' else date_trunc(u, (now() - interval '34 days') at time zone 'Asia/Seoul') + ('1 '||u)::interval end;
    insert into web_flow_sum select u, l.* from web_flow_live(u, t0 at time zone 'Asia/Seoul') l
      where l.d < cur::date and not exists (select 1 from web_flow_done z where z.unit = u and z.d = l.d);
    insert into web_flow_done select u, g::date from generate_series(t0, cur - ('1 '||u)::interval, ('1 '||u)::interval) g on conflict do nothing;
  end loop;
  m0 := date_trunc('month', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  delete from web_flow where uid is null and at < least(now() - interval '35 days', m0);
  delete from web_flow where at < now() - interval '90 days';
end $$;
revoke all on function public.web_flow_roll() from public, anon, authenticated;
select cron.schedule('web-flow-purge', '50 19 * * *', 'select public.web_flow_roll()');

create or replace function public.admin_flow_time(p_unit text default 'day', p_src text default null, p_cc text default null)
returns jsonb language plpgsql stable security definer set search_path to 'public','auth' as $$
declare u text := case when p_unit in ('week','month') then p_unit else 'day' end; n int; st interval; cur timestamp; t0 timestamp; s0 timestamptz; r jsonb;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  st := ('1 '||u)::interval; cur := date_trunc(u, now() at time zone 'Asia/Seoul');
  s0 := least((select min(at) from web_flow where k = 'land'), (select min(d)::timestamp at time zone 'Asia/Seoul' from web_flow_sum where unit = 'day' and land > 0));
  n := case u when 'day' then 14 when 'week' then 12 else least(12, greatest(3, 1 + coalesce((extract(year from cur)*12 + extract(month from cur) - extract(year from s0 at time zone 'Asia/Seoul')*12 - extract(month from s0 at time zone 'Asia/Seoul'))::int, 0))) end;
  t0 := cur - (n-1)*st;
  with a as (select s.d, s.src, s.cc, s.land, s.cta, s.joined, s.paid, s.refund from web_flow_sum s where s.unit = u and s.d >= t0::date
             union all select l.* from web_flow_live(u, t0 at time zone 'Asia/Seoul') l where not exists (select 1 from web_flow_done z where z.unit = u and z.d = l.d)),
  c as (select d, sum(land) land, sum(cta) cta, sum(joined) joined, sum(paid) paid, sum(refund) refund from a where (p_src is null or src = p_src) and (p_cc is null or cc = p_cc) group by d),
  g as (select (cur - i*st)::date b from generate_series(0, n-1) i)
  select jsonb_build_object('unit', u, 'since', s0, 'rows', jsonb_agg(jsonb_build_object('d', g.b, 'land', coalesce(c.land,0), 'cta', coalesce(c.cta,0), 'join', coalesce(c.joined,0), 'paid', coalesce(c.paid,0), 'refund', coalesce(c.refund,0)) order by g.b desc))
    into r from g left join c on c.d = g.b;
  return r;
end $$;

-- 지나간 칸을 하나씩 적지 않고, 하루에 한 줄로 가장 멀리 본 칸만(1/1 14:24 사장님 "2번도")
create or replace function public.flow_log(p_vid text, p_ev jsonb, p_src text default 'direct', p_lang text default null, p_dev text default null)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); c text; s text; M text[] := array['intro','open','learn','why','price','free','faq']; dp int; o record;
begin
  if coalesce(p_vid,'') !~ '^[a-z0-9]{12,24}$' or jsonb_typeof(p_ev) is distinct from 'array' or jsonb_array_length(p_ev) not between 1 and 20 then return null; end if;
  -- false = 세지 않는 사람. 화면이 이 답을 받으면 그 기기를 앞으로도 세지 않음
  if u is not null and (public.is_admin() or exists (select 1 from web_flow_skip k where k.uid = u)) then delete from web_flow where vid = p_vid and uid is null; return false; end if;
  if (select count(*) from web_flow where vid = p_vid and at > now() - interval '1 day') > 400 then return null; end if;
  if (select count(*) from web_flow where at > now() - interval '1 hour') > 20000 then return null; end if;
  begin c := upper(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-ipcountry'); exception when others then c := null; end;
  if c !~ '^[A-Z]{2}$' or c in ('XX','T1') then c := null; end if;
  s := case when p_src in ('ig','fb','yt','tt','google','naver','wa','other') then p_src else 'direct' end;
  insert into web_flow (vid, uid, k, v, src, cc, lang, dev)
  select p_vid, u, e->>'k', coalesce(e->>'v',''), s, c, case when p_lang in ('ko','es') then p_lang end, case when p_dev in ('m','d') then p_dev end
  from jsonb_array_elements(p_ev) e
  where e->>'k' in ('land','cta','login','me','ob','pay','rf') and coalesce(e->>'v','') ~ '^[A-Za-z0-9_-]{0,24}$';
  select max(array_position(M, e->>'v')) into dp from jsonb_array_elements(p_ev) e where e->>'k' = 'sec';
  if dp is not null then
    select id, array_position(M, v) p into o from web_flow where vid = p_vid and k = 'sec' and at > now() - interval '1 day' order by at desc, id desc limit 1;
    if o.id is null then
      insert into web_flow (vid, uid, k, v, src, cc, lang, dev) values (p_vid, u, 'sec', M[dp], s, c, case when p_lang in ('ko','es') then p_lang end, case when p_dev in ('m','d') then p_dev end);
    elsif dp > coalesce(o.p, 0) then update web_flow set v = M[dp] where id = o.id; end if;
  end if;
  return true;
end $$;
