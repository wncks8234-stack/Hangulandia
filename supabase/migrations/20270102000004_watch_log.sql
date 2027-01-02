-- 2027-01-02 사장님 요청: 강의 영상의 어느 순간에 멈추고 · 건너뛰고 · 나가는지, 앱은 어느 화면에서 그만두는지 쌓아서 날마다 알리기.
-- 흐름 기록(web_flow)과 같은 원칙: 이름 · 글 · IP · 고른 답은 남기지 않음. 로그인한 학생만, 관리자와 시험 계정(web_flow_skip)은 안 남김,
-- 추적 거부(GPC) 기기는 화면이 보내지 않음. 90일 뒤 지우고 합계 숫자(stuck_daily)만 남김. 계정을 지우면 같이 지워짐.
-- ★ 스위치: app_config의 watch_log. false인 동안은 화면이 보내지 않고 서버도 받지 않음.
--    개인정보처리방침을 고쳐 올리고 7일이 지난 뒤에 켜기:  update public.app_config set value = 'true' where key = 'watch_log';
-- 화면 코드: 학생 공간 site/me/src/js/36-watch.js, 앱 src/shell/hl-core.js의 5)
create table if not exists public.watch_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  uid uuid not null references auth.users(id) on delete cascade,
  k text not null check (k in ('pause','skip','out','end','app')),
  v text not null,
  s int,
  e int,
  w int not null default 0
);
comment on table public.watch_log is '영상에서 멈춤(pause) · 건너뜀(skip s초→e초) · 나감(out) · 조각이나 강의 끝에서 나감(end), 앱을 떠난 화면(app, s/e = 몇 번째/전체). w = 이번에 이어서 본(쓴) 초. 90일 뒤 지움';
create index if not exists watch_log_at on public.watch_log (at);
create index if not exists watch_log_uid on public.watch_log (uid, at);
alter table public.watch_log enable row level security;
revoke all on public.watch_log from public, anon, authenticated;

insert into public.app_config (key, value) values ('watch_log', 'false') on conflict (key) do nothing;

-- 답: true 받음 · false 세지 않는 사람(화면이 그 기기를 앞으로도 세지 않음) · null 지금은 안 받음(꺼짐 · 로그인 전 · 이상한 값 · 너무 많음)
create or replace function public.watch_log_add(p_ev jsonb) returns boolean
language plpgsql security definer set search_path to 'public' as $function$
declare u uuid := auth.uid();
begin
  if u is null then return null; end if;
  if public.is_admin() or exists (select 1 from web_flow_skip x where x.uid = u) then return false; end if;
  if not exists (select 1 from app_config c where c.key = 'watch_log' and c.value = 'true'::jsonb) then return null; end if;
  if jsonb_typeof(p_ev) is distinct from 'array' or jsonb_array_length(p_ev) not between 1 and 20 then return null; end if;
  if (select count(*) from watch_log where uid = u and at > now() - interval '1 day') > 500 then return null; end if;
  if (select count(*) from watch_log where at > now() - interval '1 hour') > 20000 then return null; end if;
  insert into watch_log (uid, k, v, s, e, w)
  select u, x.k, x.v, x.s::int, x.e::int, coalesce(x.w, '0')::int
  from (select j->>'k' k, j->>'v' v, j->>'s' s, j->>'e' e, j->>'w' w from jsonb_array_elements(p_ev) j where jsonb_typeof(j) = 'object') x
  where coalesce(x.s, '0') ~ '^\d{1,5}$' and coalesce(x.e, '0') ~ '^\d{1,5}$' and coalesce(x.w, '0') ~ '^\d{1,6}$'
    and ((x.k = 'app' and x.v ~ '^[a-z][A-Za-z0-9-]{0,31}$')
      or (x.k in ('pause','skip','out','end') and x.s is not null and (x.k <> 'skip' or x.e is not null) and exists (select 1 from web_lessons l where l.id = x.v)));
  return true;
end $function$;
revoke all on function public.watch_log_add(jsonb) from public, anon;
grant execute on function public.watch_log_add(jsonb) to authenticated;

-- 하루 합계(한국 시간). 영상 자리는 10초 단위: 'LH-1#2 07:30' = 1강 둘째 조각, 강의 전체 시각 7분 30초부터 10초 사이
-- vpause 3초 넘게 멈춤 · vskip 여기서부터 앞으로 건너뜀 · vout 여기서 나가서 10분 안에 안 돌아옴(조각이나 강의 끝에서 나간 것은 빼요)
-- app 앱을 떠나서 10분 안에 안 돌아온 화면 · appat 그 화면의 몇 번째/전체에서
create or replace function public.watch_daily(p_d date) returns table (area text, item text, n int, users int)
language sql stable security definer set search_path to 'public' as $function$
  with t as (select p_d::timestamp at time zone 'Asia/Seoul' t0, (p_d + 1)::timestamp at time zone 'Asia/Seoul' t1),
  adm as (select id from profiles where role = 'admin' union select uid from web_flow_skip),
  a as (select l.*, l.at < t.t1 today from watch_log l, t where l.at >= t.t0 and l.at < t.t1 + interval '2 hours' and l.uid not in (select id from adm)),
  q as (select o.* from a o where o.today and o.k in ('out','app') and not exists (
          select 1 from a x where x.uid = o.uid and (x.at, x.id) > (o.at, o.id) and x.at - make_interval(secs => x.w) < o.at + interval '10 minutes'
            and case when o.k = 'app' then x.k = 'app' else x.k in ('out','end') and x.v = o.v end)),
  z as (select case b.k when 'out' then 'vout' when 'skip' then 'vskip' else 'vpause' end area,
          b.v || '#' || coalesce((select max(p.no) from web_lesson_parts p where p.lesson_id = b.v and p.start_s <= b.s), 1)
            || ' ' || lpad((b.s / 60)::text, 2, '0') || ':' || lpad((b.s % 60 / 10 * 10)::text, 2, '0') item, b.uid
        from (select k, v, s, uid from a where today and k in ('pause','skip') union all select k, v, s, uid from q where k = 'out') b
        union all select 'app', v, uid from q where k = 'app'
        union all select 'appat', v || ' ' || s || coalesce('/' || e, ''), uid from q where k = 'app' and s is not null)
  select area, item, count(*)::int, count(distinct uid)::int from z group by 1, 2
$function$;
revoke all on function public.watch_daily(date) from public, anon, authenticated;

-- 날마다 쌓는 합계(20270102000003)에 잇기. 앞의 다섯 area는 그대로
do $mig$ declare d text; n text; begin
  d := pg_get_functiondef('public.stuck_snapshot(date)'::regprocedure);
  if d like '%watch_daily%' then return; end if;
  n := replace(d, E'and at < t1 - interval ''3 days'' group by s;', E'and at < t1 - interval ''3 days'' group by s\n  union all select p_d, x.area, x.item, x.n, x.users from watch_daily(p_d) x;');
  if n = d then raise exception 'stuck_snapshot not changed'; end if;
  execute n;
end $mig$;

select cron.schedule('watch-purge', '55 19 * * *', $c$delete from public.watch_log where at < now() - interval '90 days'$c$);
