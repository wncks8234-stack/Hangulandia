#!/usr/bin/env python3
"""Build the app from source.

    python3 tools/build.py --channel test   # GitHub Pages test harness (default)
    python3 tools/build.py --channel prod   # store/production build: no test hooks, no remote reset

Output goes to .build/out/. Nothing outside .build/ is written.
"""
import re
import argparse, json, os, re, shutil, subprocess, sys, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
T = os.path.join(ROOT, 'tools')
W = os.path.join(ROOT, '.build')
SCREENS = ['Main', 'Mapa', 'Quiz', 'Carta', 'Nivel']
BLOCK = ('<meta name="viewport" content="width=390, viewport-fit=cover"><meta name="theme-color" content="#000000">'
         '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="mobile-web-app-capable" content="yes">'
         '<meta name="apple-mobile-web-app-title" content="한글란디아"><link rel="manifest" href="/manifest.webmanifest">'
         '<link rel="icon" href="/icon-192.png"><link rel="apple-touch-icon" href="/icon-192.png">'
         '<style>*{-webkit-tap-highlight-color:transparent}nav>a svg,nav>a img,nav>button:not([data-tour=water]) svg{width:25px!important;height:25px!important}nav>a,nav>button:not([data-tour=water]){font-size:14.4px!important;gap:1px!important}html,body{background:#000}body{display:flex;justify-content:center}img,svg{-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}</style>'
         '<script>document.addEventListener("contextmenu",function(e){var t=e.target;if(t&&t.closest&&!t.closest("input,textarea,[contenteditable]"))e.preventDefault();},true);</script>')


def git_rev():
    try:
        return subprocess.check_output(['git', 'rev-parse', '--short=7', 'HEAD'], cwd=ROOT, text=True, stderr=subprocess.DEVNULL).strip()
    except Exception:
        return 'local'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--channel', choices=['test', 'prod'], default='test')
    ap.add_argument('--version', default=None, help='override APP_VERSION')
    a = ap.parse_args()
    ver = a.version or (datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d.%H%M') + '-' + git_rev())
    cfg = json.load(open(os.path.join(T, 'config.json')))[a.channel]
    if os.environ.get('HL_FORCE_AUTH') == '1':
        cfg = dict(cfg, authEnabled=True)  # QA only: exercise the sync code against the mock server

    # cafe + lab page: rebuilt from tools/cafe-src so its question bank always matches Quiz
    subprocess.check_call([sys.executable, os.path.join(T, 'cafe-src', 'build_cafe.py')], stdout=subprocess.DEVNULL)
    shutil.rmtree(W, ignore_errors=True)
    os.makedirs(os.path.join(W, 'site'))
    for f in os.listdir(os.path.join(T, 'static')):
        shutil.copy(os.path.join(T, 'static', f), os.path.join(W, 'site', f))
    for n in SCREENS:
        s = open(os.path.join(ROOT, 'src', 'screens', n + '.dc.html')).read()
        if s.count('<script src="./support.js"></script>') != 1:
            sys.exit('screen %s: expected exactly one support.js tag' % n)
        s = s.replace('<script src="./support.js"></script>', '<script src="/support.js"></script>' + BLOCK, 1)
        if n != 'Main':
            # screens are scaled with CSS zoom; vw/vh would be scaled twice, so use the page's own unscaled size (set in head.html)
            s = re.sub(r'(?<![\w.#$-])(\d+(?:\.\d+)?)v([wh])\b', lambda m: 'calc(var(--v%s,1v%s)*%s)' % (m.group(2), m.group(2), m.group(1)), s)
        open(os.path.join(W, 'site', n + '.dc.html'), 'w').write(s)
    os.symlink(os.path.join(ROOT, 'assets', 'opt'), os.path.join(W, 'opt'))
    os.symlink(os.path.join(ROOT, 'assets', 'media'), os.path.join(W, 'media'))
    os.symlink(os.path.join(ROOT, 'assets', 'meta.json'), os.path.join(W, 'meta.json'))
    os.symlink(os.path.join(T, 'tpl'), os.path.join(W, 'tpl'))
    for step in ('pack.py', 'rel.py'):
        subprocess.check_call([sys.executable, os.path.join(T, step)], cwd=W)
    out = os.path.join(W, 'out')
    os.rename(os.path.join(W, 'gh'), out)

    # ---- release stamping: every file carries the same APP_VERSION
    stamp = '<meta name="hl-ver" content="%s">' % ver
    for n in SCREENS:
        p = os.path.join(out, n + '.dc.html')
        s = open(p).read()
        s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + stamp, 1)
        open(p, 'w').write(s)
    shutil.copy(os.path.join(T, 'tpl', 'tour.js'), os.path.join(out, 'tour.js'))
    shutil.copy(os.path.join(T, 'tpl', 'onb.js'), os.path.join(out, 'onb.js'))  # 12/22 첫 온보딩
    shutil.copy(os.path.join(T, 'tpl', 'vgrp.js'), os.path.join(out, 'vgrp.js'))  # word-group record moves, shared by Main + Quiz
    shutil.copy(os.path.join(T, 'tpl', 'motion.js'), os.path.join(out, 'motion.js'))  # 공통 움직임 (다섯 화면)
    shutil.copy(os.path.join(T, 'tpl', 'water.js'), os.path.join(out, 'water.js'))  # 물 주기 한 바퀴 화면 (Main)
    shutil.copy(os.path.join(T, 'tpl', 'farm.js'), os.path.join(out, 'farm.js'))  # 새 텃밭 퀴즈 화면 (Quiz)
    shutil.copy(os.path.join(T, 'tpl', 'lab.js'), os.path.join(out, 'lab.js'))  # 새 연구소 놀이 화면 (Cafe)
    for n in SCREENS:
        p = os.path.join(out, n + '.dc.html')
        s = open(p).read()
        if s.count('<script src="support.js"></script>') < 1:
            sys.exit(n + ': support.js tag missing')
        s = s.replace('<script src="support.js"></script>', '<script src="tour.js"></script><script src="onb.js"></script>' + ('<script src="farm.js"></script>' if n == 'Quiz' else '') + '<script src="support.js"></script>', 1)
        open(p, 'w').write(s)
    sys.path.insert(0, os.path.join(T, 'voice')); import vo
    open(os.path.join(out, 'voice.js'), 'w').write(vo.js())  # 한국어 목소리 한 곳 (다섯 화면 · 카페와 같은 코드)
    if a.channel == 'test':  # 단어 비(다이어리 배지 퀴즈): 사장님 확인 전이라 시험 앱에만
        subprocess.check_call([sys.executable, os.path.join(T, 'rain-src', 'build_rain.py'), '--app', out])
    core = open(os.path.join(T, 'tpl', 'hl-core.js')).read()
    core = core.replace('__HL_VER__', ver).replace('__HL_CHANNEL__', a.channel).replace('__HL_CFG__', json.dumps(cfg))
    open(os.path.join(out, 'hl-core.js'), 'w').write(core)
    p = os.path.join(out, 'index.html')
    s = open(p).read()
    s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + stamp + '<script src="hl-core.js"></script>', 1)
    if a.channel == 'prod':
        s, k = re.subn(r'<!--TEST-ONLY-->.*?<!--/TEST-ONLY-->', '', s, flags=re.S)
        if k < 1:
            sys.exit('prod build: TEST-ONLY block not found in index.html')
    open(p, 'w').write(s)
    sw = os.path.join(out, 'sw.js')
    w = open(sw).read().replace("'install.js','shell.js'].map", "'install.js','shell.js','hl-core.js','tour.js','onb.js','vgrp.js','voice.js','water.js','motion.js','farm.js','lab.js'].map")
    w = w.replace("const B=new URL", "/* app " + ver + " */const B=new URL", 1)
    w = w.replace("const APP='__APP__'", "const APP='" + ver + "'", 1)
    open(sw, 'w').write(w)
    for f in ['delete-account.html'] + (['demo.html'] if a.channel == 'test' else []):
        src = os.path.join(T, 'static-pages', f)
        if os.path.exists(src):
            open(os.path.join(out, f), 'w').write(open(src).read().replace('__HL_CFG__', json.dumps(cfg)))
    open(os.path.join(out, 'version.json'), 'w').write(json.dumps({'version': ver, 'channel': a.channel}))
    print('built', a.channel, ver, '->', os.path.relpath(out, ROOT))


if __name__ == '__main__':
    main()
