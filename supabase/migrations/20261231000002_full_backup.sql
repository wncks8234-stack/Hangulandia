-- 적용됨: 2026-12-31 11:25쯤 실제 서버
-- 2026-12-31 11:13 사장님 "지금 다 작업해": 서버 전체(모든 표 · 로그인 계정 · 결제 · 함수)를 매일 새벽 Cloudflare R2 비공개 버킷 yoolmi-backup에.
-- 길: cron → 함수 full-backup → (여기 backup_page로 읽음) → 문지기 yoolmi-backup(넣기만 됨, 읽기 길 없음) → R2. 30일 뒤 R2가 지움.
-- 되살리기: backup/README.md. 비밀 값(Vault)은 사본에 넣지 않음.
create table public.backup_runs (
  id bigint generated always as identity primary key,
  day date not null default public.kst_today(),
  started_at timestamptz not null default now(),
  done_at timestamptz,
  ok boolean not null default false,
  err text,
  tbl integer not null default 0, off bigint not null default 0,
  parts jsonb not null default '[]'::jsonb,
  counts jsonb not null default '{}'::jsonb,
  ticket_hash bytea, ticket_until timestamptz
);
create index backup_runs_day_idx on public.backup_runs (day);
alter table public.backup_runs enable row level security;
revoke all on public.backup_runs from anon, authenticated;
comment on table public.backup_runs is '서버 전체 백업을 한 기록(파일은 Cloudflare R2 yoolmi-backup)';

-- 담을 표. 뺀 것: 공부 기록의 지난 사본, 잠깐 쓰는 표, 백업 기록 자신
create or replace function public.backup_tables() returns text[]
 language sql stable security definer set search_path to 'public' as $f$
  select array_agg(x order by o, x) from (
    select 0 o, format('%I.%I', n.nspname, c.relname) x from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind = 'r' and (n.nspname, c.relname) in (('auth', 'users'), ('auth', 'identities'))
    union all
    select 1, format('%I.%I', n.nspname, c.relname) from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind = 'r' and n.nspname = 'public' and c.relname not in ('state_backups', 'web_video_tickets', 'backup_runs')
    union all
    select 2, format('%I.%I', n.nspname, c.relname) from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where c.relkind = 'r' and (n.nspname, c.relname) in (('storage', 'buckets'), ('storage', 'objects'), ('supabase_migrations', 'schema_migrations'), ('cron', 'job'))) t
$f$;

-- 표 모양 · 함수 · 규칙 · 권한 (되살릴 때 저장소의 migrations와 견줌)
create or replace function public.backup_schema() returns setof text
 language sql stable security definer set search_path to 'public' as $f$
  select json_build_object('t', '_schema', 'k', k, 'n', n, 'd', d)::text from (
    select 'function' k, p.oid::regprocedure::text n, pg_get_functiondef(p.oid) d from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', '관리') and p.prokind = 'f'
    union all select 'view', schemaname || '.' || viewname, definition from pg_views where schemaname in ('public', '관리')
    union all select 'grant', p.oid::regprocedure::text, p.proacl::text from pg_proc p where p.pronamespace = 'public'::regnamespace
    union all select 'column', c.table_schema || '.' || c.table_name || '.' || c.column_name, concat_ws(' ', c.ordinal_position, c.udt_name, case when c.is_nullable = 'NO' then 'not null' end, 'default ' || c.column_default, c.identity_generation, c.generation_expression) from information_schema.columns c where c.table_schema = 'public'
    union all select 'constraint', conrelid::regclass::text || '.' || conname, pg_get_constraintdef(oid) from pg_constraint where connamespace = 'public'::regnamespace and conrelid <> 0
    union all select 'index', indexname, indexdef from pg_indexes where schemaname = 'public'
    union all select 'trigger', tgrelid::regclass::text || '.' || tgname, pg_get_triggerdef(t.oid) from pg_trigger t join pg_class c on c.oid = t.tgrelid where not tgisinternal and c.relnamespace in ('public'::regnamespace, 'auth'::regnamespace)
    union all select 'policy', tablename || '.' || policyname, concat_ws(' | ', cmd, permissive, roles::text, qual, with_check) from pg_policies where schemaname in ('public', 'storage')
    union all select 'table', c.relname, concat_ws(' | ', 'rls ' || c.relrowsecurity, c.relacl::text) from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'v')) s
$f$;

-- 한 조각 읽기: 줄마다 {"t":표,"r":줄}. p_max 글자를 넘으면 멈추고 다음 자리를 돌려줌
create or replace function public.backup_page(p_tbl integer, p_off bigint, p_max integer default 3000000) returns jsonb
 language plpgsql stable security definer set search_path to 'public' as $f$
declare ts text[] := public.backup_tables(); i int := p_tbl; o bigint := p_off; ln text; buf text[] := '{}'; sz bigint := 0; k bigint; cnt jsonb := '{}'; pk text; full_ boolean := false;
begin
  while i <= cardinality(ts) and not full_ loop
    k := 0;
    if i = 0 then
      for ln in select x from public.backup_schema() x loop buf := buf || ln; k := k + 1; end loop;
      sz := sz + (select coalesce(sum(length(x)), 0) from unnest(buf) x); cnt := cnt || jsonb_build_object('_schema', k); i := 1; o := 0; continue;
    end if;
    select string_agg(format('%I', a.attname), ', ' order by u.o) into pk from pg_index x cross join lateral unnest(x.indkey::int2[]) with ordinality u(att, o) join pg_attribute a on a.attrelid = x.indrelid and a.attnum = u.att
      where x.indrelid = ts[i]::regclass and x.indisprimary;
    for ln in execute format('select json_build_object(''t'', %L, ''r'', row_to_json(x))::text from (select * from %s order by %s offset %s) x', ts[i], ts[i], coalesce(pk, 'ctid'), o) loop
      buf := buf || ln; k := k + 1; sz := sz + length(ln);
      if sz >= p_max then full_ := true; exit; end if;
    end loop;
    cnt := cnt || jsonb_build_object(ts[i], k);
    if full_ then o := o + k; else i := i + 1; o := 0; end if;
  end loop;
  return jsonb_build_object('text', array_to_string(buf, E'\n') || case when cardinality(buf) > 0 then E'\n' else '' end, 'counts', cnt, 'tbl', i, 'off', o, 'done', i > cardinality(ts));
end $f$;

-- 시작 · 이어 하기: 문지기에 넣을 수 있는 10분짜리 표를 줌
create or replace function public.backup_begin(p_run bigint default null) returns jsonb
 language plpgsql security definer set search_path to 'public' as $f$
declare t text := encode(extensions.gen_random_bytes(24), 'hex'); r public.backup_runs;
begin
  if p_run is null then
    delete from public.backup_runs where day < public.kst_today() - 90;
    insert into public.backup_runs default values returning * into r;
  end if;
  update public.backup_runs set ticket_hash = sha256(convert_to(t, 'UTF8')), ticket_until = now() + interval '10 minutes'
    where id = coalesce(p_run, r.id) and done_at is null and err is null and started_at > now() - interval '3 hours' returning * into r;
  if r.id is null then return null; end if;
  return jsonb_build_object('run', r.id, 'dir', format('full/%s/r%s', r.day, r.id), 'ticket', t, 'tbl', r.tbl, 'off', r.off, 'parts', jsonb_array_length(r.parts));
end $f$;

create or replace function public.backup_part(p_run bigint, p_part jsonb, p_counts jsonb, p_tbl integer, p_off bigint) returns void
 language sql security definer set search_path to 'public' as $f$
  update public.backup_runs b set parts = b.parts || jsonb_build_array(p_part), tbl = p_tbl, off = p_off,
    counts = (select jsonb_object_agg(k, coalesce((b.counts->>k)::bigint, 0) + coalesce((p_counts->>k)::bigint, 0)) from (select jsonb_object_keys(b.counts || p_counts) k) z)
  where id = p_run and done_at is null
$f$;

create or replace function public.backup_state(p_run bigint) returns jsonb
 language sql stable security definer set search_path to 'public' as $f$
  select jsonb_build_object('run', id, 'day', day, 'started_at', started_at, 'parts', parts, 'counts', counts) from public.backup_runs where id = p_run
$f$;

-- 끝: 학생 계정과 결제가 정말 담겼는지 마지막으로 세어 봄
create or replace function public.backup_finish(p_run bigint, p_err text default null) returns boolean
 language plpgsql security definer set search_path to 'public' as $f$
declare b public.backup_runs; e text := left(p_err, 300);
begin
  select * into b from public.backup_runs where id = p_run;
  if e is null and (jsonb_array_length(b.parts) = 0
     or coalesce((b.counts->>'auth.users')::bigint, 0) < (select count(*) from auth.users where created_at < b.started_at)
     or coalesce((b.counts->>'public.web_purchases')::bigint, 0) < (select count(*) from public.web_purchases where created_at < b.started_at)
     or coalesce((b.counts->>'_schema')::bigint, 0) < 100) then e := '담긴 줄 수가 모자람'; end if;
  update public.backup_runs set done_at = now(), ok = (e is null), err = e, ticket_hash = null, ticket_until = null where id = p_run;
  return e is null;
end $f$;

-- 문지기(Cloudflare Worker)가 물어봄: 이 표로 이 자리에 넣어도 되나
create or replace function public.backup_ticket_ok(p_ticket text, p_key text) returns boolean
 language sql stable security definer set search_path to 'public' as $f$
  select exists (select 1 from public.backup_runs where ticket_hash = sha256(convert_to(coalesce(p_ticket, ''), 'UTF8')) and ticket_until > now()
    and starts_with(coalesce(p_key, ''), format('full/%s/r%s/', day, id)))
$f$;

create or replace function public.backup_kick(p_run bigint default null) returns text
 language plpgsql security definer set search_path to 'public' as $f$
begin
  if p_run is null and exists (select 1 from public.backup_runs where day = public.kst_today() and (ok or (done_at is null and err is null and started_at > now() - interval '30 minutes'))) then return 'already'; end if;
  perform net.http_post(url := 'https://ycjnjjcmnxwsgclllzch.supabase.co/functions/v1/full-backup',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-recon-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'recon_secret')),
    body := jsonb_build_object('run', p_run), timeout_milliseconds := 120000);
  return 'kicked';
end $f$;

do $g$ declare f text; begin
  foreach f in array array['backup_tables()', 'backup_schema()', 'backup_page(integer, bigint, integer)', 'backup_begin(bigint)', 'backup_part(bigint, jsonb, jsonb, integer, bigint)', 'backup_state(bigint)', 'backup_finish(bigint, text)', 'backup_kick(bigint)', 'backup_ticket_ok(text, text)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated; grant execute on function public.%s to service_role', f, f);
  end loop;
end $g$;
grant execute on function public.backup_ticket_ok(text, text) to anon;

-- 관리자 화면: 이틀 동안 전체 백업이 안 되면 불이 들어옴(옛 '사본' 불과 같은 칸)
do $do$
declare s text := pg_get_functiondef('public.admin_ops_status_v2()'::regprocedure); a text := '''todo'', ''Claude에게 알려요'');
  end if;
  return r ||'; b text;
begin
  if position('backup_runs' in s) = 0 then
    if position(a in s) = 0 then raise exception 'admin_ops_status_v2 모양이 다름'; end if;
    b := replace(a, '  end if;', '  elsif not exists (select 1 from public.backup_runs where ok and done_at > now() - interval ''50 hours'') then
    v := v || jsonb_build_object(''lv'', ''grey'', ''key'', ''backup_stale'', ''n'', 1, ''text'', ''서버 전체 백업(Cloudflare)이 이틀 동안 안 됐어요'', ''todo'', ''Claude에게 알려요'');
  end if;');
    execute replace(s, a, b);
  end if;
end $do$;
