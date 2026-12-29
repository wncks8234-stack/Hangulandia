"""맵 오른쪽 아이템 진열장 자르기(챗GPT 그림, 12/29). python3 art/shelf/cabinet.py <진열장 둘.png> → sh-cab2.webp(두 칸) · sh-cab1.webp(한 칸)"""
import sys
import numpy as np
from PIL import Image, ImageFilter
from collections import deque
im = Image.open(sys.argv[1]).convert('RGB'); a = np.array(im).astype(int); W = a.min(2) >= 236; H, w = W.shape; m = np.zeros((H, w), bool); q = deque()
for x in range(w):
    for y in (0, H - 1):
        if W[y, x]: m[y, x] = True; q.append((x, y))
while q:
    x, y = q.popleft()
    for i, j in ((x+1, y), (x-1, y), (x, y+1), (x, y-1)):
        if 0 <= i < w and 0 <= j < H and W[j, i] and not m[j, i]: m[j, i] = True; q.append((i, j))
A = Image.fromarray((~m * 255).astype('uint8')).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.7)); im = im.convert('RGBA'); im.putalpha(A); K = np.array(A) > 40
col = K.sum(0) > 3; r = []; x = 0
while x < w:
    if col[x]:
        e = x
        while e < w and col[e]: e += 1
        if e - x > 100: r.append((x, e))
        x = e
    x += 1
assert len(r) == 2, r
for (l, e), n in zip(r, ('sh-cab2', 'sh-cab1')):
    ys = np.where(K[:, l:e].any(1))[0]; c = im.crop((l, ys[0], e, ys[-1] + 1)); c = c.resize((300, round(c.height * 300 / c.width)), Image.LANCZOS); c.save('assets/media/' + n + '.webp', quality=90, method=6); print(n, c.size)
