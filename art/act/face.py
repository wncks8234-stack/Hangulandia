"""말할 때 입 · 깜빡일 때 눈만 따로 오린 작은 그림 한 장(assets/media/act-face.webp)과 자리 표(src/shared/act.js의 FACE). 2026-12-31 15:00 사장님 "토끼가 입 모양 움직일 때 심하게 깜빡여요"
전에는 말할 때마다 온몸 그림이 통째로 바뀌어 몸이 조금씩 떨리고, 아이폰은 큰 그림을 다시 그리느라 번쩍였음 → 몸은 그대로 두고 얼굴 조각만 겹침.
동작 그림(act-*.webp)을 새로 만들면 다시 돌리기: python3 art/act/face.py"""
import json, os, re
from PIL import Image
import numpy as np
from scipy import ndimage as nd
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); J = R + '/src/shared/act.js'; M = R + '/assets/media/'
s = open(J, encoding='utf-8').read(); A = json.loads(re.search(r'const ATLAS = (\{.*?\});', s).group(1)); blk = s[s.index('const P = {'):s.index('const CSS')]
MOUTH = {'bird': (146, 158), 'hen': (142, 176)}  # 날개까지 바뀌는 친구는 부리 자리를 손으로 적음
def fr(im, rows, i):
    w, h = im.width / 8, im.height / rows; x, y = round(i % 8 * w), round(i // 8 * h); return np.asarray(im.crop((x, y, x + int(w), y + int(h)))).astype(float)
pre = lambda a: a[..., :3] * a[..., 3:] / 255 + np.array([120, 200, 190]) * (1 - a[..., 3:] / 255)
def align(g, f, win):
    x0, y0, x1, y1 = win; b = (1e9,)
    def t(dx, dy):
        nonlocal b
        d = np.abs(nd.shift(g, (dy, dx, 0), order=1, mode='nearest') - f).max(2); v = np.minimum(d[y0:y1, x0:x1], 60).mean()
        if v < b[0]: b = (v, dx, dy, d)
    for dy in range(-6, 7):
        for dx in range(-6, 7): t(dx, dy)
    c = b[1:3]
    for dy in np.arange(-.75, .8, .25):
        for dx in np.arange(-.75, .8, .25): t(c[0] + dx, c[1] + dy)
    return b[1:]
T = []; pat = []
for n, a in A.items():
    im = Image.open(M + f'act-{n}.webp').convert('RGBA'); rows = a[5]; line = re.search(r'\n    ' + n + r': \{(.*)', blk).group(1) + (re.search(r'\n    ' + n + r': .*\n(      .*)', blk) or ['', ''])[1]
    for ps in re.finditer(r'(\w+): \{ f: (\d+), (\.\.\.TALK|t: \[[\d, ]+\](?:, b: \d+)?|b: \d+)', line):
        f0i, q = int(ps[2]), ps[3]; t = [2, 3] if 'TALK' in q else sorted({int(x) for x in (re.findall(r't: \[([^\]]*)', q) or [''])[0].split(',') if x.strip()} - {f0i}); b = [1] if 'TALK' in q else [int(x) for x in re.findall(r'b: (\d+)', q)]
        F = pre(fr(im, rows, f0i)); H, W = F.shape[:2]
        for f in t + b:
            G = fr(im, rows, f); g = pre(G); hand = MOUTH.get(n); win = (0, 0, W, H) if not hand else (hand[0] - 90, hand[1] - 60, hand[0] + 100, hand[1] + 45)
            dx, dy, d = align(g, F, [max(0, v) for v in win]); u = nd.uniform_filter((d > 45).astype(float), 11); lb, _ = nd.label(nd.binary_dilation(u > .42, iterations=5)); B = []
            for i, sl in enumerate(nd.find_objects(lb)):
                w = ((d > 45) & (lb == i + 1)).sum(); y, x = sl; B.append((w, x.start, y.start, x.stop, y.stop))
            if hand: # 부리 · 눈이 있는 곳만
                B = [z for z in B if z[2] > 100 and z[4] < 215 and z[1] > 65 and z[3] < 225]
                if f in t: B = [(1, hand[0] - 24, hand[1] - 32, hand[0] + 26, hand[1] + 32)]
            B.sort(reverse=True); B = B[:1 if f in t else 2]
            if not B: print('못 찾음', n, f); continue
            m = np.zeros((H, W))
            for _, x0, y0, x1, y1 in B: m[max(0, y0 - 3):y1 + 3, max(0, x0 - 3):x1 + 3] = 1
            m = np.clip(nd.gaussian_filter(m, 1.6) * 1.6 - .3, 0, 1); ys, xs = np.where(m > .004); x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
            al = np.concatenate([G[..., :3] * G[..., 3:] / 255, G[..., 3:]], 2); al = np.stack([nd.shift(al[..., c], (dy, dx), order=3, mode='nearest') for c in range(4)], 2); al = np.clip(al, 0, 255); k = np.maximum(al[..., 3:], 1) / 255
            o = np.concatenate([np.clip(al[..., :3] / k, 0, 255), al[..., 3:] * m[..., None]], 2)[y0:y1, x0:x1]
            pat.append(Image.fromarray(o.round().astype('uint8'), 'RGBA')); T.append((n, f0i, f, x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H))
SW = 1024; x = y = h = 0; at = []
for i in sorted(range(len(pat)), key=lambda i: -pat[i].height):
    p = pat[i]
    if x + p.width + 2 > SW: x = 0; y += h + 2; h = 0
    at.append((i, x, y)); x += p.width + 2; h = max(h, p.height)
SH = y + h; S = Image.new('RGBA', (SW, SH))
for i, x, y in at: S.paste(pat[i], (x, y))
S.save(M + 'act-face.webp', quality=94, method=6, exact=True); pos = {i: (x, y) for i, x, y in at}; FACE = {}
for i, (n, b, f, *r) in enumerate(T):
    p = pat[i]; FACE.setdefault(n, {})[f'{b}-{f}'] = [round(float(v) * 100, 3) for v in r] + [round(SW / p.width * 100, 2), round(SH / p.height * 100, 2), round(pos[i][0] / (SW - p.width) * 100, 3), round(pos[i][1] / max(1, SH - p.height) * 100, 3)]
line = '  const FACE = ' + json.dumps(FACE, separators=(',', ':')) + '; /* 입 · 눈 조각: 서 있는 칸-바뀔 칸 → [왼쪽, 위, 폭, 높이 %, 배경 크기 · 자리]. art/act/face.py가 만듦 */\n'
s = re.sub(r"  const FACE = .*\n", '', s); s = s.replace("  /* 자세: 칸 번호.", line + "  /* 자세: 칸 번호.", 1); open(J, 'w', encoding='utf-8').write(s); print(len(pat), S.size, os.path.getsize(M + 'act-face.webp'))
