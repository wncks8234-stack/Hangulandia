"""media/ 파일(소리 · 카페 · 탐험 그림 · 음악 · 영상)을 큰 묶음 몇십 개로. 시작 화면에서 미리 받아 두는 것 (2026-12-27 사장님).

묶음 c = 모두(공통 + 씨앗), s = 새싹에서만, g = 꽃잎에서만. 레벨을 잘못 나눠도 괜찮음: 묶음에 없는 것은 쓸 때 하나씩 받는다.
차례(o)는 학생이 먼저 가는 곳부터. 이름 = 내용이라 바뀐 묶음만 다시 받는다.
"""
import hashlib
import json
import os
import re

MIN, MAX = 900_000, 2_600_000
LV = ('LH', 'SS', 'GE')
BOOK_LV = {'ss': 'SS', 'ge': 'GE'}
key = lambda t: re.sub(r'[\u2060\u200b\u00a0\s.,!~…·:;\'"“”‘’「」()\[\]?+]|<[^>]*>|\\u2060|\\n', '', t)


def place(name):
    """먼저 갈 곳부터: 홈 · 텃밭 → 맵 → 카페 → 탐험 → 소리 → 음악 → 영상"""
    if name.endswith('.mp4'):
        return 7
    if name.endswith('.m4a'):
        return 6
    head = name.split('-')[0]
    if head in ('vs', 'vn'):
        return 4
    if head == 'ss':
        return 5
    if head in ('act', 'ep', 'tk'):
        return 3
    if head == 'cf':
        return 2
    if head in ('jr', 'camp', 'film', 'lp', 'lc', 'vw', 'vil', 'trip', 'end'):
        return 1
    return 0


def voice_levels(src, page):
    """녹음 번호 → 레벨. 가장 낮은 레벨의 책 · 문제 · 이야기에서 찾은 곳. 활용한 말(못생길 거예요)은 그 낱말의 레벨로."""
    j = lambda f: json.load(open(os.path.join(src, 'data', 'quiz', f), encoding='utf-8'))
    dump = lambda x: json.dumps(x, ensure_ascii=False)
    words, text = j('words.json'), {}
    for c in LV:
        text[c] = dump(words[c])
    i = page.index('{', page.index('bookData0() {') + len('bookData0() {'))
    books, _ = json.JSONDecoder().raw_decode(page[i:])
    for k, v in books.get('BK', books).items():
        text[BOOK_LV.get(k[:2], 'LH')] += dump(v)
    for q in j('questions.json'):
        text[q.get('lv') or q.get('l')] += dump(q)
    trek = open(os.path.join(src, 'shared', 'trek.js'), encoding='utf-8').read()
    cut = trek.index('const SPROUT')
    text['LH'] += trek[:cut]
    text['SS'] += trek[cut:] + open(os.path.join(src, 'shared', 'trek-ss.js'), encoding='utf-8').read()
    text['GE'] += open(os.path.join(src, 'shared', 'trek-ge.js'), encoding='utf-8').read()
    flat = {c: key(t) for c, t in text.items()}
    stem = {}
    for c in reversed(LV):
        for w in re.findall(r'"([가-힣][가-힣 ]*)"', dump(words[c])):
            w = w.replace(' ', '')
            x = w[:-1] if len(w) > 2 and w.endswith('다') else w
            stem[x] = 'LH' if c == 'LH' or stem.get(x, c) != c else c

    def level(t):
        k = key(t)
        if not k:
            return 'LH'
        if k in flat['LH'] or k in flat['SS'] and k in flat['GE']:  # 새싹과 꽃잎이 같이 쓰는 말은 모두에게
            return 'LH'
        for c in LV:
            if k in flat[c]:
                return c
        best = 'LH'
        for w in re.findall('[가-힣]+', t):
            hit = next((stem[w[:n]] for n in range(len(w), 1, -1) if w[:n] in stem), 'LH')
            best = max(best, hit, key=LV.index)
        return best
    out = {}
    for pre, f in (('ss-', 'voice-sentences.json'), ('vs-', 'voice-words.json')):
        for t, n in j(f).items():
            out[pre + n] = level(t)
            if pre == 'vs-':
                out['vn-' + n] = out[pre + n]
    return out


def groups(src, page, names):
    """새싹 산(jr-p)과 캠프 집(camp)은 어느 레벨에서나 보여서 c. 나눴다가 다른 레벨 화면에서 늦게 뜬 것(2026-12-27 점검)"""
    voice = voice_levels(src, page)
    read = lambda f: open(os.path.join(src, 'shared', f), encoding='utf-8').read()
    ss, ge, base = read('trek-ss.js'), read('trek-ge.js'), read('trek.js')
    used = lambda text, s: re.search(r"['\"`]" + re.escape(s) + r"['\"`-]", text) is not None
    out = {}
    for name in names:
        body = name.rsplit('.', 1)[0]
        g = {'SS': 's', 'GE': 'g'}.get(voice.get(body), 'c')
        head, _, rest = body.partition('-')
        if head == 'tk' and rest.startswith('g-') or head == 'jr' and rest.startswith('g-') and rest != 'g-basket':  # 바구니는 모든 레벨의 맵에
            g = 'g'
        elif head in ('act', 'ep'):
            s = re.sub(r'-\d+$', '', rest)
            a, b = used(ss, rest) or used(ss, s), used(ge, rest) or used(ge, s)
            if not (used(base, rest) or used(base, s)) and a != b:
                g = 's' if a else 'g'
        out[name] = g
    return out


def pack(media, out, src, page):
    # 영상(mp4)은 묶음에 넣지 않음: 볼 때가 되면 껍데기(shell.js filmWarm)가 받아 두었다가 다 보면 지움 (2026-12-31 사장님)
    names = sorted(f for f in os.listdir(media) if re.search(r'\.(webp|png|jpg|svg|mp3|m4a|woff2?)$', f))
    group = groups(src, page, names)
    index, size = [], {}
    os.makedirs(out, exist_ok=True)

    def save(g, o, body, items):
        file = 'm-%s.bin' % hashlib.sha1(body).hexdigest()[:12]
        with open(os.path.join(out, file), 'wb') as fh:
            fh.write(body)
        index.append({'f': file, 'g': g, 'o': o, 'n': len(body), 'i': items})
        size[g] = size.get(g, 0) + len(body)

    for g in 'csg':
        for o in range(8):
            body, items = bytearray(), []
            for f in names:
                if group[f] != g or place(f) != o:
                    continue
                with open(os.path.join(media, f), 'rb') as fh:
                    d = fh.read()
                body += d
                items += [f, len(d)]
                # 자르는 자리를 이름으로 정함: 가운데에 파일이 하나 늘어도 뒤 묶음들이 모두 바뀌지 않게
                if len(body) >= MAX or len(body) >= MIN and hashlib.sha1(f.encode()).digest()[0] % 4 == 0:
                    save(g, o, body, items)
                    body, items = bytearray(), []
            if items:
                save(g, o, body, items)
    text = json.dumps({'packs': index}, ensure_ascii=False, separators=(',', ':'))
    with open(os.path.join(out, 'media.json'), 'w', encoding='utf-8') as fh:
        fh.write(text)
    return hashlib.sha1(text.encode()).hexdigest()[:10], size
