#!/usr/bin/env python3
"""연구소 케이크 새 문장 70개를 앱에 넣기 (녹음이 온 뒤 한 번만).
python3 tools/lab-sentences/apply.py check          문장·조각이 맞는지만 봄
python3 tools/lab-sentences/apply.py put <mp3 폴더>  assets/media/ss-*.mp3 · Quiz.dc.html 문제 은행 · 소리 표에 넣음"""
import json, os, sys, shutil, re
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
Q = os.path.join(R, 'src', 'screens', 'Quiz.dc.html'); N0 = 2533
T = [l.rstrip('\n').split('\t') for l in open(os.path.join(H, 'new70.tsv'), encoding='utf-8') if l.strip()]
C = [l.rstrip('\n').split('|') for l in open(os.path.join(H, 'cards.txt'), encoding='utf-8') if l.strip()]
def J(c):
    P = []
    for t in c:
        if t[0] == '+' and P: P[-1] += t[1:]
        else: P.append(t)
    return ' '.join(P)
items = []; audio = []
for n, ((lv, ko, es), (ch, ds, xk, xe, bk)) in enumerate(zip(T, C, strict=True)):
    ch = ch.split(); ds = ds.split(); L, s = lv[:2], int(lv[2]); pool = 'caE' if L == 'SS' else 'caH'; c = f'nw{n+1:02d}'
    assert J(ch) == ko, (J(ch), ko)
    assert not set(ds) & set(J(ch).split()) and not set(ds) & set(ch), (ko, ds)
    items.append({'pool': pool, 'lv': L, 'l': L, 's': s, 'm': 'b', 'f': 'order', 'c': c, 'es': es, 'ch': ch, 'ds': ds, 'x': [xk, xe], 'bk': [f'{L.lower()}{s}{bk}', 1], 'i': f'{pool}-{c}'})
    audio.append((str(N0 + n), ko))
if sys.argv[1:] == ['list']:
    for i, k in audio: print(f's{i}\t{k}')
elif sys.argv[1:] == ['check']: print('ok', len(items))
else:
    src = sys.argv[2]; q = open(Q, encoding='utf-8').read()
    for i, _ in audio: assert os.path.getsize(os.path.join(src, f's{i}.mp3')) > 1000, i
    a = q.index('this._g2B = [') + len('this._g2B = '); B, e = json.JSONDecoder().raw_decode(q[a:]); have = {b['i'] for b in B}
    assert not have & {b['i'] for b in items}, '이미 들어 있음'
    q = q[:a + e - 1] + ',' + ','.join(json.dumps(b, ensure_ascii=False, separators=(',', ':')) for b in items) + q[a + e - 1:]
    a = q.index('this._auS = ') + len('this._auS = '); S, e = json.JSONDecoder().raw_decode(q[a:])
    assert not set(S.values()) & {i for i, _ in audio} and not set(S) & {k for _, k in audio}, '번호나 문장이 겹침'
    q = q[:a + e - 1] + ',' + ','.join(f'"{k}":"{i}"' for i, k in audio) + q[a + e - 1:]
    for i, _ in audio: shutil.copy(os.path.join(src, f's{i}.mp3'), os.path.join(R, 'assets', 'media', f'ss-{i}.mp3'))
    ex = os.path.join(R, 'tools', 'cafe-src', 'cafe-ex-es.json'); X = json.load(open(ex, encoding='utf-8'))
    for b in items: X.setdefault(*b['x'])
    json.dump(X, open(ex, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(Q, 'w', encoding='utf-8').write(q); print('넣음', len(items))
