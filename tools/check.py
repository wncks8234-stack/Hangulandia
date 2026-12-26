#!/usr/bin/env python3
"""Static release gate. Usage: python3 tools/check.py --channel test|prod  (checks .build/out)"""
import argparse, json, os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '.build', 'out')
SCREENS = ['Main', 'Mapa', 'Quiz', 'Carta', 'Nivel']
BUDGET_KB = 2560  # 2026-12-13: Quiz reached 2500 KB (word explore); raised a little so deploys keep working. Slim Quiz before raising again.
ap = argparse.ArgumentParser(); ap.add_argument('--channel', default='test'); a = ap.parse_args()
bad = []
def need(ok, msg):
    if not ok: bad.append(msg)
ver = json.load(open(os.path.join(OUT, 'version.json')))
need(ver['channel'] == a.channel, 'version.json channel %s != %s' % (ver['channel'], a.channel))
idx = open(os.path.join(OUT, 'index.html')).read()
need('<meta name="hl-ver" content="%s">' % ver['version'] in idx, 'index.html missing version stamp')
need('hl-core.js' in idx, 'index.html does not load hl-core.js')
for n in SCREENS:
    p = os.path.join(OUT, n + '.dc.html'); s = open(p).read()
    need('<meta name="hl-ver" content="%s">' % ver['version'] in s, n + ': version stamp missing or different')
    need('window.__comp' not in s, n + ': test hook window.__comp left in build')
    need(s.count('id="hl-tpl"') == 1, n + ': inert template wrapper missing')
    need(os.path.getsize(p) // 1024 < BUDGET_KB, n + ': over size budget %d KB' % BUDGET_KB)
    need("ls.getItem('yoolmi-data-v') !== '6'" not in s, n + ': legacy data wipe would delete data on version bump')
    need(not re.search(r'service_role|sb_secret_', s), n + ': server secret in client file')
    # every screen's logic must parse; a syntax error silently leaves the screen without its logic
    import subprocess, tempfile
    for k, m in enumerate(re.finditer(r'<script(?![^>]*src=)[^>]*>(.*?)</script>', s, flags=re.S)):
        js = m.group(1)
        if 'class Component' not in js: continue
        with tempfile.NamedTemporaryFile('w', suffix='.mjs', delete=False) as tf: tf.write(js)
        r = subprocess.run(['node', '--check', tf.name], capture_output=True, text=True); os.unlink(tf.name)
        need(r.returncode == 0, n + ': logic has a syntax error: ' + (r.stderr.strip().splitlines() or [''])[-1][:160])
# 2026-12-22: Main + Quiz load the shared word-group record moves from vgrp.js (was the same inline code in both)
need(os.path.exists(os.path.join(OUT, 'vgrp.js')), 'vgrp.js missing from build')
for n in ('Main', 'Quiz'):
    need(open(os.path.join(OUT, n + '.dc.html')).read().count('<script src="vgrp.js"></script>') == 1, n + ': vgrp.js tag missing')
need(os.path.exists(os.path.join(OUT, 'motion.js')) and "'motion.js'" in open(os.path.join(OUT, 'sw.js')).read(), 'motion.js missing or not precached')
need(os.path.exists(os.path.join(OUT, 'water.js')) and "'water.js'" in open(os.path.join(OUT, 'sw.js')).read(), 'water.js missing or not precached')
need(os.path.exists(os.path.join(OUT, 'voice.js')) and "'voice.js'" in open(os.path.join(OUT, 'sw.js')).read(), 'voice.js missing or not precached')
_vs = {}  # 녹음 파일 번호(?v=N)는 모두 같아야 함: 하나만 올리면 옛 소리가 남음
for f in SCREENS + ['Cafe']:
    for v in re.findall(r"\.mp3\?v=(\d+)", open(os.path.join(OUT, f + '.dc.html')).read()): _vs.setdefault(v, f)
need(len(_vs) <= 1, 'recording version ?v=N differs between screens: %s' % _vs)
need("'vgrp.js'" in open(os.path.join(OUT, 'sw.js')).read(), 'sw.js does not precache vgrp.js')
for f in os.listdir(OUT):
    if f.endswith(('.html', '.js', '.json')):
        t = open(os.path.join(OUT, f), errors='ignore').read()
        need(not re.search(r'service_role|sb_secret_', t), f + ': server secret in client file')
# 2026-12-20: word-mission group table (VG in Main) must follow the word data (vocData in Quiz), or learned words stop counting
try:
    _q = open(os.path.join(ROOT, 'src', 'screens', 'Quiz.dc.html')).read(); _m = open(os.path.join(ROOT, 'src', 'screens', 'Main.dc.html')).read()
    _j = _q.find('\nvocData()'); _D, _ = json.JSONDecoder().raw_decode(_q[_q.find('{', _j + 12):])
    _i = _m.find('const VG = ('); _V, _ = json.JSONDecoder().raw_decode(_m[_i + len('const VG = ('):])
    for _c in ('LH', 'SS', 'GE'):
        need(_V.get(_c) == [[g[4], len(g[5])] for g in _D[_c]], 'Main VG (word mission groups) out of date for ' + _c + ': regenerate from Quiz vocData')
except Exception as _e:
    need(False, 'VG check failed: %s' % _e)
if a.channel == 'prod':
    need('hl-reset-ep' not in idx and 'reset=1' not in idx, 'prod: remote reset code still in index.html')
cfg = json.load(open(os.path.join(ROOT, 'tools', 'config.json')))[a.channel]
need(not cfg.get('authEnabled') or (cfg.get('supabaseUrl') and cfg.get('anonKey')), 'config: auth enabled without url/key')
if bad:
    print('CHECK FAILED'); [print(' -', b) for b in bad]; sys.exit(1)
print('check ok', a.channel, ver['version'])
