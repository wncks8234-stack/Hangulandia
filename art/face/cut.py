"""얼굴 자르기 (2026-12-30 10:48 사장님 그림): 토순이 표정 15개 → media/to-faces.webp(5 × 3칸, 머리 자리를 똑같이 맞춤) · 토순이 얼굴 하나 to-face.webp · 무전 친구 face-so · face-da
python3 art/face/cut.py"""
from PIL import Image
import numpy as np, os
from scipy import ndimage as N
H = os.path.dirname(os.path.abspath(__file__)) + '/'; M = H + '../../assets/media/'
def clean(im):  # 거의 안 보이는 얼룩 지우기
    a = np.asarray(im.convert('RGBA')).copy(); a[a[..., 3] < 24, 3] = 0; return a
def head(a):  # 가장 큰 덩어리(머리)의 자리
    l, n = N.label(a[..., 3] > 128); k = np.argmax(np.bincount(l.ravel())[1:]) + 1; y, x = np.where(l == k); return x.min(), y.min(), x.max() + 1, y.max() + 1
A = clean(Image.open(H + 'tosun-15.png')); X, Y = (0, 345, 635, 915, 1214, 1536), (0, 381, 704, 1024); CW, CH = 305, 320
S = Image.new('RGBA', (CW * 5, CH * 3))
for r in range(3):
    for c in range(5):
        a = A[Y[r]:Y[r + 1], X[c]:X[c + 1]].copy(); a[a[..., 3] < (215 if r * 5 + c == 13 else 24), 3] = 0; x0, y0, x1, y1 = head(a); im = Image.fromarray(a); print(r * 5 + c, x1 - x0, y1 - y0, im.getbbox()[2] - x1)
        t = Image.new('RGBA', (CW, CH)); t.paste(im, ((8 + (252 - (x1 - x0)) // 2) - x0, CH - 4 - y1), im); S.paste(t, (c * CW, r * CH))
        if r + c == 0: im.crop((x0, y0, x1, y1)).resize((150, round(150 * (y1 - y0) / (x1 - x0))), Image.LANCZOS).save(M + 'to-face.webp', quality=90, method=6)
S.resize((CW * 5 * 3 // 5, CH * 3 * 3 // 5), Image.LANCZOS).save(M + 'to-faces.webp', quality=88, method=6)
B = clean(Image.open(H + 'friends-3.png'))
for n, x, y in (('so', 700, 1440), ('da', 1440, 2172)):
    a = B[:, x:y]; b = head(a); im = Image.fromarray(a).crop(b); w = 360; im.resize((w, round(w * im.height / im.width)), Image.LANCZOS).save(M + f'face-{n}.webp', quality=90, method=6); print(n, im.size)
