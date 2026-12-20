"""2밤 그림 → 앱 (12/20). 새 테마 9개 + 낱개 물건 4장 + 강아지·큰손 다람쥐 걷기 + 새 옷 깡충 + 정면 문 10개.
쓰는 법: python3 tools/cafe-art/night2_apply.py <그림 폴더>   (없는 그림은 건너뜀, 결과 요약을 출력)
방 규칙(claude/cafe-room-rules-2026-12-20.md)에 맞춰: 벽 물건 정면이면 world.wallFront, 벽지·바닥은 room_rules.py --fix."""
import sys, os, json, math, shutil, numpy as np, cv2
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from cut_sheet import cut, mask_of, alpha_from, split_row
ROOT = os.path.dirname(os.path.dirname(HERE)); MED = ROOT + '/assets/media/'; REF = HERE + '/refs/'; ORIG = HERE + '/orig/'
IN = (sys.argv[1] if len(sys.argv) > 1 else '.').rstrip('/') + '/'
WJ = ROOT + '/tools/cafe-src/cafe-world.json'; W = json.load(open(WJ)); I = W['items']
Q = dict(quality=90, method=6); log = []

def has(n): return os.path.exists(IN + n)
def fit(im, w, h):
    k = min(w / im.width, h / im.height); return im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
def save(im, name): im.save(MED + 'cf-' + name + '.webp', **Q)
def slope(im):
    a = np.asarray(im)[..., 3] > 60; h, w = a.shape; X = []; T = []; B = []
    for x in range(int(w * .2), int(w * .8)):
        ys = np.nonzero(a[:, x])[0]
        if len(ys): X.append(x); T.append(ys.min()); B.append(ys.max())
    if len(X) < 5: return 0, 0
    return math.degrees(math.atan(np.polyfit(X, T, 1)[0])), math.degrees(math.atan(np.polyfit(X, B, 1)[0]))
def is_front(im):
    t, b = slope(im); return abs(b) < 6 and abs(t) < 10
def groups(items, n):
    big = sorted(sorted(items, key=lambda t: -(t[2] - t[0]) * (t[3] - t[1]))[:n], key=lambda t: t[0]); G = [[x] for x in big]
    for it in items:
        if any(it is x for x in big): continue
        cx, cy = (it[0] + it[2]) / 2, (it[1] + it[3]) / 2
        d = [max(x[0] - cx, 0, cx - x[2]) + max(x[1] - cy, 0, cy - x[3]) for x in big]; G[int(np.argmin(d))].append(it)
    out = []
    for g in G:
        x0 = min(t[0] for t in g); y0 = min(t[1] for t in g); x1 = max(t[2] for t in g); y1 = max(t[3] for t in g)
        c = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
        for t in g: c.alpha_composite(t[4], (t[0] - x0, t[1] - y0))
        out.append((x0, y0, x1, y1, c))
    return out
def holes_clear(path, box):
    rgb = np.asarray(Image.open(path).convert('RGB'))[box[1]:box[3], box[0]:box[2]]
    m = mask_of(rgb, 238, holes=3000); m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    return Image.fromarray(alpha_from(rgb, m))
def win_mask(im, name):
    a = np.asarray(im)[..., 3]; full = (a > 20).astype(np.uint8)  # 창틀 안의 구멍(유리)만 하늘로. 틀 바깥 오목한 곳까지 채우면 하늘이 삐져나옴
    h, w = full.shape; ff = np.zeros((h + 2, w + 2), np.uint8); ff[1:-1, 1:-1] = full; mm = np.zeros((h + 4, w + 4), np.uint8); cv2.floodFill(ff, mm, (0, 0), 2)
    inner = ((ff[1:-1, 1:-1] != 2) * 255).astype(np.uint8)
    Image.fromarray(np.dstack([np.zeros((h, w, 3), np.uint8), inner])).save(MED + f'cf-r-{name}-m.webp', **Q)
def period(prof, lo, hi):
    x = prof - prof.mean(); best = None
    for p in range(lo, min(hi, len(x) - 10)):
        c = np.corrcoef(x[:-p], x[p:])[0, 1]
        if c > .8 and (best is None or c > best[1] + .03): best = (p, c)
        if best and p > best[0] * 1.8: break
    return best[0] if best else None
def tile(path, name):
    a = np.asarray(Image.open(path).convert('RGB')); L = a.astype(float).mean(2); H, Wd = L.shape
    def crop(prof, n):
        p = period(prof, 120, n // 2 + 50)
        return (n // p) * p if p and (n // p) * p > n * .5 else n
    w = crop(L.mean(0), Wd); h = crop(L.mean(1), H)
    Image.fromarray(a[:h, :w]).resize((256, 256), Image.LANCZOS).save(MED + f'cf-r-{name}.webp', **Q)
def strips(path, th):
    rgb = np.asarray(Image.open(path).convert('RGB')); m = mask_of(rgb, 240); rows = m.sum(1) > 200; bands = []; y = 0
    while y < len(rows):
        if rows[y]:
            y0 = y
            while y < len(rows) and rows[y]: y += 1
            if y - y0 > 8: bands.append((y0, y))
        y += 1
    out = {}
    for (y0, y1), nm in zip(bands, ['wn', 'tr']):
        xs = np.nonzero(m[y0:y1].any(0))[0]; x0, x1 = xs.min(), xs.max(); band = rgb[y0:y1].astype(float).mean(2)
        p = period(band[:, x0 + 40:x1 - 40].mean(0), 40, 500) or 150
        a = x0 + int(.06 * (x1 - x0)); n = max(1, int((x1 - 40 - a) / p)); b = a + n * p
        c = Image.fromarray(alpha_from(rgb[y0:y1, a:b], m[y0:y1, a:b])); o = c.resize((900, max(8, round(c.height * 900 / c.width))), Image.LANCZOS)
        save(o, f'r-{nm}-{th}'); out[nm] = list(o.size)
    return out
def ctr_pal(im):
    a = np.asarray(im.convert('RGBA')); al = a[..., 3] > 200; rgb = a[..., :3][al].reshape(-1, 3).astype(int)
    L = rgb.mean(1); dark = rgb[L < np.percentile(L, 8)]; light = rgb[L > np.percentile(L, 85)]; mid = rgb[(L > np.percentile(L, 35)) & (L < np.percentile(L, 65))]
    h = lambda c: '#%02X%02X%02X' % tuple(int(x) for x in np.clip(c, 0, 255))
    f = np.median(mid, 0); return {'t': h(np.median(light, 0)), 'f': h(f), 'r': h(f * .92), 'l': h(np.median(dark, 0) * 1.15)}
def kw_rect(im):
    a = np.asarray(im.convert('RGBA')).astype(int); rgb = a[..., :3]; L = rgb.mean(2); al = a[..., 3] > 200
    m = (al & (L > np.percentile(L[al], 70)) & (rgb.max(2) - rgb.min(2) < 60)).astype(np.uint8)
    n, l, s, _ = cv2.connectedComponentsWithStats(m)
    if n < 2: return [.5, .55, .5, .35], '#7A5236'
    i = 1 + int(np.argmax(s[1:, 4])); x, y, w, h, _ = s[i]; H, Wd = m.shape
    inner = rgb[l == i].mean(0).mean(); col = '#7A5236' if inner > 150 else '#FFF8E8'
    return [round((x + w / 2) / Wd, 3), round((y + h / 2) / H, 3), round(w / Wd * .8, 3), round(h / H * .6, 3)], col

SL = [('k2-table-{t}', 290, 275), ('k2-chair-{t}', 192, 260), ('k2-plant-{t}', 192, 260), ('k2-lamp-{t}', 230, 400), ('k2-show-{t}', 392, 420),
      ('r-counter-{t}', 420, 292), ('r-door-{t}', 300, 420), ('r-win-{t}', 420, 420), ('r-h-{t}', 200, 300), ('r-w-{t}', 300, 300),
      ('r-kw-{t}', 360, 330), ('tp-{t}tea', 120, 130), ('cp-{t}cups', 150, 160)]
G = {'n': (1, 1.0), 'r': (2, 1.3), 's': (3, 1.5)}
TH = {  # id: (이름, 등급, 옷 id, 옷 이름, 메뉴판 글자, 세트 효과 글, 효과)
 'sea': ('바닷속 카페', 's', 'sailor', '세일러 원피스', ['바다', 'mar'], '주스 주문 코인 +20%', {'coin': 20, 'menu': 'ju'}),
 'forest': ('숲속 오두막', 'r', 'ranger', '숲 망토', ['숲', 'bosque'], '케이크 주문 코인 +20%', {'coin': 20, 'menu': 'ca'}),
 'castle': ('동화 성', 's', 'knight', '공주 기사 드레스', ['성', 'castillo'], '큰손 손님 +5%', {'big': 5}),
 'cloud': ('구름 위 카페', 's', 'cloudhood', '구름 후드', ['하늘', 'cielo'], '모든 주문 코인 +10%', {'coin': 10}),
 'library': ('도서관 카페', 'n', 'cardigan', '도서관 가디건', ['책', 'libro'], '어려운 주문 코인 +20%', {'coin': 20, 'diff': 'hard'}),
 'blossom': ('벚꽃 봄', 'r', 'spring', '벚꽃 원피스', ['봄', 'primavera'], '콤보 보너스 +1', {'combo': 1}),
 'circus': ('서커스', 'r', 'ringmaster', '서커스 단장 재킷', ['웃음', 'risa'], '손님 +1명', {'guests': 1}),
 'mexico': ('멕시코 카페', 'n', 'talavera', '타일 앞치마', ['해', 'sol'], '쉬운 주문 코인 +15%', {'coin': 15, 'diff': 'easy'}),
 'arcade': ('레트로 오락실', 'r', 'gamer', '오락실 점퍼', ['놀이', 'juego'], '콤보 보너스 +2', {'combo': 2})}
I.setdefault('rooms', {}); I.setdefault('rsz', {}); I.setdefault('ctr', {}); I.setdefault('kwt', {}); I.setdefault('loose', [])
WF = set(W['world'].get('wallFront', []))
for th, (nm, gr, cl, cln, word, sett, eff) in TH.items():
    need = [f'{th}-items.png', f'{th}-tos.png', f'{th}-wp.png', f'{th}-fl.png', f'{th}-strips.png']
    if not all(has(n) for n in need): log.append(f'{th}: 그림 모자람 {[n for n in need if not has(n)]}'); continue
    it = cut(IN + th + '-items.png')
    if len(it) != 13: log.append(f'{th}: 물건 {len(it)}개(13개 아님) → 건너뜀'); continue
    rsz = {}
    for (n, w, h), x in zip(SL, it):
        im = x[4]
        if n.startswith('r-win'): im = holes_clear(IN + th + '-items.png', x[:4])
        im = fit(im, w, h); nm2 = n.format(t=th); save(im, nm2)
        if n.startswith('r-') and not n.startswith('r-counter'): rsz[nm2[2:]] = list(im.size)
        if n.startswith('r-win'): win_mask(im, f'win-{th}')
        if n[:4] in ('r-do', 'r-wi', 'r-w-', 'r-kw') and is_front(im): WF.add(nm2[2:])
        if n.startswith('r-counter'): I['ctr'][th] = ctr_pal(im)
        if n.startswith('r-kw'): r, col = kw_rect(im); I['kwt'][th] = {'r': [r], 't': [word], 'c': col}
    P = groups(cut(IN + th + '-tos.png', min_area=300), 3)
    for (p, H), x in zip([('idle', 289), ('pour', 300), ('tray', 295)], P):
        im = x[4].resize((round(x[4].width * H / x[4].height), H), Image.LANCZOS); save(im, f't_{p}-{cl}')
        if p == 'idle': save(im.resize((round(im.width * 168 / im.height), 168), Image.LANCZOS), 'tc-' + th)
    tile(IN + th + '-wp.png', 'wp-' + th); tile(IN + th + '-fl.png', 'fl-' + th); rsz.update({f'{k}-{th}': v for k, v in strips(IN + th + '-strips.png', th).items()})
    I['rsz'].update(rsz)
    I['rooms'][th] = {'wp': 'wp-' + th, 'wn': 'wn-' + th, 'tr': 'tr-' + th, 'fl': 'fl-' + th, 'win': 'win-' + th, 'door': 'door-' + th, 'ctr': 'counter-' + th, 'hang': 'h-' + th, 'wall': 'w-' + th}
    lv, mul = G[gr]; e = {'id': th, 'name': nm, 'f': '', 'lv': lv, 'mul': mul, 'set': sett, 'b': eff, 'furn': 1}
    I['themes'] = [t for t in I['themes'] if t['id'] != th] + [e]
    X = I['extra']; X['cloth'][th] = cl; X['kw'][th] = th; X['tp'][th] = th + 'tea'; X['cp'][th] = th + 'cups'
    I['names'].update({cl: cln, th: nm.replace(' 카페', '') + ' 메뉴판', th + 'tea': nm.replace(' 카페', '') + ' 찻잔 세트', th + 'cups': nm.replace(' 카페', '') + ' 컵'})
    log.append(f'{th}: 적용 (정면 벽 물건 {sorted(x for x in WF if x.endswith(th))})')
# ---------- 낱개 물건 4장 ----------
LZN = {'rugs': ('rug', 'k2-rug-lz-', (380, 240), ['수박 러그', '양 러그', '다이아 러그', '땋은 러그', '데이지 러그', '곰 얼굴 러그', '나뭇잎 러그', '하트 러그', '토끼 얼굴 러그', '줄무늬 러그', '조각보 러그', '반달 발판', '술 달린 러그']),
       'frames': ('wall', 'r-w-lz-', (300, 300), ['배 그림', '산 그림', '고양이 초상화', '커피잔 포스터', '과일 그림', '모양 그림', '돛단배 그림', '자전거 그림', '튤립 밭 그림', '노을 그림', '토끼 초상화', '커피콩 포스터', '작은 마을 그림']),
       'plants': ('plant', 'k2-plant-lz-', (192, 260), ['몬스테라', '산세베리아', '튤립', '해바라기', '분재', '고무나무', '라벤더', '작은 레몬나무', '알로에', '난초', '개운죽', '스파티필룸', '당근 화분']),
       'props': ('tp', 'tp-lz-', (120, 130), ['과일 바구니', '꽃병', '사진 액자', '작은 물뿌리개', '설탕 단지', '커피 그라인더', '레코드 플레이어', '자명종', '오르골', '장난감 기차', '돼지 저금통', '모래시계', '꿀 단지'])}
for sh, (slot, pre, (fw, fh), names) in LZN.items():
    if not has(f'loose-{sh}.png'): log.append(f'낱개 {sh}: 그림 없음'); continue
    it = cut(IN + f'loose-{sh}.png')
    if len(it) != 13: log.append(f'낱개 {sh}: {len(it)}개(13개 아님) → 건너뜀'); continue
    for i, (x, nm) in enumerate(zip(it, names)):
        im = fit(x[4], fw, fh); key = f'{sh[:-1]}{i + 1}'; file = pre + key; save(im, file)
        gr = 'n' if i < 7 else 'r' if i < 11 else 's'; lv, mul = G[gr]; lid = f'lz-{key}'
        e = {'id': lid, 'slot': slot, 'name': nm, 'file': file, 'lv': lv, 'mul': mul, 'f': ''}
        if slot == 'wall':
            e['sz'] = list(im.size)
            if is_front(im): WF.add(file[2:])
        if slot == 'tp': I['extra']['tp'][lid] = 'lz-' + key; I['names']['lz-' + key] = nm
        I['loose'] = [z for z in I['loose'] if z['id'] != lid] + [e]
    log.append(f'낱개 {sh}: 13개 적용')
# ---------- 강아지·큰손 다람쥐 걷기 4칸 ----------
for k in ['dg', 'bs']:
    if not has(f'walk-{k}.png'): continue
    F = split_row(IN + f'walk-{k}.png', 4)
    h1 = (Image.open(MED + f'cf-{k}_1.webp').height + Image.open(MED + f'cf-{k}_2.webp').height) / 2; s = h1 / np.mean([x[4].height for x in F])
    ims = [x[4].resize((round(x[4].width * s), round(x[4].height * s)), Image.LANCZOS) for x in F]; hc = []
    for im in ims:
        a = np.asarray(im)[..., 3][:int(im.height * .4)] > 40; xs = np.nonzero(a)[1]; hc.append((xs.min() + xs.max()) / 2)
    L = max(hc); R = max(im.width - c for im, c in zip(ims, hc)); Wd = int(L + R) + 2; H = max(im.height for im in ims)
    for i, (im, c) in enumerate(zip(ims, hc)):
        cv = Image.new('RGBA', (Wd, H), (0, 0, 0, 0)); cv.alpha_composite(im, (int(round(L - c)), H - im.height)); save(cv, f'{k}_w{i + 1}')
    log.append(f'걷기 {k}: 4칸')
# ---------- 새 옷 깡충 (5벌씩 2장) ----------
for sh, cls in [('tos-hop2', ['astro', 'candy', 'tkd', 'school', 'bearpj']), ('tos-hop3', ['wizard', 'detective', 'soccer', 'poncho', 'painter'])]:
    if not has(sh + '.png'): continue
    ref = [x[3] - x[1] for x in split_row(REF + ('ref-tos-outfits2.jpg' if sh == 'tos-hop2' else 'ref-tos-outfits3.jpg'), 5)]
    idle_h = [Image.open(MED + f'cf-t_idle-{c}.webp').height for c in cls]
    for x, c, rh, ih in zip(split_row(IN + sh + '.png', 5), cls, ref, idle_h):
        im = np.asarray(x[4]).copy(); n_, l_, st, _ = cv2.connectedComponentsWithStats((im[..., 3] > 30).astype(np.uint8)); big = 1 + int(np.argmax(st[1:, 4]))
        im[..., 3] = im[..., 3] * (cv2.dilate((l_ == big).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0); ys, xs = np.nonzero(im[..., 3] > 0); im = Image.fromarray(im[ys.min():ys.max() + 1, xs.min():xs.max() + 1])
        k = ih / rh  # 참고 그림의 서 있는 토순이(앱 그림 키 ih)와 같은 몸 크기
        im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        cv = Image.new('RGBA', (max(im.width, 200), 289), (0, 0, 0, 0)); cv.alpha_composite(im, ((cv.width - im.width) // 2, max(0, 289 - 16 - im.height))); save(cv, f't_hop-{c}')
    log.append(f'깡충 {sh}: 5벌')
# ---------- 정면 문 10개 ----------
for sh, ds in [('doors-1', ['wood-arch', 'pink', 'glass', 'curtain', 'red']), ('doors-2', ['blue', 'hanok', 'green-wreath', 'candy', 'space'])]:
    if not has(sh + '.png'): continue
    D = split_row(IN + sh + '.png', 5)
    for x, d in zip(D, ds):
        f = MED + f'cf-r-door-{d}.webp'
        if os.path.exists(f) and not os.path.exists(ORIG + os.path.basename(f)): shutil.copy(f, ORIG + os.path.basename(f))
        im = fit(x[4], 300, 420); save(im, f'r-door-{d}'); I['rsz'][f'door-{d}'] = list(im.size)
        if is_front(im): WF.add(f'door-{d}')
    log.append(f'문 {sh}: 5개 정면')
W['world']['wallFront'] = sorted(WF)
json.dump(W, open(WJ, 'w'), ensure_ascii=False, indent=1)
print('\n'.join(log))
