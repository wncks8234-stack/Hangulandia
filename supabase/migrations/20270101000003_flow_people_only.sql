-- 흐름 기록은 진짜 학생 · 방문자만(2027-01-01 13:57 사장님). 관리자와 시험 계정(web_flow_skip)은 남기지 않고, 그 기기가 로그인 전에 남긴 것도 지움
-- 시험 계정 더하기: insert into public.web_flow_skip(uid, note) values ('<계정 번호>', '시험'); (메일은 저장소에 적지 않기)
create table if not exists public.web_flow_skip (uid uuid primary key references auth.users(id) on delete cascade, note text);
alter table public.web_flow_skip enable row level security;
revoke all on public.web_flow_skip from public, anon, authenticated;

create or replace function public.flow_log(p_vid text, p_ev jsonb, p_src text default 'direct', p_lang text default null, p_dev text default null)
returns boolean language plpgsql security definer set search_path to 'public' as $$
declare u uuid := auth.uid(); c text; s text;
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
  where e->>'k' in ('land','sec','cta','login','me','ob','pay','rf') and coalesce(e->>'v','') ~ '^[A-Za-z0-9_-]{0,24}$';
  return true;
end $$;

do $mig$ declare d text; n text; begin
  d := pg_get_functiondef('public.admin_flow(int,text,text)'::regprocedure);
  n := replace(d, 'adm as (select id from profiles where role = ''admin'')', 'adm as (select id from profiles where role = ''admin'' union select uid from web_flow_skip)');
  if n = d then raise exception 'admin_flow not changed'; end if;
  execute n;
end $mig$;
