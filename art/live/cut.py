"""맵에서 따로 움직이는 그림 만들기. python3 art/live/cut.py <불꽃 8장.png> <연기 6개.png> <불 없는 씨앗 땅.png>
불꽃 띠(lv-fire), 연기(lv-puff-1~4), 그리고 불 · 연기 · 구름을 지운 배경(jr-*)과 떼어 낸 구름(lv-*-c*)."""
import sys, subprocess, io
import numpy as np, cv2
from PIL import Image, ImageFilter
M = 'assets/media/'
def webp(im, n, q=88): im.save(M + n + '.webp', quality=q, method=6); print(n, im.size)
# 불꽃: 바탕을 지우고, 여덟 장의 바닥과 가운데를 맞춰 한 줄로
im = Image.open(sys.argv[1]).convert('RGB'); a = np.array(im).astype(float); cw, ch = im.width // 4, im.height // 2
al = np.clip((238 - a[..., 2]) / 70, 0, 1); fr = []
for r in range(2):
    for c in range(4):
        A = al[r*ch:(r+1)*ch, c*cw:(c+1)*cw].copy(); P = a[r*ch:(r+1)*ch, c*cw:(c+1)*cw]
        ys, xs = np.where(A > .5); by = ys.max(); low = (ys > by - 120); cx = (xs[low].min() + xs[low].max()) / 2
        rgb = (P - 254 * (1 - A[..., None])) / np.maximum(A[..., None], .05); o = np.dstack([np.clip(rgb, 0, 255), A * 255]).astype('uint8')
        f = Image.new('RGBA', (300, 450)); f.paste(Image.fromarray(o), (round(150 - cx), 440 - by)); fr.append(f)
s = Image.new('RGBA', (8 * 160, 240))
for i, f in enumerate(fr): s.paste(f.resize((160, 240), Image.LANCZOS), (i * 160, 0))
webp(s, 'lv-fire', 90)
# 연기: 검은 바탕의 밝기를 투명도로
b = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(float); cw, ch = b.shape[1] // 3, b.shape[0] // 2
for i, (r, c) in enumerate([(0, 2), (1, 0), (1, 1), (1, 2)]):
    p = b[r*ch:(r+1)*ch, c*cw:(c+1)*cw]; L = np.clip(p.max(2) / 205, 0, 1); ys, xs = np.where(L > .06); m = 14
    y0, y1, x0, x1 = max(0, ys.min()-m), min(ch, ys.max()+m), max(0, xs.min()-m), min(cw, xs.max()+m)
    col = np.full(p.shape, 0.) + np.array([250, 245, 238]); k = np.clip(p.mean(2) / 215, .93, 1)[..., None]; o = Image.fromarray(np.dstack([col * k, L * 255]).astype('uint8')[y0:y1, x0:x1])
    o = o.filter(ImageFilter.GaussianBlur(4)); o.thumbnail((180, 180)); webp(o, f'lv-puff-{i+1}', 80)
# 배경: 원본(git의 첫 그림)에서 불 · 연기 · 구름을 지움
def plate(k, fires, smokes, clouds, clean):
    raw = subprocess.run(['git', 'show', 'c76e90c0:' + M + f'jr-{k}.webp'], capture_output=True).stdout
    im = Image.open(io.BytesIO(raw) if raw else M + f'jr-{k}.webp').convert('RGB'); p = np.array(im); H, W = p.shape[:2]
    out = p.copy()
    for n, (x0, y0, x1, y1) in enumerate(clouds):  # 구름: 하늘색과 다른 곳만 떼어 냄
        X0, Y0, X1, Y1 = [round(v) for v in (x0*W, y0*H, x1*W, y1*H)]; box = p[Y0:Y1, X0:X1].astype(float); e = np.concatenate([box[:, :5], box[:, -5:]], 1); skyc = cv2.GaussianBlur(np.median(e, 1).astype('float32'), (1, 9), 0)[:, None, :]
        d = np.abs(box - skyc).sum(2); m = (d > 26).astype('uint8'); m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((5, 5))); num, lab, st, _ = cv2.connectedComponentsWithStats(m); m = (lab == 1 + np.argmax(st[1:, 4])).astype('uint8')
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); m = cv2.drawContours(np.zeros_like(m), cs, -1, 1, -1); al = cv2.GaussianBlur(m.astype('float32'), (3, 3), 0)
        webp(Image.fromarray(np.dstack([box, al * 255]).astype('uint8')), f'lv-{k}-c{n+1}', 90)
        g = cv2.GaussianBlur(cv2.dilate(m, np.ones((9, 9))).astype('float32'), (7, 7), 0)[..., None]; fill = skyc + np.random.default_rng(1).normal(0, 1.2, box.shape); out[Y0:Y1, X0:X1] = np.clip(box * (1 - g) + fill * g, 0, 255)
    mk = np.zeros((H, W), 'uint8')
    for x, y, w, h in fires: cv2.ellipse(mk, (round(x*W), round((y - h*.48)*H)), (round(w*W/2), round(h*H*.56)), 0, 0, 360, 255, -1)
    for pts, w in smokes: cv2.polylines(mk, [np.array([[round(x*W), round(y*H)] for x, y in pts])], False, 255, round(w*W), cv2.LINE_AA)
    # 불 · 연기 자리만 '불 없는 그림'(챗GPT에서 받은 것, 위치 같음)으로 바꿈. 가장자리 색은 원본에 맞춤
    N = np.array(Image.open(clean).convert('RGB').resize((W, H), Image.LANCZOS)).astype('float32'); O = out.astype('float32')
    hole = cv2.dilate((mk > 0).astype('uint8'), np.ones((9, 9))); ok = (1 - hole).astype('float32')[..., None]; bl = lambda v: cv2.GaussianBlur(v, (0, 0), 26)
    N += (bl((O - N) * ok) / np.maximum(bl(ok)[..., None] if bl(ok).ndim == 2 else bl(ok), .02)); g = cv2.GaussianBlur(hole.astype('float32'), (0, 0), 4)[..., None]; out = np.clip(O * (1 - g) + N * g, 0, 255).astype('uint8')
    Image.fromarray(out).save(f'/tmp/lvn/{k}.png'); webp(Image.fromarray(out), f'jr-{k}', 90)
plate('s-b2', [(.147, .69, .13, .115), (.345, .54, .085, .078), (.825, .565, .08, .075)],
      [([(.15, .51), (.165, .47), (.14, .43), (.165, .395), (.15, .375)], .07), ([(.36, .485), (.38, .455), (.355, .425), (.395, .39), (.4, .375)], .06), ([(.82, .51), (.81, .47), (.855, .43), (.87, .39), (.9, .372)], .06)],
      [(.03, .125, .41, .245), (.72, .2, 1, .305), (.19, .28, .39, .355)], sys.argv[3])
