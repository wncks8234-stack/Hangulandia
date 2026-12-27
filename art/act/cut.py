"""탐험(맵 에피소드) 친구들의 이어지는 동작 그림 → assets/media/act-<이름>.webp + src/shared/act.js 의 자리표(ATLAS)
   python3 art/act/cut.py <받은 그림 폴더>     원본: 맥북 Downloads/hl27-act (챗GPT에 우리 그림을 첨부해 받은 4칸 x 2줄, 파란/초록 바탕)
   한 장마다: 바탕색 지우기 → 칸마다 몸만 떼기 → 머리(윗부분)를 첫 칸과 맞춰 좌우 떨림 없애기 → 발바닥은 줄의 바닥에 맞춤 → 머리 크기로 장끼리 크기 맞춤."""
import sys, os, json, re
import numpy as np, cv2
from PIL import Image
ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else []  # 이름을 적으면 그 친구만 다시 자름
SPLIT = {'tos': 3}  # 이 줄부터는 둘째 그림(act-tos-2.webp)으로 나눔: 새싹부터 쓰는 동작
DIR = sys.argv[1] + '/'; OUT = 'assets/media/'
# 이름: [(파일, 좌우 뒤집기, 쓸 칸들, 발을 바닥에 붙일지)], 첫 장의 크기가 기준. 걷기는 오른쪽으로 걷게 뒤집음
SRC = {
  'tos': [('act-toto-talk-2', 0, range(8), 1), ('act-toto-walk-1', 0, range(8), 1), ('act-toto-act-3', 0, range(8), 0), ('act-toto-climb', 0, range(8), 1), ('act-toto-horn', 0, range(8), 1), ('act-toto-turnb', 0, range(8), 1), ('act-toto-winter', 0, range(8), 1)],
  # 새싹 1화 사슴 (12/27 15:43 사장님: "1화 만들어 보고 그 그림체를 기준으로"). 원본은 art/act/src
  'deer': [('act-deer-talk', 0, range(8), 1), ('act-deer-walk', 1, range(8), 1), ('act-deer-climb', 0, range(8), 1), ('act-deer-turnb', 0, range(8), 1)],
  # 새싹 · 꽃잎 나머지 친구 (12/27 16:19). 그 화를 만들 때 이름을 적어 자르고 act.js 의 P에 자세를 적음. 미리 앱에 넣지 않음(한 명에 0.3~0.6MB)
  'sq': [('act-squirrel-talk', 0, range(8), 1), ('act-squirrel-walk', 1, range(8), 1), ('act-squirrel-climb', 0, range(8), 1), ('act-squirrel-turnb', 0, range(8), 1)],
  'owl': [('act-owl-talk', 0, range(8), 1), ('act-owl-walk', 1, range(8), 1), ('act-owl-climb', 0, range(8), 1), ('act-owl-turnb', 0, range(8), 1)],
  'blue': [('act-bluebird-talk', 0, range(8), 0), ('act-bluebird-fly', 0, range(8), 0)],
  'bear': [('act-bear-talk', 0, range(8), 1), ('act-bear-walk', 1, range(8), 1), ('act-bear-climb', 0, range(8), 1), ('act-bear-turnb', 0, range(8), 1)],
  'neo': [('act-neoguri-talk', 0, range(8), 1), ('act-neoguri-walk', 1, range(8), 1)],
  'goat': [('act-goat-talk', 0, range(8), 1), ('act-goat-walk', 1, range(8), 1), ('act-goat-climb', 0, range(8), 1), ('act-goat-turnb', 0, range(8), 1)],
  'maru': [('act-maru-talk', 0, range(8), 1), ('act-maru-walk', 1, range(8), 1), ('act-maru-act', 0, range(8), 0)],
  'flo': [('act-florist-talk', 0, range(8), 1)],
  'ferry': [('act-ferry-talk', 0, range(8), 1)],
  'kid': [('act-kid-talk', 0, range(8), 0), ('act-kid-walk', 1, range(8), 1)],
  'gate': [('act-gate-talk', 0, range(8), 1), ('act-gate-walk', 1, range(8), 1)],
  'lamp': [('act-lamp-talk', 0, range(8), 1)],
  'baby': [('act-baby-talk', 0, range(8), 1)],
  'fox': [('act-fox-talk-2', 0, range(8), 1), ('act-fox-walk-1', 1, range(8), 1), ('act-fox-act-3', 0, range(8), 0), ('act-fox-turn', 0, range(1, 7), 1)],
  # 코끼리: 서 있기 4 · 돌아서기 6 · 걷기 8 · 자다가 앉기 8 · 일어서기 8 (12/27 12:52 사장님: "코끼리 움직임 어색함" → 사이 동작을 채움)
  'el': [('act-elephant-wake-2', 0, [4, 5, 6, 7], 1), ('act-el-turn', 0, range(1, 7), 1), ('act-elephant-walk2-3', 1, range(8), 1), ('act-el-up1', 0, range(8), 1), ('act-el-up2', 0, range(8), 1)],
  'bird': [('act-bird-1', 0, [4, 5, 6, 7], 1), ('act-bird-1', 0, [0, 1, 2, 3], 0)],
  # 까치가 나는 장은 가위 때문에 머리 비교가 안 맞아서 크기를 적어 둠
  'mag': [('act-magpie-1', 0, [4, 5, 6, 7], 1), ('act-magpie-1', 0, [0, 1, 2, 3], 0)],
  'hen': [('act-hen-1', 0, [1, 2, 3, 0, 4, 5, 6, 7], 1), ('act-hen-walk', 1, range(8), 1), ('act-hen-turn', 0, range(1, 7), 1)],
  'ex': [('act-ex-0', 0, range(8), 1)],
}
def key(p):
    """바탕색과의 거리로 투명도, 가장자리에 묻은 바탕색은 빼 줌"""
    a = cv2.imread(p)[..., ::-1].astype('float32'); H, W = a.shape[:2]
    m = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3), a[H//2-8:H//2+8].reshape(-1, 3)]); bg = np.median(m, 0)
    # 바탕이 살짝 번지므로 넓게 흐린 바탕색을 만들어 비교
    d0 = np.abs(a - bg).max(2); w = (d0 < 40).astype('float32'); k = (0, 0); b = np.dstack([cv2.GaussianBlur(a[..., i] * w, k, 40) for i in range(3)]) / (cv2.GaussianBlur(w, k, 40)[..., None] + 1e-4)
    d = np.sqrt(((a - b) ** 2).sum(2)); al = np.clip((d - 16) / 74, 0, 1)
    sure = (d < 26).astype('uint8'); n, lab, st, _ = cv2.connectedComponentsWithStats(sure, connectivity=4)  # 바깥과 이어진 바탕만 지움 + 다리 · 팔 사이의 큰 바탕
    keep = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 5]); near = cv2.dilate(keep.astype('uint8'), np.ones((7, 7))) > 0; al = np.where(near, al, 1.0)
    c = (a - b * (1 - al[..., None])) / np.maximum(al[..., None], .08); return np.dstack([np.clip(c, 0, 255), al * 255]).astype('uint8')
def cells(p):
    """몸 덩어리 8개를 줄 · 칸 순서로"""
    q = key(p); m = (q[..., 3] > 90).astype('uint8'); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))); n, lab, st, ce = cv2.connectedComponentsWithStats(m); H, W = m.shape
    big = sorted([i for i in range(1, n) if st[i, 4] > 9000], key=lambda i: (ce[i][1] > H / 2, ce[i][0])); assert len(big) == 8, (p, len(big))
    out = []
    for i in big:
        x, y, w, h = st[i, :4]; mk = cv2.dilate((lab == i).astype('uint8'), np.ones((5, 5))); r = q.copy(); r[..., 3] = r[..., 3] * mk
        for j in range(1, n):  # 몸에서 떨어진 작은 조각(가위 끝 등)도 같이
            if j not in big and st[j, 4] > 40 and x - 20 < ce[j][0] < x + w + 20 and y - 20 < ce[j][1] < y + h + 20: r[..., 3] = np.maximum(r[..., 3], q[..., 3] * (lab == j))
        out.append((r, x, y, w, h))
    base = [max(o[2] + o[4] for o in out[:4]), max(o[2] + o[4] for o in out[4:])]
    return [(r, x, y, w, h, base[k // 4]) for k, (r, x, y, w, h) in enumerate(out)]
def gray(im): a = im[..., 3:4] / 255.; return cv2.cvtColor((im[..., :3] * a + 128 * (1 - a)).astype('uint8'), cv2.COLOR_RGB2GRAY)
P = 260
def feet(q): x0, y0, x1, y1 = bbox(q); return np.where(q[int(y1 - (y1 - y0) * .1):y1, :, 3] > 60)[1].mean() - P
def crop(c, cx=None):  # 몸을 가운데 둔 넉넉한 네모. 기준점 = (몸 가운데 x, 줄의 바닥 y)
    r, x, y, w, h, base = c; cx = x + w // 2 if cx is None else cx; q = np.zeros((2*P + 60, 2*P, 4), 'uint8'); H, W = r.shape[:2]
    X0, Y0 = cx - P, base - 2*P; sx0, sy0, sx1, sy1 = max(0, X0), max(0, Y0), min(W, X0 + 2*P), min(H, Y0 + 2*P + 60); q[sy0-Y0:sy1-Y0, sx0-X0:sx1-X0] = r[sy0:sy1, sx0:sx1]; return q
def bbox(q): ys, xs = np.where(q[..., 3] > 60); return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def head(q, f=.42): x0, y0, x1, y1 = bbox(q); return x0, y0, x1, int(y0 + (y1 - y0) * f)
def match(ref, box, q, scales):
    """ref의 머리를 q에서 찾음: (점수, 크기, dx, dy)"""
    x0, y0, x1, y1 = box; T = gray(ref)[y0:y1, x0:x1]; best = (-1,)
    for s in scales:
        g = cv2.resize(gray(q), None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        if g.shape[0] < T.shape[0] or g.shape[1] < T.shape[1]: continue
        R = cv2.matchTemplate(g, T, cv2.TM_CCOEFF_NORMED); _, v, _, l = cv2.minMaxLoc(R)
        if v > best[0]: best = (v, s, l[0] - x0, l[1] - y0)
    return best
atlas = {}
for name, L in SRC.items():
    if ONLY and name not in ONLY: continue
    fr = []; ref = None; up2 = None
    for si, (f, flip, idx, foot) in enumerate(L):
        p = DIR + f + '.png'
        if not os.path.exists(p): print('없음', p); continue
        C0 = cells(p); mode = 'grid' if '-up' in f else 'feet' if '-turn' in f else 'back' if '-climb' in f else ''; C = [crop(C0[i], (i % 4 * 384 + 192) if mode == 'grid' else None) for i in idx]
        if flip: C = [c[:, ::-1].copy() for c in C]
        if ref is None: ref = C[0]; rb = head(ref); sc = 1.0; first = C[0]; mb = rb
        else:  # 이 장의 첫 칸으로 크기 맞추기(뒤집힌 장은 뒤집어 비교)
            t = C[0][:, ::-1] if flip else C[0]; b = match(ref, rb, t, np.arange(.8, 1.26, .01)); sc = {'act-magpie-1': 1.06, 'act-toto-walk-1': 1.02}.get(f) or (b[1] if b[0] > .55 else (bbox(ref)[3] - bbox(ref)[1]) / (bbox(C[0])[3] - bbox(C[0])[1])); print(name, f, 'scale %.2f 점수 %.2f' % (sc, b[0]))
            if mode == 'back': sc = (bbox(ref)[3] - bbox(ref)[1]) / (bbox(C[0])[3] - bbox(C[0])[1])  # 뒷모습은 얼굴이 없어 키로 맞춤
            first = C[0]; mb = head(first)
        if mode == 'grid':  # 칸마다 자리가 맞춰진 연속 동작: 한 장을 통째로 옮김. 일어선 마지막 칸 = 서 있는 그림, 앉은 마지막 칸 = 일어서기 첫 칸
            if f.endswith('up2') or not up2: t = crop(cells(DIR + 'act-el-up2.png')[7], 3 * 384 + 192); b = match(ref, rb, t, np.arange(.85, 1.2, .01)); up2 = (b[1], (b[2] + P) / b[1] - P)
            sc, gdx = up2
            if f.endswith('up1'): a = crop(cells(DIR + 'act-el-up2.png')[0], 192); b = match(a, bbox(a), np.pad(C[7], ((40, 40), (40, 40), (0, 0))), np.arange(.94, 1.07, .01)); gdx = gdx / b[1] + ((b[2] + P) / b[1] - P - 40); sc = sc * b[1]; print('up1 → up2', b, gdx)
        for i, c in enumerate(C):
            if mode == 'grid': v = (1,); dx = gdx
            elif mode == 'feet': v = (1,); dx = feet(c) - feet(ref) / sc
            elif flip or si == 0 or mode == 'back': v = match(first, mb, c, [1.0]); dx = v[2] if v[0] > .5 else 0
            else: v = match(ref, rb, c, [sc]); dx = (v[2] + P) / sc - P if v[0] > .5 else 0  # 서 있는 기준 그림의 머리 자리에 맞춤
            x0, y0, x1, y1 = bbox(c); dy = (2*P - y1) if foot else 0
            M = np.float32([[sc, 0, P - (P + dx) * sc], [0, sc, 2*P - (2*P - dy) * sc]]); c = cv2.warpAffine(np.dstack([c[..., :3] * (c[..., 3:4] / 255.), c[..., 3]]).astype('float32'), M, (2*P, 2*P + 60), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_CUBIC)
            al = np.clip(c[..., 3:4], 0, 255); c = np.dstack([np.clip(c[..., :3] / np.maximum(al / 255., .02), 0, 255), al]).astype('uint8'); fr.append(c)

    if name == 'bear' and len(fr) > 24:  # 서 있는 네 칸의 발을 붕대 감은 발로(곰이 일어서는 것은 5-3에서 붕대를 감은 다음뿐)
        x0, y0, x1, y1 = bbox(fr[24]); cut = int(y1 - (y1 - y0) * .125)
        for i in range(4): fr[i] = fr[i].copy(); fr[i][cut:] = fr[24][cut:]
    WK = {'fox': (8, 29), 'el': (10, 9), 'hen': (8, 21)}.get(name)  # (걷기 첫 칸, 다 돌아선 칸): 머리 자리를 맞춰 첫걸음에 튀지 않게
    if WK and len(fr) > max(WK):
        t = fr[WK[1]]; v = match(t, head(t), fr[WK[0]], [1.0]); print(name, '걷기 옮김', v)
        if v[0] > .5: fr[WK[0]:WK[0]+8] = [np.roll(c, -v[2], 1) for c in fr[WK[0]:WK[0]+8]]
    B = np.array([bbox(c) for c in fr]); s0 = bbox(fr[0]); x0, y0, x1, y1 = B[:, 0].min() - 3, B[:, 1].min() - 3, B[:, 2].max() + 3, B[:, 3].max() + 3; cw, ch = x1 - x0, y1 - y0; cols = 8; rows = (len(fr) + 7) // 8
    A = np.zeros((rows * ch, cols * cw, 4), 'uint8')
    for i, c in enumerate(fr): r, k = divmod(i, 8); A[r*ch:(r+1)*ch, k*cw:(k+1)*cw] = c[y0:y1, x0:x1]
    sp = SPLIT.get(name, rows); Image.fromarray(A[:sp * ch]).save(OUT + f'act-{name}.webp', quality=86, method=6, alpha_quality=90)
    if sp < rows: Image.fromarray(A[sp * ch:]).save(OUT + f'act-{name}-2.webp', quality=86, method=6, alpha_quality=90)
    w, h = s0[2] - s0[0], s0[3] - s0[1]; atlas[name] = [round(float(v), 4) for v in (cw / w, ch / w, (s0[0] - x0) / w, (y1 - s0[3]) / w, h / w)] + [int(sp)] + ([int(rows - sp)] if sp < rows else []); print(name, len(fr), (cw, ch), A.shape, os.path.getsize(OUT + f'act-{name}.webp') // 1024, 'KB')
js = 'src/shared/act.js'
if os.path.exists(js):
    s = open(js).read(); old = json.loads(re.search(r'const ATLAS = (\{.*?\});', s).group(1)); old.update(atlas); atlas = old; s = re.sub(r'const ATLAS = \{.*?\};', 'const ATLAS = ' + json.dumps(atlas) + ';', s, count=1); open(js, 'w').write(s)
print(json.dumps(atlas))
# 자른 뒤 남은 바탕색 점(마루 귀 끝의 분홍, 문지기 열쇠 구멍의 파랑)을 지움
if not ONLY or {'maru', 'gate'} & set(ONLY):
    for nm in ('maru', 'gate'):
        p = OUT + f'act-{nm}.webp'; a = np.array(Image.open(p).convert('RGBA')); r, g, b = [a[..., i].astype(int) for i in range(3)]
        if nm == 'maru': m = (r > 200) & (g < 130) & (b > 130)
        else: cw = a.shape[1] // 8; z = np.zeros(r.shape, bool); z[245:330, 6*cw:6*cw+74] = 1; m = z & (b > r + 15) & (g > r + 15)
        a[m, 3] = 0; Image.fromarray(a).save(p, quality=86, method=6, alpha_quality=90)
