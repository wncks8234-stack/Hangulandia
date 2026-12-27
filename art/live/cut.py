"""맵에서 따로 움직이는 그림과, 그것을 지운 배경 만들기. python3 art/live/cut.py <받은 그림 폴더> <원본 배경 커밋>
받은 그림: live-1 불꽃 8장 · live-2 연기 6개 · plate-s 불 없는 씨앗 땅 · p-b1~3 구름 · 불 · 연기 없는 불탄 배경, g-b1~4 잠든 꽃잎 마을(되살아난 그림을 옅게, 무섭지 않게)(챗GPT에서 "나머지는 그대로"로 받음)
불탄 맵에는 구름이 없고, 되살아난 맵에만 구름이 있음(12/27 10:28 사장님)."""
import sys, subprocess, io, os
import numpy as np, cv2
from PIL import Image, ImageFilter, ImageDraw
M = 'assets/media/'; DIR, REV = sys.argv[1].rstrip('/') + '/', sys.argv[2]; rng = np.random.default_rng(1)
def webp(im, n, q=88): im.save(M + n + '.webp', quality=q, method=6)
def src(k): return np.array(Image.open(io.BytesIO(subprocess.run(['git', 'show', f'{REV}:{M}jr-{k}.webp'], capture_output=True).stdout)).convert('RGB'))
G = lambda v, s: cv2.GaussianBlur(v.astype('float32'), (0, 0), s)
def fire():
    im = Image.open(DIR + 'live-1.png').convert('RGB'); a = np.array(im).astype(float); cw, ch = im.width // 4, im.height // 2; al = np.clip((238 - a[..., 2]) / 70, 0, 1); s = Image.new('RGBA', (8 * 160, 240))
    for i in range(8):
        r, c = divmod(i, 4); A = al[r*ch:(r+1)*ch, c*cw:(c+1)*cw]; P = a[r*ch:(r+1)*ch, c*cw:(c+1)*cw]; ys, xs = np.where(A > .5); by = ys.max(); low = ys > by - 120; cx = (xs[low].min() + xs[low].max()) / 2
        rgb = (P - 254 * (1 - A[..., None])) / np.maximum(A[..., None], .05); f = Image.new('RGBA', (300, 450)); f.paste(Image.fromarray(np.dstack([np.clip(rgb, 0, 255), A * 255]).astype('uint8')), (round(150 - cx), 440 - by)); s.paste(f.resize((160, 240), Image.LANCZOS), (i * 160, 0))
    webp(s, 'lv-fire', 90)
def smoke():
    b = np.array(Image.open(DIR + 'live-2.png').convert('RGB')).astype(float); cw, ch = b.shape[1] // 3, b.shape[0] // 2
    for i, (r, c) in enumerate([(0, 2), (1, 0), (1, 1), (1, 2)]):
        p = b[r*ch:(r+1)*ch, c*cw:(c+1)*cw]; L = np.clip(p.max(2) / 205, 0, 1); ys, xs = np.where(L > .06); m = 14; y0, y1, x0, x1 = max(0, ys.min()-m), min(ch, ys.max()+m), max(0, xs.min()-m), min(cw, xs.max()+m)
        k = np.clip(p.mean(2) / 215, .93, 1)[..., None]
        for col, tag in (((250, 245, 238), ''),):
            o = Image.fromarray(np.dstack([np.zeros(p.shape) + np.array(col) * k, L * 255]).astype('uint8')[y0:y1, x0:x1]).filter(ImageFilter.GaussianBlur(4)); o.thumbnail((180, 180)); webp(o, f'lv-puff{tag}-{i+1}', 80)
def rowfill(p, box, pad=7):
    """하늘의 구름 네모를, 같은 높이의 양옆 하늘색으로 이어 칠함"""
    H, W = p.shape[:2]; X0, Y0, X1, Y1 = [round(v) for v in (box[0]*W, box[1]*H, box[2]*W, box[3]*H)]; L = p[Y0:Y1, max(0, X0-pad):X0].astype('float32') if X0 > pad else None; R = p[Y0:Y1, X1:X1+pad].astype('float32') if X1 < W - pad else None
    f = lambda v: cv2.GaussianBlur(np.median(v, 1), (1, 7), 0); l = f(L) if L is not None else f(R); r = f(R) if R is not None else l; t = np.linspace(0, 1, X1 - X0)[None, :, None]
    fill = l[:, None] * (1 - t) + r[:, None] * t + rng.normal(0, 1, (Y1-Y0, X1-X0, 1)); g = np.ones((Y1-Y0, X1-X0), 'float32'); n = 8
    for i in range(n): v = (i + 1) / (n + 1); g[i] = np.minimum(g[i], v); g[-1-i] = np.minimum(g[-1-i], v)
    p[Y0:Y1, X0:X1] = np.clip(p[Y0:Y1, X0:X1] * (1 - g[..., None]) + fill * g[..., None], 0, 255)
def cloud(p, box, name):
    H, W = p.shape[:2]; X0, Y0, X1, Y1 = [round(v) for v in (box[0]*W, box[1]*H, box[2]*W, box[3]*H)]; b = p[Y0:Y1, X0:X1].astype(float); e = np.concatenate([b[:, :5], b[:, -5:]], 1); s = cv2.GaussianBlur(np.median(e, 1).astype('float32'), (1, 9), 0)[:, None, :]
    m = cv2.morphologyEx((np.abs(b - s).sum(2) > 30).astype('uint8'), cv2.MORPH_CLOSE, np.ones((5, 5))); _, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(st[1:, 4])).astype('uint8'); cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = cv2.drawContours(np.zeros_like(m), cs, -1, 1, -1); m = cv2.erode(m, np.ones((3, 3)))
    ys, xs = np.where(m); o = Image.fromarray(np.dstack([b, G(m, .8) * 255]).astype('uint8')).crop((max(0, xs.min()-3), max(0, ys.min()-3), xs.max()+4, ys.max()+4)); webp(o, name, 90)
BIG = [(.03, .118, .42, .248), (.715, .19, 1, .308), (.185, .275, .41, .366)]; THIN = [(0, .31, .22, .358), (.08, .358, .27, .38), (.6, .318, .82, .354), (.74, .338, 1, .387)]
def seed_burnt(k):
    o = src(k); p = o.copy(); H, W = p.shape[:2]
    for b in BIG + THIN: rowfill(p, b)
    y0, y1 = round(.3*H), round(.335*H); col = np.median(o[:y1, round(.45*W):round(.68*W)], 1).astype('float32'); col = cv2.GaussianBlur(col, (1, 21), 0)[:, None]; sk = col + rng.normal(0, 1, (y1, W, 1)); g = np.ones((y1, 1, 1), 'float32'); g[y0:, 0, 0] = np.linspace(1, 0, y1 - y0); p[:y1] = np.clip(sk * g + p[:y1] * (1 - g), 0, 255)  # 하늘 위쪽은 구름 한 점 없이
    N = np.array(Image.open(DIR + 'plate-s.png').convert('RGB').resize((W, H), Image.LANCZOS)).astype('float32'); mk = np.zeros((H, W), 'uint8')
    for x, y, w, h in [(.147, .69, .13, .115), (.345, .54, .085, .078), (.825, .565, .08, .075)]: cv2.ellipse(mk, (round(x*W), round((y - h*.48)*H)), (round(w*W/2), round(h*H*.56)), 0, 0, 360, 1, -1)
    for pts, w in [([(.15, .51), (.165, .47), (.14, .43), (.165, .395), (.15, .375)], .07), ([(.36, .485), (.38, .455), (.355, .425), (.395, .39), (.4, .375)], .06), ([(.82, .51), (.81, .47), (.855, .43), (.87, .39), (.9, .372)], .06)]: cv2.polylines(mk, [np.array([[round(x*W), round(y*H)] for x, y in pts])], False, 1, round(w*W))
    hole = cv2.dilate(mk, np.ones((9, 9))); ok = (1 - hole).astype('float32'); ok[:round(.36*H)] = 0; O = p.astype('float32'); N = N + G((O - N) * ok[..., None], 26) / np.maximum(G(ok, 26), .02)[..., None]
    g = G(hole, 4); g[:round(.385*H)] = 0; g = G(g, 3)[..., None]; webp(Image.fromarray(np.clip(O * (1 - g) + N * g, 0, 255).astype('uint8')), 'jr-' + k, 90)
def swap(k):  # 받은 그림이 원본과 조금 어긋나 있으면 맞춘 뒤 씀
    o = src(k.replace('g-b', 'g-r')); H, W = o.shape[:2]; n = np.array(Image.open(DIR + k + '.png').convert('RGB').resize((W, H), Image.LANCZOS)); a, b = [cv2.GaussianBlur(cv2.cvtColor(v, cv2.COLOR_RGB2GRAY), (0, 0), 2).astype('float32') for v in (o, n)]; mk = np.zeros((H, W), 'uint8'); mk[round(.4*H):round(.97*H), round(.1*W):round(.9*W)] = 255
    w = np.eye(2, 3, dtype='float32'); cc, w = cv2.findTransformECC(a, b, w, cv2.MOTION_AFFINE, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 200, 1e-6), mk, 5); print(k, 'cc', round(cc, 3), 'shift', np.round(w[:, 2], 1), np.round(w[:, :2].ravel(), 3))
    if k[0] == 'g': n = np.clip(((n.astype('float32') - 255) * 1.3 + 255 - 2), 0, 255).astype('uint8')  # 흰 글자가 보이게 조금만 진하게
    webp(Image.fromarray(cv2.warpAffine(n, w, (W, H), flags=cv2.INTER_LANCZOS4 | cv2.WARP_INVERSE_MAP, borderMode=cv2.BORDER_REPLICATE)), 'jr-' + k, 90)
def healed(k, boxes):
    p = src(k)
    for b in boxes: rowfill(p, b)
    webp(Image.fromarray(p), 'jr-' + k, 90)
def water(k, boxes, name):  # 물이 있는 자리(흐르는 결을 이 모양 안에서만 보이게)
    p = src(k).astype(int); H, W = p.shape[:2]; m = np.zeros((H, W), 'uint8'); blue = ((p[..., 2] > p[..., 0] + 34) & (p[..., 2] > 150)).astype('uint8')
    for b in boxes: X0, Y0, X1, Y1 = [round(v) for v in (b[0]*W, b[1]*H, b[2]*W, b[3]*H)]; m[Y0:Y1, X0:X1] = blue[Y0:Y1, X0:X1]
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9))); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5))); m = cv2.erode(m, np.ones((5, 5))); a = np.clip(G(m, 2.5) * 255, 0, 255).astype('uint8'); im = Image.fromarray(np.dstack([np.full((H, W, 3), 255, 'uint8'), a])).resize((390, 585), Image.LANCZOS); webp(im, name, 80)
if __name__ == '__main__':
    fire(); smoke()
    for i in (1, 2, 3, 4):
        seed_burnt(f's-b{i}'); q = src(f's-r{i}')
        for n, b in enumerate(BIG): cloud(q, b, f'lv-s{i}-c{n+1}')
        healed(f's-r{i}', BIG); healed(f's-w{i}', BIG)
    for n in (1, 2, 3):  # 어디서나 쓰는 구름: 흰 구름과 노을빛 구름
        c = Image.open(M + f'lv-s2-c{n}.webp').convert('RGBA'); webp(c, f'lv-cw-{n}', 90); a = np.array(c).astype(float); a[..., :3] *= np.array([1, .93, .985]); webp(Image.fromarray(np.clip(a, 0, 255).astype('uint8')), f'lv-cp-{n}', 90)
    for k in ('p-b1', 'p-b2', 'p-b3', 'g-b1', 'g-b2', 'g-b3', 'g-b4'):
        if os.path.exists(DIR + k + '.png'): swap(k)
    L, R = (0, .025, .19, .112), (.69, .035, 1, .15)  # 오른쪽 두 구름은 한 번에(서로의 색이 묻지 않게)
    for k in ('p-r1', 'p-r2', 'p-w1', 'p-w2'): healed(k, [L, R])
    for k in ('p-r3', 'p-w3'): healed(k, [L, R, (.05, .17, .24, .208)])
    healed('p-top', [L, R])
    for k in ('p-d1', 'p-d2'): healed(k, [(0, .008, .21, .073), (.81, .003, 1, .074)])
    healed('g-r1', [(.03, .085, .29, .172), (.8, .075, 1, .132)]); healed('g-r2', [(.01, .048, .2, .108), (.8, .033, 1, .112)]); healed('g-r3', [(.8, .065, 1, .13), (.73, .133, .86, .168)]); healed('g-r4', [(.01, .053, .21, .117), (.84, .09, 1, .162)])
    water('s-w2', [(.03, .49, .97, 1)], 'lv-w-s'); water('p-w1', [(0, .23, .42, .84)], 'lv-w-p1'); water('p-w2', [(.1, .24, .4, .72), (0, .7, .2, .84)], 'lv-w-p2'); water('p-w3', [(.36, .222, .41, .27), (.29, .26, .4, .32), (.24, .32, .35, .41), (.13, .405, .26, .485), (.04, .48, .23, .6), (0, .6, .15, .77)], 'lv-w-p3')
    water('g-r1', [(.1, .66, .23, .815)], 'lv-w-g1'); water('g-r2', [(.82, .61, .91, .785)], 'lv-w-g2'); water('g-r3', [(.48, .235, .53, .315), (.68, .235, .74, .315)], 'lv-w-g3'); water('g-r4', [(.84, .61, .93, .785)], 'lv-w-g4')
