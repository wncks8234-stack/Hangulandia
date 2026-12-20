"""1밤 그림 → assets/media/cf-*.webp (테마 2, 옷 10, 걷기 9, 깡충 6, 뽑기, 율미)"""
import sys, os, json, numpy as np, cv2
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cut_sheet import cut, contact, mask_of, alpha_from, split_row
IN = '/home/claude/art-tonight/out1/'
MED = '/home/claude/hangulandia/assets/media/'
REF = '/home/claude/hangulandia/tools/cafe-art/refs/'
Q = dict(quality=90, method=6)
report = []

def fit(im, W, H):
    k = min(W / im.width, H / im.height)
    return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)

def save(im, name):
    im.save(MED + 'cf-' + name + '.webp', **Q); report.append((name, im.size))

def groups(items, n):
    """작은 조각(반짝 선 등)을 가장 가까운 큰 그림에 붙여 n개로"""
    big = sorted(items, key=lambda t: -(t[2] - t[0]) * (t[3] - t[1]))[:n]
    big = sorted(big, key=lambda t: t[0])
    G = [[b] for b in big]
    for it in items:
        if any(it is b for b in big): continue
        cx, cy = (it[0] + it[2]) / 2, (it[1] + it[3]) / 2
        d = [max(b[0] - cx, 0, cx - b[2]) + max(b[1] - cy, 0, cy - b[3]) for b in big]
        G[int(np.argmin(d))].append(it)
    out = []
    for g in G:
        x0 = min(t[0] for t in g); y0 = min(t[1] for t in g); x1 = max(t[2] for t in g); y1 = max(t[3] for t in g)
        c = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
        for t in g: c.alpha_composite(t[4], (t[0] - x0, t[1] - y0))
        out.append((x0, y0, x1, y1, c))
    return out

# ---------- 테마 물건 13개 ----------
SL = [('k2-table-{t}', 290, 275), ('k2-chair-{t}', 192, 260), ('k2-plant-{t}', 192, 260), ('k2-lamp-{t}', 230, 400), ('k2-show-{t}', 392, 420),
      ('r-counter-{t}', 420, 292), ('r-door-{t}', 300, 420), ('r-win-{t}', 420, 420), ('r-h-{t}', 200, 300), ('r-w-{t}', 300, 300),
      ('r-kw-{t}', 360, 330), ('tp-{t}tea', 120, 130), ('cp-{t}cups', 150, 160)]
for th in ['space', 'candy']:
    it = cut(IN + th + '-items.png')
    assert len(it) == 13, (th, len(it))
    for (nm, W, H), x in zip(SL, it):
        im = x[4]
        if (nm.startswith('r-win') or nm.startswith('r-w-')) and th == 'candy':  # 창문 유리 = 투명 (하늘이 보이게)
            rgb = np.asarray(Image.open(IN + th + '-items.png').convert('RGB'))[x[1]:x[3], x[0]:x[2]]
            m = mask_of(rgb, 240, holes=4000)
            m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
            im = Image.fromarray(alpha_from(rgb, m))
        im = fit(im, W, H)
        save(im, nm.format(t=th).replace('r-kw-space', 'r-kw-screen').replace('r-kw-candy', 'r-kw-choco'))
        if nm.startswith('r-win'):
            a = np.asarray(im)[..., 3]
            # 창 안쪽(하늘 자리) 마스크: 그림 테두리 안 전체 (유리가 투명하면 하늘이 보임)
            full = cv2.morphologyEx((a > 20).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8))
            h, w = full.shape; ff = np.zeros((h + 2, w + 2), np.uint8); ff[1:-1, 1:-1] = full; mm = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(ff, mm, (0, 0), 2)
            inner = (ff[1:-1, 1:-1] != 2).astype(np.uint8) * 255
            Image.fromarray(np.dstack([np.zeros((h, w, 3), np.uint8), inner])).save(MED + f'cf-r-win-{th}-m.webp', **Q)

# ---------- 토순이 옷 3자세 + 카드 ----------
TOS = {'space-tos': 'astro', 'candy-tos': 'candy', 'outfit-taekwondo': 'tkd', 'outfit-school': 'school', 'outfit-bear-pj': 'bearpj',
       'outfit-wizard': 'wizard', 'outfit-detective': 'detective', 'outfit-soccer': 'soccer', 'outfit-poncho': 'poncho', 'outfit-painter': 'painter'}
TC = {'astro': 'space', 'candy': 'candy'}
for f, c in TOS.items():
    P = groups(cut(IN + f + '.png', min_area=300), 3)
    for (p, H), x in zip([('idle', 289), ('pour', 300), ('tray', 295)], P):
        im = x[4]; im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS); save(im, f't_{p}-{c}')
        if p == 'idle': save(im.resize((round(im.width * 168 / im.height), 168), Image.LANCZOS), 'tc-' + TC.get(c, c))

# ---------- 손님 걷기 4칸 ----------
for k in ['sq', 'duck', 'panda', 'ham', 'peng', 'fox', 'cat', 'bear', 'owl']:
    F = split_row(IN + f'walk-{k}.png', 4) if k == 'sq' else groups(cut(IN + f'walk-{k}.png', min_area=300), 4)
    h1 = (Image.open(MED + f'cf-{k}_1.webp').height + Image.open(MED + f'cf-{k}_2.webp').height) / 2
    s = h1 / np.mean([x[4].height for x in F])
    ims = [x[4].resize((round(x[4].width * s), round(x[4].height * s)), Image.LANCZOS) for x in F]
    # 머리(위 40%) 가운데를 맞춰 좌우 흔들림 없게, 발은 같은 바닥선
    hc = []
    for im in ims:
        a = np.asarray(im)[..., 3][:int(im.height * .4)] > 40; xs = np.nonzero(a)[1]; hc.append((xs.min() + xs.max()) / 2)
    L = max(hc); R = max(im.width - c for im, c in zip(ims, hc)); W = int(L + R) + 2; H = max(im.height for im in ims)
    for i, (im, c) in enumerate(zip(ims, hc)):
        cv = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cv.alpha_composite(im, (int(round(L - c)), H - im.height)); save(cv, f'{k}_w{i + 1}')

# ---------- 토순이 깡충 6벌 (기본·바리스타·제빵사·한복·우비·딸기) ----------
HREF = [x[3] - x[1] for x in split_row(REF + 'ref-tos-outfits.jpg', 6)]
P = split_row(IN + 'tos-hop.png', 6)
for x, c in zip(P, ['base', 'barista', 'baker', 'hanbok', 'rain', 'berry']):
    im = np.asarray(x[4]).copy(); n_, l_, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 30).astype(np.uint8))
    big = 1 + int(np.argmax(st[1:, 4])); keep = cv2.dilate((l_ == big).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0; im[..., 3] = im[..., 3] * keep
    ys, xs = np.nonzero(im[..., 3] > 0); im = Image.fromarray(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
    k = 289 / HREF[['base', 'barista', 'baker', 'hanbok', 'rain', 'berry'].index(c)]  # 서 있는 그림과 같은 몸 크기
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    cv = Image.new('RGBA', (max(im.width, 200), 289), (0, 0, 0, 0)); cv.alpha_composite(im, ((cv.width - im.width) // 2, max(0, 289 - 16 - im.height)))
    save(cv, 't_hop' + ('' if c == 'base' else '-' + c))

# ---------- 뽑기 기계 4대 + 캡슐 ----------
P = groups(cut(IN + 'gacha-machines.png', min_area=800), 4)
for x, m in zip(P, ['small', 'furn', 'room', 'cloth']): save(fit(x[4], 240, 340), 'gm-' + m)
P = split_row(IN + 'gacha-capsules.png', 5)
for x, m in zip(P, ['peach', 'butter', 'mint', 'pink', 'open']): save(fit(x[4], 160, 160), 'cap-' + m)

# ---------- 율미 걷기 5 + 동작 5 ----------
A = groups(cut(IN + 'yoolmi-A.png', min_area=300), 5); B = groups(cut(IN + 'yoolmi-B.png', min_area=300), 5)
H0 = 300; s = H0 / A[0][4].height
for x, n in zip(A + B, ['0', 'w1', 'w2', 'w3', 'w4', '6', '3', '4', '5', 'wave']):
    im = x[4]; save(im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS), 'ym_' + n)
json.dump(report, open('/home/claude/art-tonight/proc1.json', 'w'))
print(len(report), 'files')
