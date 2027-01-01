-- 흐름 탭 시기별(2027-01-01 14:07 사장님): 하루 14칸 · 한 주(월~일) 12칸 · 한 달 3칸. 한국 시간, 그 시기에 일어난 일을 사람 수로. 읽기만 함, 관리자만
-- 방문 기록은 90일 뒤 지워지므로 한 달 단위는 석 달까지
create or replace function public.admin_flow_time(p_unit text default 'day', p_src text default null, p_cc text default null)
returns jsonb language plpgsql stable security definer set search_path to 'public','auth' as $$
declare u text := case when p_unit in ('week','month') then p_unit else 'day' end; n int; st interval; cur timestamp; t0 timestamptz; r jsonb;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  n := case u when 'day' then 14 when 'week' then 12 else 3 end;
  st := ('1 '||u)::interval; cur := date_trunc(u, now() at time zone 'Asia/Seoul');
  t0 := (cur - (n-1)*st) at time zone 'Asia/Seoul';
  with adm as (select id from profiles where role = 'admin' union select uid from web_flow_skip),
  f0 as materialized (select * from web_flow w where not exists (select 1 from adm where adm.id = w.uid)),
  vs as (select vid, (array_agg(src order by (src='direct'), at))[1] src, (array_agg(cc order by at) filter (where cc is not null))[1] cc from f0 group by vid),
  vk as (select vid from vs where (p_src is null or src = p_src) and (p_cc is null or cc = p_cc)),
  lu as (select distinct on (f0.uid) f0.uid, vs.src, vs.cc from f0 join vs using (vid) where f0.uid is not null order by f0.uid, f0.at),
  us as (select u0.id, u0.created_at from auth.users u0 left join lu on lu.uid = u0.id
         where not exists (select 1 from adm where adm.id = u0.id) and (p_src is null or lu.src = p_src) and (p_cc is null or lu.cc = p_cc)),
  pu as (select w.user_id, w.status, w.created_at, (select min(e.received_at) from pay_events e where e.txn_id = w.ref and e.event_type like 'adjustment%') rat
         from web_purchases w join us on us.id = w.user_id where w.source in ('paddle','hotmart')),
  ev as (select 'land' x, vid who, at from f0 join vk using (vid) where k = 'land' and at >= t0
         union all select 'cta', vid, at from f0 join vk using (vid) where k in ('cta','login') and at >= t0
         union all select 'join', id::text, created_at from us where created_at >= t0
         union all select 'paid', user_id::text, created_at from pu where created_at >= t0
         union all select 'refund', user_id::text, coalesce(rat, created_at) from pu where status = 'refunded' and coalesce(rat, created_at) >= t0),
  c as (select date_trunc(u, at at time zone 'Asia/Seoul') b, x, count(distinct who) n from ev group by 1, 2),
  g as (select cur - i*st b from generate_series(0, n-1) i)
  select jsonb_build_object('unit', u, 'since', (select min(at) from f0), 'rows', jsonb_agg(jsonb_build_object('d', to_char(g.b,'YYYY-MM-DD')) ||
    coalesce((select jsonb_object_agg(c.x, c.n) from c where c.b = g.b), '{}') order by g.b desc)) into r from g;
  return r;
end $$;
revoke all on function public.admin_flow_time(text,text,text) from public, anon;
grant execute on function public.admin_flow_time(text,text,text) to authenticated;
