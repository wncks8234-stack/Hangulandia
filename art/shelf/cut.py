"""비법책 서가 그림 자르기. python3 art/shelf/cut.py <서가.png 2:3> <책4권.png> <부품.png>
서가 한 장을 지붕(sh-top) · 이름표 띠(sh-bar) · 되풀이 칸(sh-row)으로, 책 그림을 네 권(sh-b-LH/SS/GE/lock)으로, 부품 그림을 무전 자리(sh-radio)로 자른다."""
import sys
import numpy as np
from PIL import Image, ImageDraw
from collections import deque
OUT = 'assets/media/'
def key(im, seeds, lim=236):
    """seeds에서 이어진 흰 바탕만 투명하게"""
    a = np.array(im.convert('RGB')).astype(int); w = (a.min(2) >= lim); H, W = w.shape; m = np.zeros((H, W), bool); q = deque()
    for x, y in seeds:
        if w[y, x] and not m[y, x]: m[y, x] = True; q.append((x, y))
    while q:
        x, y = q.popleft()
        for i, j in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
            if 0 <= i < W and 0 <= j < H and w[j, i] and not m[j, i]: m[j, i] = True; q.append((i, j))
    from PIL import ImageFilter
    A = Image.fromarray((~m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7))
    r = im.convert('RGBA'); r.putalpha(A); return r
def save(im, n, w): im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS); im.save(OUT + n + '.webp', quality=88, method=6); print(n, im.size)
s = Image.open(sys.argv[1]).convert('RGB'); k = s.width / 800; Y = lambda y: round(y * k); W = s.width
t = s.crop((0, 0, W, Y(385)))
save(key(t, [(x, y) for y in range(0, Y(80), 3) for x in (4, W - 5)] + [(x, 3) for x in range(Y(140), Y(660), 9)]), 'sh-top', 1000)
save(s.crop((0, Y(570), W, Y(641))), 'sh-bar', 1000)
save(s.crop((0, Y(641), W, Y(928))), 'sh-row', 1000)
b = Image.open(sys.argv[2]).convert('RGB'); K = key(b, [(x, y) for y in (2, b.height - 3) for x in range(0, b.width, 7)] + [(b.width // 2, 5)]); a = np.array(K)[..., 3] > 40; cols = a.sum(0) > 2
r = []; x = 0
while x < len(cols):
    if cols[x]:
        e = x
        while e < len(cols) and cols[e]: e += 1
        if e - x > 60: r.append((x, e))
        x = e
    x += 1
assert len(r) == 4, r
for (l, e), n in zip(r, ('LH', 'SS', 'GE', 'lock')):
    ys = np.where(a[:, l:e].any(1))[0]; save(K.crop((l, ys[0], e, ys[-1] + 1)), 'sh-b-' + n, 260)

c = Image.open(sys.argv[3]).convert('RGB'); H = c.height; R = c.crop((0, round(H * .4), c.width, H))
R = key(R, [(x, y) for y in (2, R.height - 3) for x in range(0, R.width, 5)]); a = np.array(R)[..., 3] > 40; xs = np.where(a.sum(0) > 2)[0]; ys = np.where(a.sum(1) > 2)[0]
A = np.array(R)  # 액자와 소반을 잇는 끈 · 술은 빼서 단순하게
w = xs[-1] + 1 - xs[0]
for l, e, y in ((.24, .3055, .3), (.2235, .24, .66), (.678, .758, .3), (.758, .7735, .66)): A[ys[0] + round((ys[-1] - ys[0]) * y):, xs[0] + round(w * l):xs[0] + round(w * e), 3] = 0
R = Image.fromarray(A)
save(R.crop((xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)), 'sh-radio', 840)
