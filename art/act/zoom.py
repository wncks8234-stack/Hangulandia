"""꽃잎 탐험 배경: 맵 그림(jr-g-*)에서 섬 위를 가까이 당긴 그림 → assets/media/tk-g-*.webp (친구들이 섬 위에 서도록)
   python3 art/act/zoom.py <모델 폴더>    모델: Real-ESRGAN realesrgan-x4plus-anime (ncnn), pip install ncnn"""
import sys, time, os, numpy as np, ncnn
from PIL import Image
M = sys.argv[1]; Z = {1: (.72, .07), 2: (.72, .05), 3: (.72, .06), 4: (.72, .06)}  # 장소: (크기, 위에서)
net = ncnn.Net(); net.opt.num_threads = 2;
net.load_param(M + '/realesrgan-x4plus-anime.param'); net.load_model(M + '/realesrgan-x4plus-anime.bin')
def run(a):
    ex = net.create_extractor(); x = (a.astype(np.float32) / 255).transpose(2, 0, 1).copy(); m = ncnn.Mat(x); ex.input('data', m); r, o = ex.extract('output'); return np.array(o).transpose(1, 2, 0)  # x · m 을 잡아 둬야 함(놓으면 검은 칸)
def up(im, T=192, P=12):
    a = np.asarray(im); h, w = a.shape[:2]; b = np.pad(a, ((P, P), (P, P), (0, 0)), 'reflect'); o = np.zeros((h * 4, w * 4, 3), np.float32)
    for y in range(0, h, T):
        for x in range(0, w, T):
            hh, ww = min(T, h - y), min(T, w - x); r = run(b[y:y + hh + 2 * P, x:x + ww + 2 * P]); o[y * 4:(y + hh) * 4, x * 4:(x + ww) * 4] = r[P * 4:(P + hh) * 4, P * 4:(P + ww) * 4]
    assert np.isfinite(o).all() and o.min() > -.3
    return Image.fromarray((o.clip(0, 1) * 255 + .5).astype(np.uint8))
for k in 'rb':
    for i in range(1, 5):
        f = f'assets/media/tk-g-{k}{i}.webp'
        if os.path.exists(f): continue
        t = time.time(); m = Image.open(f'assets/media/jr-g-{k}{i}.webp').convert('RGB'); W, H = m.size; s, y = Z[i]; w, h = round(W * s), round(H * s); x = (W - w) // 2
        up(m.crop((x, round(H * y), x + w, round(H * y) + h))).resize((900, 1350), Image.LANCZOS).save(f, quality=84, method=6); print(f, os.path.getsize(f) // 1024, 'KB', round(time.time() - t), 's', flush=True)
