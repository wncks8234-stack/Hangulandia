B=/usr/lib/postgresql/16/bin; D=/tmp/pg1k; mkdir -p $D; chown postgres $D
[ -d $D/d ] || su postgres -c "$B/initdb -D $D/d -U postgres --auth=trust >/dev/null"
su postgres -c "$B/pg_ctl -D $D/d status" >/dev/null || su postgres -c "$B/pg_ctl -D $D/d -o '-p 5545 -k $D -c shared_buffers=280MB -c work_mem=2184kB -c effective_cache_size=480MB -c max_connections=60 -c max_wal_size=1GB -c shared_preload_libraries=pg_stat_statements' -l $D/l.log -w start" | tail -1
P="psql -h $D -p 5545 -U postgres -v ON_ERROR_STOP=1 -q"; cd /home/claude/hl
$P -c "drop database if exists sim" ; $P -c "create database sim"
$P -c "create role anon nologin" -c "create role authenticated nologin" -c "create role service_role nologin bypassrls" -c "create role supabase_auth_admin nologin" 2>/dev/null
$P -d sim -v ON_ERROR_STOP=0 -f tools/qa/month/pre.sql 2>&1 | grep -v "already exists" | tail -3
$P -d sim -v ON_ERROR_STOP=0 -c "create schema if not exists cron; create table cron.job(jobid bigserial, jobname text, schedule text, command text, active bool default true); create function cron.schedule(text,text,text) returns bigint language sql as 'insert into cron.job(jobname,schedule,command) values(\$1,\$2,\$3) returning jobid'; create function cron.unschedule(text) returns boolean language sql as 'select true'; create schema if not exists net; create extension pg_stat_statements" 2>&1 | tail -3
for f in supabase/migrations/*.sql; do case $f in
 *tune_rls_limits*) $P -d sim -f tools/qa/month/cns.sql;; *admin_korean_views*) $P -d sim -c 'alter table profiles add column if not exists terms_agreed_at timestamptz, add column if not exists marketing_email boolean not null default false, add column if not exists marketing_changed_at timestamptz';; esac
 $P -d sim -1 -f $f >$D/m.log 2>&1 || echo "FAIL $(basename $f): $(grep -m1 ERROR $D/m.log | cut -c1-200)"; done
$P -d sim -Atc "select 'fn',count(*) from pg_proc where pronamespace='public'::regnamespace union all select 'tables',count(*) from pg_class where relnamespace='public'::regnamespace and relkind='r' union all select 'idx',count(*) from pg_indexes where schemaname='public'"
