#!/usr/bin/env python3
"""올리기 전 검사(브라우저 없이): python3 tools/check.py [--channel test|prod]   — .build/out 과 assets 를 본다."""
import argparse
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, '.build', 'out')
SCREENS = ['Main', 'Mapa', 'Quiz', 'Carta', 'Nivel']
MAX_KB = 1300  # 화면 하나의 크기. 넘으면 자료를 src/data로 옮길 것
problems = []


def need(ok, message):
    if not ok:
        problems.append(message)


def read(name):
    with open(os.path.join(OUT, name), encoding='utf-8') as f:
        return f.read()


def check_js(code, where):
    """문법이 틀리면 화면이 말없이 멈추므로 미리 확인"""
    with tempfile.NamedTemporaryFile('w', suffix='.js', delete=False, encoding='utf-8') as f:
        f.write(code)
    r = subprocess.run(['node', '--check', f.name], capture_output=True, text=True)
    os.unlink(f.name)
    need(r.returncode == 0, where + ': 문법 오류 ' + (r.stderr.strip().splitlines() or [''])[-1][:160])


ap = argparse.ArgumentParser()
ap.add_argument('--channel', default='test')
channel = ap.parse_args().channel
version = json.loads(read('version.json'))
stamp = '<meta name="hl-ver" content="%s">' % version['version']
index, sw = read('index.html'), read('sw.js')
need(version['channel'] == channel, 'version.json 채널이 %s' % version['channel'])

# 껍데기와 화면은 같은 판이어야 함
need(stamp in index and 'hl-core.js' in index, 'index.html: 판 표시나 hl-core.js가 없음')
for name in SCREENS:
    page = name + '.dc.html'
    s = read(page)
    need(stamp in s, page + ': 판 표시가 없거나 다름')
    need(s.count('id="hl-tpl"') == 1, page + ': 틀 감싸기가 없음')
    need('window.__comp' not in s, page + ': 시험용 window.__comp가 남음')
    need(os.path.getsize(os.path.join(OUT, page)) < MAX_KB * 1024, page + ': %d KB를 넘음' % MAX_KB)
    logic = re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>', s, re.S)
    need(logic, page + ': 화면 코드가 없음')
    if logic:
        check_js(logic[1], page)

# 카페(엔진 없는 한 장짜리)도 문법 확인
# 없는 이름을 쓰는 곳 (2026-12-27: 변수 하나가 빠져 연구소 쿠키 · 케이크가 2단계에서 닫히던 것). eslint가 있는 곳에서만 봄
import shutil
if shutil.which('eslint'):
    shared = [os.path.join(ROOT, 'src', 'shared', f) for f in os.listdir(os.path.join(ROOT, 'src', 'shared')) if f.endswith('.js')]
    r = subprocess.run(['eslint', '-f', 'json', '-c', os.path.join(ROOT, 'tools', 'qa', 'eslint.config.js')] + shared, capture_output=True, text=True, cwd=ROOT)
    try:
        for f in json.loads(r.stdout or '[]'):
            for m in f['messages']:
                if m.get('ruleId') == 'no-undef':
                    need(False, '%s:%d %s' % (os.path.basename(f['filePath']), m['line'], m['message']))
    except ValueError:
        pass
# 캠프 코드가 L.이름()으로 부르는 것이 화면에 있는지 (2026-12-27: 이름이 바뀌어 텐트가 안 열리던 것)
quiz = read('Quiz.dc.html')
have = set(re.findall(r'^\s*(?:async )?([A-Za-z_]\w*)\s*\([^()\n]*\)\s*\{', quiz + '\n' + read('common.js') if os.path.exists(os.path.join(OUT, 'common.js')) else quiz, re.M))
for name in sorted(set(re.findall(r'\bL2?\.(vk\w+|HL_\w+|onb\w+|voc\w+|st[A-Z]\w+)\(', quiz)) - have):
    need(False, 'Quiz.dc.html: 없는 기능을 부름 L.' + name)
for i, code in enumerate(re.findall(r'<script>(.*?)</script>', read('Cafe.dc.html'), re.S)):
    check_js(code, 'Cafe.dc.html 스크립트 %d' % (i + 1))

# 부르는 스크립트가 모두 있고, 오프라인에서도 열리게 저장 목록에 있는지
files = sorted(os.listdir(OUT))
for page in [f for f in files if f.endswith('.dc.html')] + ['index.html']:
    for src in re.findall(r'<script src="([\w-]+\.js)"', read(page)):
        need(src in files, '%s가 부르는 %s가 없음' % (page, src))
        need('"%s"' % src in sw, 'sw.js 저장 목록에 %s가 없음' % src)

# 녹음 파일 번호(?v=N)는 voice.js 한 곳에만. 둘로 갈라지면 옛 소리가 남음
for f in files:
    if f.endswith(('.dc.html', '.js')) and f != 'voice.js':
        need(not re.search(r'\.mp3\?v=\d', read(f)), f + ': 녹음 번호를 직접 적음 (hlVo.v를 쓸 것)')

# 비밀 키 · 자리표 · 시험용 코드
text = {f: read(f) for f in files if f.endswith(('.html', '.js', '.json'))}
for f, s in text.items():
    need(not re.search(r'service_role|sb_secret_', s), f + ': 서버 비밀 키가 들어 있음')
    need(not re.search(r'__(HL_VER|HL_CFG|HL_CHANNEL|PACKS|FILES|PACK_VER|SCRIPTS)__|/\*@data', s), f + ': 채우지 않은 자리표')
    if f.endswith('.js') and not f.startswith('data-'):
        check_js(s, f)
if channel == 'prod':
    need('hl-reset-ep' not in index and 'reset=1' not in index, 'prod: 시험용 초기화 코드가 남음')
    need('demo.html' not in files, 'prod: 시험용 파일이 남음')
with open(os.path.join(ROOT, 'src', 'config.json'), encoding='utf-8') as f:
    config = json.load(f)[channel]
need(not config.get('authEnabled') or (config.get('supabaseUrl') and config.get('anonKey')), 'config.json: 로그인 주소나 키가 없음')

# 아무 데서도 안 쓰는 그림은 설치 용량만 늘림
used = '\n'.join(text.values())
with open(os.path.join(ROOT, 'assets', 'meta.json'), encoding='utf-8') as f:
    kinds = json.load(f)
stored = set(os.listdir(os.path.join(ROOT, 'assets', 'opt')))
need(stored == set(kinds), 'assets/meta.json과 assets/opt가 다름: %s' % sorted(stored ^ set(kinds))[:3])
unused = [f for f in kinds if f not in used]
need(not unused, '안 쓰는 그림 %d개 (assets/opt와 meta.json에서 지울 것): %s' % (len(unused), unused[:3]))
missing = {f for f in re.findall(r'_blob/([0-9a-f]{32})', used) if f not in kinds}
need(not missing, '없는 그림을 부름: %s' % sorted(missing)[:3])
# 이름이 통째로 적힌 media 파일이 정말 있는지 (12/31 옛 그림을 지우면서. 이름을 이어 붙여 부르는 것은 여기서 못 봄 → 시험 앱에서 404를 볼 것)
have = set(os.listdir(os.path.join(ROOT, 'assets', 'media')))
gone = {f for f in re.findall(r'(?<![\w.-])media/([\w-]+\.(?:webp|mp3|m4a|mp4|woff2?))', used) if f not in have}
gone |= {f + '.webp' for f in re.findall(r"['\"`]((?:ms|ep|act|film|tk-g)-[\w-]*\w)['\"`]", used) if f + '.webp' not in have}
need(not gone, '없는 media 파일을 부름: %s' % sorted(gone)[:5])

if problems:
    print('CHECK FAILED')
    for p in problems:
        print(' -', p)
    sys.exit(1)
print('check ok', channel, version['version'])
