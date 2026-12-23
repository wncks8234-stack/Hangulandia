-- 보고 기록: 월별 보관 · 고치기 · 지우기(표시만, 되살리기 가능) (2026-12-23 사장님 요청)
alter table public.agent_reports add column if not exists removed boolean not null default false;
alter table public.agent_reports add column if not exists edited_at timestamptz;

create or replace function public.admin_agent_reports()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.at desc) from (
    select * from public.agent_reports where not removed order by at desc limit 40) r), '[]'::jsonb);
end $$;

create or replace function public.admin_agent_reports_page(p_agent text default null, p_before timestamptz default null, p_limit int default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.at desc) from (
    select * from public.agent_reports
    where not removed and (p_agent is null or agent = p_agent) and (p_before is null or at < p_before)
    order by at desc limit least(greatest(coalesce(p_limit,30),1),100)) r), '[]'::jsonb);
end $$;

create or replace function public.admin_agent_report_months()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('m',m,'n',n) order by m desc) from (
    select to_char(at at time zone 'Asia/Seoul','YYYY-MM') m, count(*) n from public.agent_reports where not removed group by 1) x), '[]'::jsonb);
end $$;

create or replace function public.admin_agent_reports_month(p_month text, p_agent text default null)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p_month !~ '^\d{4}-\d{2}$' then raise exception 'bad month'; end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.at desc) from (
    select * from public.agent_reports
    where not removed and to_char(at at time zone 'Asia/Seoul','YYYY-MM') = p_month and (p_agent is null or agent = p_agent)
    order by at desc limit 500) r), '[]'::jsonb);
end $$;

create or replace function public.admin_agent_report_edit(p_id bigint, p jsonb)
returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  if p ? 'status' and p->>'status' not in ('ok','warn','bad') then raise exception 'bad status'; end if;
  update public.agent_reports set
    status = coalesce(p->>'status', status),
    lines = case when jsonb_typeof(p->'lines')='array' then p->'lines' else lines end,
    ask = case when jsonb_typeof(p->'ask')='array' then p->'ask' else ask end,
    edited_at = now()
  where id = p_id;
  return found;
end $$;

create or replace function public.admin_agent_report_remove(p_id bigint, p_back boolean default false)
returns boolean language plpgsql security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  update public.agent_reports set removed = not coalesce(p_back,false) where id = p_id;
  return found;
end $$;

revoke all on function public.admin_agent_report_months() from public, anon;
revoke all on function public.admin_agent_reports_month(text,text) from public, anon;
revoke all on function public.admin_agent_report_edit(bigint,jsonb) from public, anon;
revoke all on function public.admin_agent_report_remove(bigint,boolean) from public, anon;
grant execute on function public.admin_agent_report_months() to authenticated;
grant execute on function public.admin_agent_reports_month(text,text) to authenticated;
grant execute on function public.admin_agent_report_edit(bigint,jsonb) to authenticated;
grant execute on function public.admin_agent_report_remove(bigint,boolean) to authenticated;
