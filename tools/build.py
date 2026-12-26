#!/usr/bin/env python3
"""앱 빌드: src/ 와 assets/ 를 모아 .build/out/ 에 올릴 수 있는 앱을 만든다.

    python3 tools/build.py --channel test   # 시험 앱 (GitHub Pages 첫 주소). 기본값
    python3 tools/build.py --channel prod   # 학생 앱: 시험용 코드와 demo.html, 단어 비를 뺌

.build/ 밖에는 아무것도 쓰지 않는다. 파일 지도는 DEVELOPING.md.
"""
import argparse
import datetime
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys

import cafe_bank

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ROOT, '.build', 'out')

# 화면마다 읽는 스크립트(순서대로). support.js(화면 엔진)는 언제나 마지막
COMMON = ['motion', 'data-voice', 'voice', 'common', 'tour', 'onb']
SCREENS = {
    'Main': ['vgrp', 'water', 'grow', 'keyboard', 'data-words'],
    'Mapa': ['film'],
    'Quiz': ['vgrp', 'farm', 'keyboard', 'data-words', 'data-questions'],
    'Carta': ['keyboard'],
    'Nivel': [],
}
# 여러 화면이 함께 읽는 자료: 파일 이름 → (전역 이름, 자료)
DATA_FILES = {
    'data-words': ('HL_WORDS', 'quiz/words'),
    'data-questions': ('HL_QUESTIONS', 'quiz/questions'),
    'data-voice': ('HL_VOICE', {'words': 'quiz/voice-words', 'sentences': 'quiz/voice-sentences', 'pending': 'quiz/voice-pending'}),
}
PACKS = 4


def read(*path):
    with open(os.path.join(*path), encoding='utf-8') as f:
        return f.read()


def write(name, text):
    path = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(text)


def data(name):
    """src/data/<name>.json. 아래 둘은 파일이 없고 그때그때 만든다."""
    if name == 'cafe/quiz-bank':  # 카페 문제 = 퀴즈 텃밭 문제
        return cafe_bank.build(data)
    if name == 'quiz/voice-pending':  # 아직 녹음이 안 온 글이 있는지. 있는 동안만 폰의 기계 음성을 비상용으로 씀
        recorded = data('quiz/voice-sentences')
        return any(text not in recorded for text in json.loads(read(ROOT, 'content', 'voice', 'miss-map.json')))
    value = json.loads(read(SRC, 'data', name + '.json'))
    if isinstance(value, dict):
        value.pop('_doc', None)
    return value


def compact(value):
    return json.dumps(value, ensure_ascii=False, separators=(',', ':'))


def data_script(global_name, source):
    value = {k: data(v) for k, v in source.items()} if isinstance(source, dict) else data(source)
    # 큰 자료는 JSON.parse가 객체로 적는 것보다 빨리 읽힌다
    return 'window.%s=JSON.parse(%s);\n' % (global_name, json.dumps(compact(value), ensure_ascii=False))


def screen(name, version, head):
    """화면 하나: 공통 머리를 끼우고, 휴대폰 크기 단위를 맞추고, 틀을 숨겨 둔다."""
    s = read(SRC, 'screens', name + '.dc.html')
    if s.count('<!--@app-->') != 1:
        sys.exit('%s: <head> 안에 <!--@app-->가 하나 있어야 함' % name)
    if name != 'Main':
        # 화면을 CSS zoom으로 폰 폭에 맞추므로 vw/vh가 두 번 커짐 → 확대 전 크기(--vw, --vh: head.html)로 계산
        s = re.sub(r'(?<![\w.#$-])(\d+(?:\.\d+)?)v([wh])\b',
                   lambda m: 'calc(var(--v%s,1v%s)*%s)' % (m[2], m[2], m[1]), s)
    s = s.replace('width:390px;height:844px;', 'width:390px;height:var(--app-h,844px);', 1)
    scripts = ''.join('<script src="%s.js"></script>' % f for f in COMMON + SCREENS[name] + ['support'])
    s = s.replace('<!--@app-->', head.replace('__SCRIPTS__', scripts), 1)
    s = s.replace('/_blob/', '_blob/')

    # 틀(<x-dc>)을 글로 감싸 둠: 엔진이 그리기 전에 브라우저가 "{{ x }}" 그림 주소를 받으러 가지 않게
    i, j = s.find('<x-dc>'), s.rfind('</x-dc>')
    inner = s[i + 6:j]
    if i < 0 or j < 0 or '</script' in inner.lower() or '<!--' in inner:
        sys.exit('%s: <x-dc> 틀을 감쌀 수 없음' % name)
    boot = ('<script>(function(){var s=document.getElementById("hl-tpl"),x=document.querySelector("x-dc"),t=s.textContent;'
            'Object.defineProperty(x,"innerHTML",{get:function(){return t},configurable:true});'
            'window.__resources=window.__resources||{};})();</script>')
    s = s[:i] + '<script type="text/plain" id="hl-tpl">' + inner + '</script><x-dc></x-dc>' + boot + s[j + 7:]
    k = s.rindex('</body>')
    s = s[:k] + '<i id="hl-end" hidden></i>' + s[k:]
    return s.replace('__HL_VER__', version)


def cafe():
    """카페 · 연구소 화면: 엔진 없이 도는 한 장짜리. /*@data 이름*/null 자리에 자료를 넣는다."""
    return re.sub(r'/\*@data ([\w/-]+)\*/null', lambda m: compact(data(m[1])), read(SRC, 'screens', 'Cafe.dc.html'))


def pack_images():
    """assets/opt의 그림 · 글꼴을 묶음 몇 개로. 설치 때 한 번에 받고, 서비스 워커가 풀어 둔다."""
    kinds = json.loads(read(ASSETS, 'meta.json'))
    folder = os.path.join(ASSETS, 'opt')
    packs, sizes = [[] for _ in range(PACKS)], [0] * PACKS
    for f in sorted(kinds, key=lambda f: (-os.path.getsize(os.path.join(folder, f)), f)):
        i = sizes.index(min(sizes))
        packs[i].append(f)
        sizes[i] += os.path.getsize(os.path.join(folder, f))
    index, digest = {'packs': []}, hashlib.sha1()
    os.makedirs(os.path.join(OUT, 'packs'))
    for n, names in enumerate(packs, 1):
        body, items = bytearray(), []
        for f in sorted(names):
            with open(os.path.join(folder, f), 'rb') as fh:
                d = fh.read()
            items.append({'id': f, 'o': len(body), 'n': len(d), 't': kinds[f]})
            body += d
        digest.update(body)
        file = 'assets-%d.bin' % n
        with open(os.path.join(OUT, 'packs', file), 'wb') as fh:
            fh.write(body)
        index['packs'].append({'file': file, 'items': items})
    write('packs/index.json', compact(index))
    return digest.hexdigest()[:10], [p['file'] for p in index['packs']], sum(sizes)


def git_rev():
    r = subprocess.run(['git', 'rev-parse', '--short=7', 'HEAD'], cwd=ROOT, text=True, capture_output=True)
    return r.stdout.strip() or 'local'


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--channel', choices=['test', 'prod'], default='test')
    ap.add_argument('--version', help='APP_VERSION을 직접 정함')
    a = ap.parse_args()
    version = a.version or datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%d.%H%M') + '-' + git_rev()
    config = json.loads(read(SRC, 'config.json'))[a.channel]
    if os.environ.get('HL_FORCE_AUTH') == '1':  # 동기화 시험(sync-e2e.js)만: 가짜 서버로 로그인 코드를 돌려 봄
        config['authEnabled'] = True

    shutil.rmtree(os.path.dirname(OUT), ignore_errors=True)
    os.makedirs(OUT)

    # 화면
    head = read(SRC, 'shell', 'head.html').strip()
    for name in SCREENS:
        write(name + '.dc.html', screen(name, version, head))
    write('Cafe.dc.html', cafe())

    # 스크립트와 자료
    for f in sorted(os.listdir(os.path.join(SRC, 'shared'))):
        shutil.copy(os.path.join(SRC, 'shared', f), OUT)
    for f, (global_name, source) in DATA_FILES.items():
        write(f + '.js', data_script(global_name, source))
    for f in os.listdir(os.path.join(SRC, 'static')):
        shutil.copy(os.path.join(SRC, 'static', f), OUT)

    # 앱 껍데기
    index = read(SRC, 'shell', 'index.html').replace('__HL_VER__', version)
    if a.channel == 'prod':
        index, n = re.subn(r'<!--TEST-ONLY-->.*?<!--/TEST-ONLY-->', '', index, flags=re.S)
        if not n:
            sys.exit('index.html에 TEST-ONLY 칸이 없음')
    write('index.html', index)
    write('hl-core.js', read(SRC, 'shell', 'hl-core.js').replace('__HL_VER__', version)
          .replace('__HL_CHANNEL__', a.channel).replace('__HL_CFG__', json.dumps(config)))
    for f in ('shell.js', 'install.js'):
        write(f, read(SRC, 'shell', f))

    # 앱 밖에서 여는 쪽
    for f in ['delete-account.html'] + (['demo.html'] if a.channel == 'test' else []):
        write(f, read(SRC, 'pages', f).replace('__HL_CFG__', json.dumps(config)))
    if a.channel == 'test':  # 단어 비: 사장님 확인 전이라 시험 앱에만
        subprocess.check_call([sys.executable, os.path.join(SRC, 'rain', 'build_rain.py'), '--app', OUT])

    # 그림 묶음 · 소리 · 서비스 워커
    pack_version, pack_files, pack_bytes = pack_images()
    shutil.copytree(os.path.join(ASSETS, 'media'), os.path.join(OUT, 'media'))
    saved = [''] + sorted(f for f in os.listdir(OUT)
                          if f.endswith(('.js', '.png', '.webmanifest', '.dc.html')) or f == 'index.html')
    write('sw.js', read(SRC, 'shell', 'sw.js').replace('__PACK_VER__', pack_version).replace('__HL_VER__', version)
          .replace('__PACKS__', json.dumps(pack_files)).replace('__FILES__', json.dumps(saved)))
    write('version.json', json.dumps({'version': version, 'channel': a.channel}))
    write('.nojekyll', '')
    print('built %s %s -> .build/out (그림 묶음 %.1f MB)' % (a.channel, version, pack_bytes / 1048576))


if __name__ == '__main__':
    main()
