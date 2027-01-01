-- 흐름 기록(2027-01-01 13:40 사장님): 랜딩 → 가입 → 첫 강의 → 결제 → 환불, 어디서 멈추는지.
-- 로그인 전에는 기기마다 만든 임의 번호(vid)만. IP · 이름 · 메일은 남기지 않음. 90일 뒤 지움. 관리자는 기록하지 않음
create table if not exists public.web_flow (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  vid text not null,
  uid uuid references auth.users(id) on delete cascade,
  k text not null,
  v text not null default '',
  src text not null default 'direct',
  cc text,
  lang text,
  dev text
);
create index if not exists web_flow_at on public.web_flow (at);
create index if not exists web_flow_vid on public.web_flow (vid, at);
create index if not exists web_flow_uid on public.web_flow (uid, at) where uid is not null;
alter table public.web_flow enable row level security;
revoke all on public.web_flow from public, anon, authenticated;

create or replace function public.flow_log(p_vid text, p_ev jsonb, p_src text default 'direct', p_lang text default null, p_dev text default null)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); c text; s text;
begin
  if coalesce(p_vid,'') !~ '^[a-z0-9]{12,24}$' or jsonb_typeof(p_ev) is distinct from 'array' or jsonb_array_length(p_ev) not between 1 and 20 then return false; end if;
  if u is not null and public.is_admin() then return false; end if;
  if (select count(*) from web_flow where vid = p_vid and at > now() - interval '1 day') > 400 then return false; end if;
  if (select count(*) from web_flow where at > now() - interval '1 hour') > 20000 then return false; end if;
  begin c := upper(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-ipcountry'); exception when others then c := null; end;
  if c !~ '^[A-Z]{2}$' or c in ('XX','T1') then c := null; end if;
  s := case when p_src in ('ig','fb','yt','tt','google','naver','wa','other') then p_src else 'direct' end;
  insert into web_flow (vid, uid, k, v, src, cc, lang, dev)
  select p_vid, u, e->>'k', coalesce(e->>'v',''), s, c, case when p_lang in ('ko','es') then p_lang end, case when p_dev in ('m','d') then p_dev end
  from jsonb_array_elements(p_ev) e
  where e->>'k' in ('land','sec','cta','login','me','ob','pay','rf') and coalesce(e->>'v','') ~ '^[A-Za-z0-9_-]{0,24}$';
  return true;
end $$;
revoke all on function public.flow_log(text,jsonb,text,text,text) from public;
grant execute on function public.flow_log(text,jsonb,text,text,text) to anon, authenticated;

create or replace function public.admin_flow(p_days int default 30, p_src text default null, p_cc text default null)
returns jsonb language plpgsql stable security definer set search_path to 'public','auth' as $$
declare t0 timestamptz; r jsonb;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  t0 := now() - make_interval(days => least(greatest(coalesce(p_days,30),1),90));
  with adm as (select id from profiles where role = 'admin'),
  f0 as materialized (select * from web_flow w where at >= t0 and not exists (select 1 from adm where adm.id = w.uid)),
  vs as (select vid, (array_agg(src order by (src='direct'), at))[1] src, (array_agg(cc order by at) filter (where cc is not null))[1] cc from f0 group by vid),
  vk as (select * from vs where (p_src is null or src = p_src) and (p_cc is null or cc = p_cc)),
  f as materialized (select f0.* from f0 join vk using (vid)),
  lv as (select vid, bool_or(k in ('cta','login')) cta, bool_or(k = 'login') login,
           max(case when k='sec' then array_position(array['intro','open','learn','why','price','free','faq'], v) end) deep
         from f where vid in (select vid from f where k = 'land') group by vid),
  us as (select u.id, u.created_at, (select x.src from vs x join f0 y using (vid) where y.uid = u.id order by y.at limit 1) src,
           (select x.cc from vs x join f0 y using (vid) where y.uid = u.id order by y.at limit 1) cc
         from auth.users u where u.created_at >= t0 and not exists (select 1 from adm where adm.id = u.id)),
  uk as (select * from us where (p_src is null or src = p_src) and (p_cc is null or cc = p_cc)),
  ub as materialized (select uk.id,
           exists (select 1 from web_progress g where g.user_id = uk.id and (g.seconds > 0 or coalesce(g.watched_s,0) > 0)) play,
           exists (select 1 from web_part_seen g where g.user_id = uk.id) part,
           exists (select 1 from web_flow g where g.uid = uk.id and g.k='me' and g.v='pick') pick,
           exists (select 1 from pay_tickets g where g.user_id = uk.id) or exists (select 1 from web_flow g where g.uid = uk.id and g.k='pay' and g.v like 'open%') op,
           exists (select 1 from web_purchases g where g.user_id = uk.id and g.source in ('paddle','hotmart')) paid,
           exists (select 1 from web_purchases g where g.user_id = uk.id and g.source in ('paddle','hotmart') and g.status = 'refunded') rf,
           (select g.k||':'||g.v from web_flow g where g.uid = uk.id and g.k in ('me','ob','pay') order by g.at desc, g.id desc limit 1) lst
         from uk),
  rb as (select w.*, (select min(e.received_at) from pay_events e where e.txn_id = w.ref and e.event_type like 'adjustment%') rat
         from web_purchases w where w.source in ('paddle','hotmart') and w.status = 'refunded' and w.created_at >= now() - interval '90 days' and not exists (select 1 from adm where adm.id = w.user_id))
  select jsonb_build_object(
    'since', (select min(at) from web_flow),
    'steps', jsonb_build_object(
      'land', (select count(*) from lv), 'price', (select count(*) from lv where deep >= 5), 'cta', (select count(*) from lv where cta), 'login', (select count(distinct vid) from f where k='login' and v='go'),
      'join', (select count(*) from ub), 'play', (select count(*) from ub where play), 'part', (select count(*) from ub where part),
      'pick', (select count(*) from ub where pick or op or paid), 'open', (select count(*) from ub where op or paid), 'paid', (select count(*) from ub where paid), 'refund', (select count(*) from ub where rf)),
    'deep', (select coalesce(jsonb_object_agg(coalesce(d,0), n), '{}') from (select deep d, count(*) n from lv where not cta group by 1) q),
    'inapp', (select count(distinct vid) from f where k='login' and v='inapp'),
    'noplay', (select coalesce(jsonb_object_agg(coalesce(lst,'-'), n), '{}') from (select lst, count(*) n from ub where not play and not paid group by 1) q),
    'nopay', (select coalesce(jsonb_object_agg(coalesce(lst,'-'), n), '{}') from (select lst, count(*) n from ub where play and not paid group by 1) q),
    'pay', (select coalesce(jsonb_object_agg(x, n), '{}') from (select split_part(v,'-',1) x, count(distinct vid) n from f where k='pay' group by 1) q),
    'src', (select coalesce(jsonb_object_agg(src, n), '{}') from (select src, count(*) n from vs where exists (select 1 from f0 z where z.vid = vs.vid and z.k='land') group by 1) q),
    'cc', (select coalesce(jsonb_object_agg(cc, n), '{}') from (select cc, count(*) n from vs where cc is not null and exists (select 1 from f0 z where z.vid = vs.vid and z.k='land') group by 1 order by 2 desc limit 12) q),
    'refunds', (select coalesce(jsonb_agg(jsonb_build_object('level', level, 'at', coalesce(rat, created_at), 'hours', round(extract(epoch from coalesce(rat, created_at) - created_at)/3600), 'cc', country,
        'parts', (select count(*) from web_part_seen s where s.user_id = rb.user_id and s.seen_at between rb.created_at and coalesce(rb.rat, now())),
        'secs', (select coalesce(sum(d.seconds),0) from web_study_days d where d.user_id = rb.user_id and d.day >= (rb.created_at at time zone 'Asia/Seoul')::date),
        'last', (select g.k||':'||g.v from web_flow g where g.uid = rb.user_id and g.k = 'me' and g.v <> 'billing' and g.at < coalesce(rb.rat, now()) order by g.at desc, g.id desc limit 1),
        'why', (select g.v from web_flow g where g.uid = rb.user_id and g.k = 'rf' and g.v <> 'open' order by g.at desc, g.id desc limit 1)) order by coalesce(rat, created_at) desc), '[]') from rb),
    'rfopen', (select count(distinct uid) from f0 where k = 'rf' and v = 'open'),
    'rfwhy', (select coalesce(jsonb_object_agg(v, n), '{}') from (select v, count(distinct uid) n from f0 where k='rf' and v <> 'open' group by 1) q)
  ) into r;
  return r;
end $$;
revoke all on function public.admin_flow(int,text,text) from public, anon;
grant execute on function public.admin_flow(int,text,text) to authenticated;

select cron.schedule('web-flow-purge', '50 19 * * *', $$delete from public.web_flow where at < now() - interval '90 days'$$);
