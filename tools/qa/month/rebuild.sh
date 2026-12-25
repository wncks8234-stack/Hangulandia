B=/usr/lib/postgresql/16/bin; echo 0 >/tmp/pgsim/offset
su postgres -c "$B/pg_ctl -D /tmp/pgsim/d status" >/dev/null || su postgres -c "LD_PRELOAD=/tmp/pgsim/ft.so $B/pg_ctl -D /tmp/pgsim/d -o '-p 5544 -k /tmp/pgsim -c fsync=off -c synchronous_commit=off' -l /tmp/pgsim/l.log -w start" | tail -1
P="psql -h /tmp/pgsim -p 5544 -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "drop database if exists sim"; $P -c "create database sim"; $P -d sim -f /tmp/pre.sql 2>&1 | grep -v "already exists" | tail -3
$P -d sim -v ON_ERROR_STOP=0 -f /tmp/pre.sql >/dev/null 2>&1
cd /home/claude/hangulandia
for f in supabase/migrations/*.sql; do case $f in
 *tune_rls_limits*) $P -d sim -f /tmp/pgsim/cns.sql;; *admin_korean_views*) $P -d sim -c 'alter table profiles add column if not exists terms_agreed_at timestamptz, add column if not exists marketing_email boolean not null default false, add column if not exists marketing_changed_at timestamptz';; esac
 $P -d sim -1 -f $f >/tmp/pgsim/m.log 2>&1 || echo "FAIL $(basename $f): $(grep -m1 ERROR /tmp/pgsim/m.log | cut -c1-200)"; done
$P -d sim -Atc "select 'fn',count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where nspname='public'"
$P -d sim -v ON_ERROR_STOP=1 <<'S'
-- 저장소에 없는 진짜 서버 차이 맞추기
create or replace function public.web_pdf_allowed(p_path text) returns boolean language sql stable security definer set search_path to 'public' as $$ select exists (select 1 from public.web_lessons l where l.pdf_path = p_path and (l.is_free or public.web_has_level(auth.uid(), l.level))) $$;
create or replace function auth.uid() returns uuid language sql stable as $$select nullif(nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub','')::uuid$$;
update public.web_lessons set pdf_path='LH/'||id||'.pdf' where level='LH';
insert into pay_prices(price_id,env,level,months,usd) values('live_LH','live','LH',1,9.99),('live_SS','live','SS',2,32.99),('live_GE','live','GE',2,32.99) on conflict do nothing;
insert into pay_config(env,client_token,in_use) values('live','t',true) on conflict(env) do update set client_token='t',in_use=true;
S
$P -d sim -Atc "select 'grants to authenticated', count(*) from pg_proc p join pg_namespace n on n.oid=p.pronamespace where nspname='public' and has_function_privilege('authenticated',p.oid,'execute')"
