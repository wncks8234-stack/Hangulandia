# 새싹 그림 2 · 4 · 6 · 8번째의 흙 윗부분이 잘려 있던 것(2026-12-31 사장님)을 흙이 온전한 옆 그림으로 되살림. python3 art/plant/fix_soil.py <옛 그림 폴더(git 069fe064의 assets/opt)> <나갈 폴더>
import sys, os
from collections import deque
import numpy as np
from PIL import Image
S, O = sys.argv[1:3]; os.makedirs(O, exist_ok=True)
JOB = {'SS1': ('1c385b2be5fd1246650917128fca734d', 'b52ed005ec9f8546d70e1be2cefb0d67'), 'SS3': ('a98f6b5ef50ed881504d57470c709aed', 'e6e94a8cd3fbc549dd82c14e76f924f2'),
       'SS5': ('c2b44ce245df4a17efa33c779def534f', '9ab41f128107b0f6ee6f60d3c230539c'), 'SS7': ('a3333a75c964389f8180341e1d834314', '995a3c6baf0345def06ae6315c2b8095')}
Y = 279; K = 4                                     # 흙이 잘리기 바로 위. 여기까지는 본디 그림을 위에, 그 아래는 옆 그림
load = lambda h: np.array(Image.open(f'{S}/{h}').convert('RGBA').resize((360 * K, 360 * K), Image.LANCZOS)).astype(float)
def fill(a, x, y):                                 # 어두운 선 안쪽만 채워 줄기 안을 찾음
    lum = a[..., :3].mean(-1); m = np.zeros(lum.shape, bool); Q = deque([(y, x)]); m[y, x] = 1
    while Q:
        i, j = Q.popleft()
        for u, v in ((i + 1, j), (i - 1, j), (i, j + 1), (i, j - 1)):
            if Y * K - 40 <= u < 320 * K and 100 * K < v < 260 * K and not m[u, v] and a[u, v, 3] > 200 and 105 < lum[u, v] < 168 and abs(a[u, v, 0] - a[i, j, 0]) + abs(a[u, v, 2] - a[i, j, 2]) < 14: m[u, v] = 1; Q.append((u, v))
    return m
DX = {'SS1': -2, 'SS3': -.5, 'SS5': -3.75, 'SS7': -9.25}   # 줄기가 이어지게 본디 그림을 옆으로 옮기는 양(눈으로 맞춤)
for n, (t, d) in JOB.items():
    T, D = load(t), load(d); y = Y * K; dx = round(DX[n] * K); dl = dr = 180 * K
    T = np.roll(T, dx, 1); m = fill(D, (dl + dr) // 2, y + 20); c = (dl + dr) // 2
    ct = np.median(T[y - 30:y, c - 16:c + 16, :3].reshape(-1, 3), 0); cd = np.median(D[y:y + 30, c - 16:c + 16, :3].reshape(-1, 3), 0)
    E = D.copy(); E[..., :3] = np.where(m[..., None], np.clip(D[..., :3] + (ct - cd), 0, 255), D[..., :3]); E[:(Y - 6) * K] = 0
    T[y:] = 0; T[y - 6:y, :, 3] *= np.linspace(1, 0, 6)[:, None]
    # 줄기 바깥에 남은 옆 그림 조각(흙 위로 나온 줄기)은 지움: 본디 줄기 너비만 남김
    a = T[..., 3:] / 255; b = E[..., 3:] / 255; al = a + b * (1 - a); R = np.where(al > 0, (T[..., :3] * a + E[..., :3] * b * (1 - a)) / np.maximum(al, 1e-6), 0)
    Image.fromarray(np.concatenate([R, al * 255], -1).clip(0, 255).astype('uint8')).resize((360, 360), Image.LANCZOS).save(f'{O}/{n}.webp', quality=95, method=6)
