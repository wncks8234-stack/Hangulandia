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
import media_packs

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ROOT, '.build', 'out')

# 화면마다 읽는 스크립트(순서대로). support.js(화면 엔진)는 언제나 마지막
COMMON = ['lap', 'mission', 'motion', 'data-voice', 'voice', 'common', 'tour', 'onb']
SCREENS = {
    'Main': ['vgrp', 'plan', 'balance', 'water', 'daydone', 'grow', 'levelup', 'nudge', 'recall', 'replant', 'film', 'keyboard', 'data-words'],
    'Mapa': ['film', 'act', 'trek-es', 'trek', 'trek-ss', 'trek-ge', 'heroes', 'shelf', 'live', 'recall'],
    'Quiz': ['vgrp', 'write', 'farm', 'keyboard', 'data-words', 'data-questions'],
    'Carta': ['keyboard', 'nudge'],
    'Nivel': ['replant', 'nudge'],
}
# 여러 화면이 함께 읽는 자료: 파일 이름 → (전역 이름, 자료)
DATA_FILES = {
    'data-words': ('HL_WORDS', 'quiz/words'),
    'data-questions': ('HL_QUESTIONS', 'quiz/questions'),
    'data-voice': ('HL_VOICE', {'words': 'quiz/voice-words', 'sentences': 'quiz/voice-sentences', 'pending': 'quiz/voice-pending'}),
}
PACK_SIZE = {'first': 690000, 'later': 1380000}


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


def recall_script():
    """떠올리기 · 멈춤(recall.js)이 필요할 때만 받는 문제: 비법책에서 나온 고르기 · 빈칸 · 대답 · 소리 문제(그림 문제 제외)."""
    items = []
    for q in data('quiz/questions'):
        if q['f'] not in ('pick', 'fill', 'talk', 'sound') or q.get('pic') or not q.get('bk'):
            continue
        item = {'i': q['i'], 'b': q['bk'][0], 'a': q['ask'], 'p': q.get('p') or q.get('t') or q.get('ln') or q.get('w') or '', 'o': q['o'], 'x': q['x']}
        if q.get('h') and q['f'] == 'fill':
            item['h'] = q['h']
        if q.get('sc'):  # 대답 문제의 상황 [한국어, 스페인어]
            item['h'] = q['sc']
        items.append(item)
    return 'window.HL_RECALL=JSON.parse(%s);\n' % json.dumps(compact(items), ensure_ascii=False)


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


def picture_groups(kinds):
    """그림을 언제 받을지. 0 = 첫 실행에 기다리는 것(기본 + 씨앗), m = 씨앗 비법책, s = 새싹 단어 · 비법책, g = 꽃잎 단어 · 비법책: 로그인 뒤 시작 화면에서, 자기 레벨 것만(sw.js get).
    x = 부를 때만(노래 webm: mp4를 못 푸는 기기). 다른 화면에서도 쓰는 그림은 늘 0."""
    def ids(text):
        return [i for i in dict.fromkeys(re.findall('[0-9a-f]{32}', text)) if i in kinds]
    words = data('quiz/words')
    books = ''
    keep = set(ids(compact(words['LH'])))
    for f in sorted(os.listdir(OUT)):
        if f.startswith('data-words') or not f.endswith(('.js', '.html')):
            continue
        text = read(OUT, f)
        if f == 'Mapa.dc.html':
            i = text.index('{', text.index('bookData0() {') + len('bookData0() {'))
            _, n = json.JSONDecoder().raw_decode(text[i:])
            books, text = text[i:i + n], text[:i] + text[i + n:]
        keep.update(ids(text))
    group = {}
    book = json.loads(books)
    book = book.get('BK', book)
    part = lambda p: ids(compact([v for k, v in book.items() if (k[:2] if k[:2] in ('ss', 'ge') else '') == p]))
    for g, names in (('m', part('') + [f for f in ids(books) if f not in part('ss') + part('ge')]), ('s', part('ss') + ids(compact(words['SS']))), ('g', part('ge') + ids(compact(words['GE'])))):
        for f in names:
            if f not in keep:
                group[f] = 'm' if group.get(f, g) != g else g  # 새싹과 꽃잎이 같이 쓰는 그림은 모두에게(꽃잎부터 시작한 학생은 새싹 묶음을 안 받음)
    for c in ('SS', 'GE'):  # 단어 화면은 모든 레벨의 묶음을 보여 줌: 묶음 표지(첫 낱말 그림)는 모두에게
        for b in words[c]:
            f = b[5][0][4]
            if group.get(f):
                group[f] = 'm'
    group.update({f: 'x' for f, kind in kinds.items() if kind == 'video/webm'})
    return group


def pack_images():
    """assets/opt의 그림 · 글꼴을 작은 묶음으로. 서비스 워커가 풀어 두고, 끊겨도 받은 묶음은 다시 받지 않는다."""
    kinds = json.loads(read(ASSETS, 'meta.json'))
    folder = os.path.join(ASSETS, 'opt')
    group = picture_groups(kinds)
    order = {f: n for n, f in enumerate(group)}
    index, size = {'packs': []}, {}
    os.makedirs(os.path.join(OUT, 'packs'))

    def save(g, items, body):
        file = 'p-%s.bin' % hashlib.sha1(body).hexdigest()[:12]  # 이름 = 내용: 옛 앱이 새 묶음을 잘못 잘라 쓰는 일이 없게
        with open(os.path.join(OUT, 'packs', file), 'wb') as fh:
            fh.write(body)
        index['packs'].append({'file': file, 'g': g, 'n': len(body), 'items': items})
        size[g] = size.get(g, 0) + len(body)

    for g in '0msgx':
        limit = PACK_SIZE['first' if g == '0' else 'later']
        body, items = bytearray(), []
        for f in sorted((f for f in kinds if group.get(f, '0') == g), key=lambda f: (order.get(f, 0), f)):
            with open(os.path.join(folder, f), 'rb') as fh:
                d = fh.read()
            if items and len(body) + len(d) > limit:
                save(g, items, body)
                body, items = bytearray(), []
            items.append({'id': f, 'o': len(body), 'n': len(d), 't': kinds[f]})
            body += d
        if items:
            save(g, items, body)
    text = compact(index)
    write('packs/index.json', text)
    return hashlib.sha1(text.encode()).hexdigest()[:10], size


def file_sum(name, version):
    with open(os.path.join(OUT, name), 'rb') as f:
        b = f.read()
    if name.endswith(('.html', '.js', '.webmanifest')):
        b = b.replace(version.encode(), b'__HL_VER__')
    return hashlib.sha256(b).hexdigest()[:20]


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
    write('data-recall.js', recall_script())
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
    # 관리자 서버실 앱(/ops/, 사장님 폰 홈 화면) — 2026-12-30 사장님: GitHub Pages(시험판)에만, Cloudflare(학생용)에는 넣지 않음
    if a.channel == 'test':
        os.makedirs(os.path.join(OUT, 'ops'))
        for f in sorted(os.listdir(os.path.join(SRC, 'ops'))):
            if f.endswith(('.html', '.js', '.webmanifest')):
                write('ops/' + f, read(SRC, 'ops', f).replace('__HL_CFG__', json.dumps(config)).replace('__HL_VER__', version))
            else:
                shutil.copy(os.path.join(SRC, 'ops', f), os.path.join(OUT, 'ops', f))
    # 단어 비: 묶음 퀴즈
    subprocess.check_call([sys.executable, os.path.join(SRC, 'rain', 'build_rain.py'), '--app', OUT])

    # 그림 묶음 · 소리 · 서비스 워커
    pack_version, pack_size = pack_images()
    shutil.copytree(os.path.join(ASSETS, 'media'), os.path.join(OUT, 'media'))
    media_version, media_size = media_packs.pack(os.path.join(ASSETS, 'media'), os.path.join(OUT, 'packs'), SRC, read(OUT, 'Mapa.dc.html'))
    saved = [''] + sorted(f for f in os.listdir(OUT)
                          if f.endswith(('.js', '.png', '.webmanifest', '.dc.html')) or f == 'index.html')
    # 파일마다 내용의 지문(판 번호는 빼고): 업데이트 때 안 바뀐 파일은 다시 받지 않게(sw.js keep)
    saved = {f: file_sum(f or 'index.html', version) for f in saved}
    write('sw.js', read(SRC, 'shell', 'sw.js').replace('__PACK_VER__', pack_version).replace('__MEDIA_VER__', media_version).replace('__HL_VER__', version)
          .replace('__FILES__', json.dumps(saved)))
    write('version.json', json.dumps({'version': version, 'channel': a.channel}))
    write('.nojekyll', '')
    print('built %s %s -> .build/out (그림 묶음 %.1f MB, 첫 실행 %.1f MB)' % (a.channel, version, sum(pack_size.values()) / 1048576, pack_size['0'] / 1048576))
    print('미리 받기: ' + ' · '.join('%s %.1f MB' % (n, (sum(media_size.get(x, 0) for x in m) + sum(pack_size.get(x, 0) for x in p)) / 1048576)
                                 for n, m, p in (('공통 + 씨앗', 'c', '0m'), ('새싹', 's', 's'), ('꽃잎', 'g', 'g'))))


if __name__ == '__main__':
    main()
