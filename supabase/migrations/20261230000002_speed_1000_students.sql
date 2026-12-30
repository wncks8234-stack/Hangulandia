-- 실제 서버: 2026-12-30 11:49 사장님 허락. 확인 창에 답이 없어 아직 안 들어감
-- 2026-12-30 11:33 사장님: 학생 1,000명이 1년 쓴 상황을 서버 사본에서 돌려 보고 느려지는 곳을 고침. 결과 값은 전과 같음(옛 함수와 견줘 봄).
-- 시험: tools/qa/sim1000/ . 학생 기록은 바꾸지 않음

-- 1) 지금 이용 중인 학생을 한 번에(전에는 학생마다 따로 물어서 1,000명이면 1,000번)
create or replace function public.cafe_students() returns setof uuid
 language sql stable security definer set search_path to 'public' as $$
  select distinct e.user_id from public.enrollments e
   where e.status = 'active' and (e.ends_on is null or e.ends_on >= public.kst_today())
     and (not exists (select 1 from public.profiles p where p.id = e.user_id and p.role = 'admin')
          or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
$$;
revoke all on function public.cafe_students() from public, anon, authenticated;

-- 2) 받은 하트 수를 따로 세어 둠(전에는 볼 때마다 하트를 처음부터 다 셈)
create table if not exists public.cafe_heart_count (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  n integer not null default 0
);
alter table public.cafe_heart_count enable row level security;
revoke all on public.cafe_heart_count from anon, authenticated;
create or replace function public.cafe_heart_tally() returns trigger
 language plpgsql security definer set search_path to 'public' as $$
begin
  if tg_op = 'INSERT' then
    insert into public.cafe_heart_count as c (user_id, n) values (new.to_id, 1) on conflict (user_id) do update set n = c.n + 1;
  else
    update public.cafe_heart_count set n = greatest(0, n - 1) where user_id = old.to_id;
  end if;
  return null;
end $$;
revoke all on function public.cafe_heart_tally() from public, anon, authenticated;
lock table public.cafe_hearts in share row exclusive mode;
drop trigger if exists cafe_heart_tally on public.cafe_hearts;
create trigger cafe_heart_tally after insert or delete on public.cafe_hearts for each row execute function public.cafe_heart_tally();
insert into public.cafe_heart_count (user_id, n) select to_id, count(*) from public.cafe_hearts group by 1 on conflict (user_id) do update set n = excluded.n;

-- 3) 카페 거리 · 이번 주 순위 · 단어 비 순위
CREATE OR REPLACE FUNCTION public.cafe_school_street(p_q text, p_sort text, p_offset integer, p_limit integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid();
        q text := left(coalesce(p_q, ''), 20); qe text; lim int := greatest(1, least(coalesce(p_limit, 10), 20)); off int := greatest(0, coalesce(p_offset, 0));
        tot int; res jsonb; picks jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  qe := replace(replace(replace(q, '\', '\\'), '%', '\%'), '_', '\_');
  with st as materialized (select x from public.cafe_students() x), base as (
    select p.id, (p.id = uid) me, c.cafe_name,
           least(2, greatest(0, coalesce((c.look->>'exp')::int, 0))) lv,
           greatest(0, coalesce((c.look->>'days')::int, 0)) days,
           coalesce((c.look->'shop'->>'open')::boolean, false) is_open,
           left(coalesce(c.look->'eq'->>'room', 'wood'), 16) room,
           left(coalesce(c.look->'eq'->>'cloth', ''), 16) cloth,
           coalesce(h.n, 0)::bigint hearts, p.created_at
      from public.profiles p
      left join public.cafe_profiles c on c.user_id = p.id
      left join public.cafe_heart_count h on h.user_id = p.id
     where (p.id = uid or p.id in (select x from st))
       and (q = '' or p.id = uid or public.cafe_lb(c.cafe_name) ilike '%' || qe || '%')
  ), ord as (
    select *, row_number() over (order by me desc,
        case when p_sort = 'days' then days else 0 end desc,
        case when p_sort = 'open' then (case when is_open then 1 else 0 end) else 0 end desc,
        case when p_sort = 'new' then created_at end desc nulls last,
        hearts desc, days desc, id) rn
      from base
  ), pg as (select ord.*, public.cafe_lb(cafe_name) nm from ord where rn > off and rn <= off + lim)
  select (select count(*) from base),
         coalesce(jsonb_agg(jsonb_build_object('id', id, 'me', me, 'nick', nm, 'name', nm, 'lv', lv, 'days', days,
           'open', is_open, 'room', room, 'cloth', cloth, 'hearts', hearts,
           'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = pg.id and h.day = public.kst_today())) order by rn), '[]'::jsonb)
    into tot, res from pg;
  if off = 0 and q = '' then
    select coalesce(jsonb_agg(jsonb_build_object('id', t.id, 'nick', public.cafe_lb(t.cafe_name), 'name', public.cafe_lb(t.cafe_name),
               'lv', least(2, greatest(0, coalesce((t.look->>'exp')::int, 0))),
               'days', greatest(0, coalesce((t.look->>'days')::int, 0)),
               'open', coalesce((t.look->'shop'->>'open')::boolean, false),
               'room', left(coalesce(t.look->'eq'->>'room', 'wood'), 16),
               'cloth', left(coalesce(t.look->'eq'->>'cloth', ''), 16),
               'hearts', coalesce((select h.n from public.cafe_heart_count h where h.user_id = t.id), 0),
               'gave', exists(select 1 from public.cafe_hearts h where h.from_id = uid and h.to_id = t.id and h.day = public.kst_today())) order by t.o), '[]'::jsonb) into picks from (
      select z.*, row_number() over () o from (
        select p.id, c.cafe_name, c.look
          from public.profiles p left join public.cafe_profiles c on c.user_id = p.id
         where p.id <> uid and p.id in (select public.cafe_students())
         order by coalesce((c.look->'shop'->>'open')::boolean, false) desc, md5(p.id::text || public.kst_today()::text)
         limit 3) z) t;
  end if;
  return jsonb_build_object('state', 'ok', 'total', tot, 'cafes', res, 'picks', coalesce(picks, '[]'::jsonb));
end $function$;
CREATE OR REPLACE FUNCTION public.cafe_school_week()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); wk date := public.cafe_week_start();
        total int; members int; ranked jsonb; me jsonb; above jsonb; myn int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  select count(*) into members from public.profiles p where p.id = uid or p.id in (select public.cafe_students());
  select coalesce(sum(w.correct), 0) into total from public.cafe_weekly w where w.week = wk and (w.user_id = uid or w.user_id in (select public.cafe_students()));
  select coalesce(correct, 0) into myn from public.cafe_weekly where user_id = uid and week = wk;
  myn := coalesce(myn, 0);
  if members <= 3 then
    return jsonb_build_object('state', 'ok', 'total', total, 'members', members, 'mine', myn, 'rank', null);
  end if;
  with r as (
    select p.id user_id, c.cafe_name, coalesce(w.correct, 0) n,
           rank() over (order by coalesce(w.correct, 0) desc) rk
      from public.profiles p
      left join public.cafe_profiles c on c.user_id = p.id
      left join public.cafe_weekly w on w.user_id = p.id and w.week = wk
     where (p.id = uid or p.id in (select public.cafe_students())) and (coalesce(c.hide_rank, false) = false or p.id = uid)
  ), cnt as (select count(*) c from r),
  tp as (select n, rk, user_id, public.cafe_lb(cafe_name) nick from (select * from r where rk <= 50 order by rk, (user_id = uid) desc, user_id limit 60) z)
  select (select jsonb_agg(jsonb_build_object('nick', nick, 'n', n, 'rank', rk, 'me', user_id = uid) order by rk, nick) from tp),
         (select jsonb_build_object('rank', rk, 'n', n, 'of', (select c from cnt),
                   'pct', greatest(1, ceil(rk * 100.0 / greatest(1, (select c from cnt))))::int) from r where user_id = uid),
         (select jsonb_build_object('nick', public.cafe_lb(cafe_name), 'n', n, 'rank', rk) from r where n > myn order by n asc limit 1)
    into ranked, me, above;
  return jsonb_build_object('state', 'ok', 'total', total, 'members', members, 'mine', myn,
    'top', coalesce(ranked, '[]'::jsonb), 'me', me, 'above', above);
end $function$;
CREATE OR REPLACE FUNCTION public.rain_board()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare uid uuid := auth.uid(); wk date := public.rain_week(); top jsonb; me jsonb; cnt int; mb int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.cafe_can_use() then return jsonb_build_object('state', 'noclass'); end if;
  select best into mb from public.rain_me where user_id = uid;
  with r as (
    select s.user_id, c.cafe_name, s.best n, s.lv, s.updated_at at,
           rank() over (order by s.best desc) rk
      from public.rain_scores s
      join public.profiles p on p.id = s.user_id
      left join public.cafe_profiles c on c.user_id = s.user_id
     where s.week = wk and s.best > 0
       and (s.user_id = uid or (s.user_id in (select public.cafe_students()) and coalesce(c.hide_rank, false) = false))
  )
  select (select count(*) from r)::int,
         (select jsonb_agg(jsonb_build_object('nick', public.cafe_lb(cafe_name), 'n', n, 'lv', lv, 'rank', rk, 'me', user_id = uid) order by rk, at) from (select * from r where rk <= 60 order by rk, at limit 80) z),
         (select jsonb_build_object('rank', rk, 'n', n, 'lv', lv) from r where user_id = uid)
    into cnt, top, me;
  return jsonb_build_object('state', 'ok', 'players', coalesce(cnt, 0),
    'top', coalesce(top, '[]'::jsonb), 'me', me, 'best', coalesce(mb, 0),
    'reset', ((wk + 7)::timestamp + interval '6 hours') at time zone 'UTC');
end $function$;

-- 4) 폰 두 대의 기록 합치기: 낱말이 많으면 느리던 것(하나씩 고쳐 쓰기 → 한 번에)
create or replace function public.hl_merge_json(a jsonb, b jsonb)
 returns jsonb language plpgsql immutable set search_path to 'public' as $function$
declare r jsonb;
begin
  if a is null then return b; end if;
  if b is null or a = b then return a; end if;
  if jsonb_typeof(a) = 'number' and jsonb_typeof(b) = 'number' then
    return case when (a #>> '{}')::numeric >= (b #>> '{}')::numeric then a else b end;
  end if;
  if jsonb_typeof(a) = 'array' and jsonb_typeof(b) = 'array' then
    select a || coalesce(jsonb_agg(x order by o), '[]'::jsonb) into r
      from jsonb_array_elements(b) with ordinality t(x, o)
      where case when x in (select jsonb_array_elements(a)) then false else not (a @> jsonb_build_array(x)) end;
    return r;
  end if;
  if jsonb_typeof(a) = 'object' and jsonb_typeof(b) = 'object' then
    select a || coalesce(jsonb_object_agg(k, public.hl_merge_json(a -> k, v)), '{}'::jsonb) into r
      from jsonb_each(b) t(k, v) where (a -> k) is distinct from v;
    return r;
  end if;
  return b;
end $function$;

-- 5) 관리자 학생 목록의 진도: 500명까지만 나오던 것 → 3,000명. 날짜가 없는 큰 기록(낱말)은 건너뜀
CREATE OR REPLACE FUNCTION public.admin_app_status()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare o jsonb := '{}'::jsonb; r record; c text; nw int; q int; lv text; ch int; fin text; m int; i int; dy int; td int := public.kst_today() - date '1970-01-01';
begin
  if not public.is_admin() then raise exception 'admin only' using errcode = '42501'; end if;
  for r in select user_id, data || '{}'::jsonb as data from public.user_state where data is not null and client_ver is not null order by updated_at desc limit 3000 loop
    m := public.app_max_level(r.user_id); lv := null; ch := null; fin := null; i := 0;
    foreach c in array array['LH','SS','GE'] loop
      exit when lv is not null or (i > 0 and i > m);
      nw := case when c = 'LH' then 4 else 8 end; q := 0;
      if r.data->>('yoolmi-grad-' || c) = '1' then q := nw;
      else while q < nw and r.data->>('yoolmi-hw-' || c || '-w' || (q + 1)) = '1' loop q := q + 1; end loop; end if;
      if q < nw then lv := c; ch := q + 1; else fin := c; end if;
      i := i + 1;
    end loop;
    select max(x[1]::int) into dy from jsonb_each_text(r.data) e(k, v), regexp_matches(e.v, '"(?:d|day)":(2[0-9]{4})(?![0-9])', 'g') x
      where e.k !~ '^yoolmi-(v3-|v4box-|dia-words$|today-words$|rcq$|cafe$)' and e.k not in ('yoolmi-dcard', 'yoolmi-plan', 'yoolmi-tune', 'yoolmi-ai-pick') and x[1]::int <= td + 1;
    o := o || jsonb_build_object(r.user_id::text, jsonb_build_object('lv', lv, 'ch', ch, 'fin', fin, 'ago', case when dy is null then null else greatest(0, td - dy) end));
  end loop;
  return o;
end $function$;
