-- 관리자 오피스: 세 담당(율미 yoolmi · 토순이 tosuni · 고양이 cat)의 점검 보고 (2026-12-23)
-- 학생 개인정보는 넣지 않아요(숫자와 짧은 문장만). 읽기·쓰기는 관리자 함수로만.
create table if not exists public.agent_reports (
  id bigint generated always as identity primary key,
  agent text not null check (agent in ('yoolmi','tosuni','cat','meeting')),
  at timestamptz not null default now(),
  status text not null default 'ok' check (status in ('ok','warn','bad')),
  lines jsonb not null default '[]'::jsonb,   -- 보고 문장 배열 (한국어)
  notes jsonb not null default '[]'::jsonb,   -- 코르크판 메모 [{"t":"오류","n":3}]
  ask jsonb not null default '[]'::jsonb      -- 사장님 결정이 필요한 것
);
alter table public.agent_reports enable row level security;
create index if not exists agent_reports_agent_at on public.agent_reports(agent, at desc);

create or replace function public.admin_agent_reports()
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.at desc) from (
    select * from public.agent_reports order by at desc limit 40) r), '[]'::jsonb);
end $$;

create or replace function public.admin_agent_report_add(p jsonb)
returns bigint language plpgsql security definer set search_path to 'public' as $$
declare v bigint;
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  insert into public.agent_reports(agent,status,lines,notes,ask)
  values (p->>'agent', coalesce(p->>'status','ok'), coalesce(p->'lines','[]'), coalesce(p->'notes','[]'), coalesce(p->'ask','[]'))
  returning id into v;
  return v;
end $$;
revoke all on function public.admin_agent_reports() from public, anon;
revoke all on function public.admin_agent_report_add(jsonb) from public, anon;
grant execute on function public.admin_agent_reports() to authenticated;
grant execute on function public.admin_agent_report_add(jsonb) to authenticated;

-- 보고 기록(아카이브): 담당별 · 날짜 거슬러 읽기
create or replace function public.admin_agent_reports_page(p_agent text default null, p_before timestamptz default null, p_limit int default 30)
returns jsonb language plpgsql stable security definer set search_path to 'public' as $$
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  return coalesce((select jsonb_agg(to_jsonb(r) order by r.at desc) from (
    select * from public.agent_reports
    where (p_agent is null or agent = p_agent) and (p_before is null or at < p_before)
    order by at desc limit least(greatest(coalesce(p_limit,30),1),100)) r), '[]'::jsonb);
end $$;
revoke all on function public.admin_agent_reports_page(text,timestamptz,int) from public, anon;
grant execute on function public.admin_agent_reports_page(text,timestamptz,int) to authenticated;
