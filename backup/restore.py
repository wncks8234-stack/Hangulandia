#!/usr/bin/env python3
"""전체 백업을 새 데이터베이스에 되살리기.  python3 backup/restore.py <내려받은 폴더(part-*.ndjson.gz)> <postgres 주소>
먼저 그 데이터베이스에 supabase/migrations를 차례로 넣어 표 모양을 만들어 둠. 담긴 표의 지금 줄은 지우고 백업으로 바꿈.
실제 서버 주소를 넣으면 지금 기록이 백업 날짜로 돌아감 → 사장님 허락 뒤에만. 켜려면 끝에 --yes"""
import sys, glob, gzip, json, subprocess, collections, os, tempfile
folder, db = sys.argv[1:3]
rows, schema = collections.OrderedDict(), []
for f in sorted(glob.glob(os.path.join(folder, 'part-*.ndjson.gz'))):
    for ln in gzip.open(f, 'rt', encoding='utf-8', newline='\n'):
        d = json.loads(ln)
        schema.append(d) if d['t'] == '_schema' else rows.setdefault(d['t'], []).append(ln.rstrip('\n'))
m = os.path.join(folder, 'manifest.json'); want = {}
if os.path.exists(m):
    want = json.load(open(m))['counts']; got = {t: len(r) for t, r in rows.items()}; got['_schema'] = len(schema)
    bad = {t: (n, got.get(t, 0)) for t, n in want.items() if n != got.get(t, 0)}
    if bad: sys.exit('목록과 줄 수가 다름: %s' % bad)
print('표 %d개 · %d줄' % (len(rows), sum(map(len, rows.values()))))
if '--yes' not in sys.argv: sys.exit('확인만 했어요. 정말 넣으려면 끝에 --yes')
SKIP = ('supabase_migrations.', 'cron.', 'storage.')  # 이 셋은 보고 손으로: 새 서버가 스스로 만듦
use = [t for t in rows if not t.startswith(SKIP)]
q = ['\\set ON_ERROR_STOP 1', 'begin;', "set local session_replication_role = replica;", 'create temp table _l(t text, j jsonb) on commit drop;']
tmp = tempfile.NamedTemporaryFile('w', suffix='.copy', delete=False, encoding='utf-8')
for t in use:
    for ln in rows[t]: tmp.write(t.replace('\\', '\\\\') + '\t' + ln.replace('\\', '\\\\') + '\n')
tmp.close()
q.append("\\copy _l from '%s'" % tmp.name)
empty = [t for t in want if t != '_schema' and not t.startswith(SKIP)] or use  # 백업 때 비어 있던 표도 비움
q += ['delete from %s;' % t for t in empty]
q.append("""do $$ declare x text; c text; s record; begin
  for x in select distinct t from _l loop
    select string_agg(quote_ident(attname), ',' order by attnum) into c from pg_attribute where attrelid = x::regclass and attnum > 0 and not attisdropped and attgenerated = '';
    execute format('insert into %s (%s) overriding system value select %s from _l, jsonb_populate_record(null::%s, j->''r'') p where t = %L', x, c, c, x, x);
  end loop;
  for s in select c.oid::regclass::text t, a.attname, pg_get_serial_sequence(c.oid::regclass::text, a.attname) q from pg_class c join pg_attribute a on a.attrelid = c.oid where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' and a.attnum > 0 and not a.attisdropped and pg_get_serial_sequence(c.oid::regclass::text, a.attname) is not null loop
    execute format('select setval(%L, coalesce((select max(%I) from %s), 0) + 1, false)', s.q, s.attname, s.t);
  end loop; end $$;""")
q.append('commit;')
r = subprocess.run(['psql', db, '-q'], input='\n'.join(q), text=True); os.unlink(tmp.name); sys.exit(r.returncode or print('되살림 끝'))
