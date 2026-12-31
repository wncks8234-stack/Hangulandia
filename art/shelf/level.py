"""책장을 레벨 색으로 (2026-12-30 10:39 사장님: 씨앗 · 새싹 글자 대신 색으로만). 새 그림을 그리지 않고 있던 챗GPT 그림에서 색과 자리만 바꿈
sh-top.webp(초록 단청 판 = 새싹) → sh-top-LH(노랑) · sh-top-GE(분홍) / sh-radio-src.webp(액자 둘) → sh-radio1(액자 하나 + 무전기). python3 art/shelf/level.py"""
from PIL import Image
import numpy as np, os
M = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/media/')
top = Image.open(M + 'sh-top.webp').convert('RGBA'); a = np.asarray(top).astype(float); H, W = a.shape[:2]
y0, y1 = 236, 336; box = a[y0:y1, 40:960]
green = np.median(a[255:325, 80:380, :3].reshape(-1, 3), axis=0)
d = np.abs(box[..., :3] - green).max(axis=2); k = np.clip((46 - d) / 26, 0, 1)
# 연꽃 잎은 그대로: 가운데 연꽃 자리에서는 판 색과 거의 같은 곳만
yy, xx = np.mgrid[y0:y1, 40:960]; mid = (xx > 405) & (xx < 597) & (yy > 250); k = np.where(mid, np.clip((26 - d) / 6, 0, 1), k)
for lv, c in (('LH', (246, 214, 124)), ('GE', (248, 206, 204))):
    o = a.copy(); sh = box[..., :3] - green; o[y0:y1, 40:960, :3] = box[..., :3] * (1 - k[..., None]) + np.clip(np.array(c) + sh * .8, 0, 255) * k[..., None]
    Image.fromarray(np.clip(o, 0, 255).astype('uint8'), 'RGBA').save(M + f'sh-top-{lv}.webp', quality=92, method=6)
r = Image.open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'sh-radio-src.webp')).convert('RGBA'); f, t = r.crop((0, 60, 201, 321)), r.crop((250, 0, 575, 321))
o = Image.new('RGBA', (201 + 34 + 325, 321)); o.paste(f, (0, 60)); o.paste(t, (235, 0)); o.save(M + 'sh-radio1.webp', quality=92, method=6); print(green, o.size)
# 2026-12-31 15:00 사장님: 지붕 아래 연꽃을 지움. 옆 판의 색을 줄마다 이어 채움
for n in ('', '-LH', '-GE'):
    a = np.asarray(Image.open(M + f'sh-top{n}.webp').convert('RGBA')).astype(float).copy(); L, Q = a[:, 368:392].mean(1), a[:, 612:636].mean(1)
    for x in range(392, 612): t = (x - 392) / 220; a[236:345, x] = (L * (1 - t) + Q * t)[236:345]
    Image.fromarray(np.clip(a, 0, 255).astype('uint8'), 'RGBA').save(M + f'sh-top{n}.webp', quality=92, method=6)
