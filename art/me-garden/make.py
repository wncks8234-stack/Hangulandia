"""홈 '내 앱 정원' 뒤 풍경. 2026-12-27 19:20 율미: "식물 상태 보여주는거 디자인 수정, 지금은 허접한 느낌".
앱 캠프 낮 풍경(vw-camp-*-day)에서 지평선 둘레만 잘라 씀. usage: python3 make.py <저장소>"""
import sys, os
from PIL import Image
R = sys.argv[1]
for l, n, y in (('LH', 'seed', .24), ('SS', 'sprout', .22), ('GE', 'petal', .22)):
    im = Image.open(f'{R}/assets/media/vw-camp-{n}-day.webp').convert('RGB'); w, h = im.size
    c = im.crop((0, int(h * y), w, min(h, int(h * y) + int(w * .74))))
    o = f'{R}/site/me/img/gd/land-{l}.webp'; c.save(o, quality=84, method=6); print(l, im.size, c.size, os.path.getsize(o) // 1000, 'KB')
