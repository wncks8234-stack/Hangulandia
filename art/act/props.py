"""탐험 물건 그림 자르기: python3 art/act/props.py <받은 그림 폴더> [이름...] → assets/media/ep-*.webp"""
import sys, os, numpy as np, cv2
from PIL import Image
_s = open('art/act/cut.py').read().split('def gray')[0]; _s = _s.replace("DIR = sys.argv[1] + '/'", "DIR = ''").replace("ONLY = sys.argv[2].split(',') if len(sys.argv) > 2 else []", 'ONLY = []'); exec(_s)
D = sys.argv[1] + '/'; PICK = sys.argv[2:]
SHEET = {  # 그림: (이름들(줄 · 칸 순서), 긴 쪽 크기)
  'ep-items': ('umb umb-o bag plank apple cup cup-w band'.split(), 300),
  'ep-build': ('tower-0 tower-1 lodge-0 lodge-1'.split(), 720),
  'ep-rocks': ('rock-0 rock-1 rock-2 rock-3 boulder slab spring table'.split(), 460),
  'ep-map': (['map'], 760),
  'ep-petal': ('boat-1 boat-0 wall-0 wall-1 rubble paper env lantern'.split(), 560),
  'ep-frame': ('pic-0 pic-1 pic-2 pic-3'.split(), 640),
}
for f, (names, size) in SHEET.items():
    if (PICK and f not in PICK) or not os.path.exists(D + f + '.png'): continue
    q = key(D + f + '.png'); H, W = q.shape[:2]; m = cv2.morphologyEx((q[..., 3] > 90).astype('uint8'), cv2.MORPH_CLOSE, np.ones((9, 9))); n, l, st, ce = cv2.connectedComponentsWithStats(m)
    big = sorted(range(1, n), key=lambda i: -st[i, 4])[:len(names)]; big = sorted(big, key=lambda i: (ce[i][1] > H / 2 if len(names) > 1 else 0, ce[i][0]))
    for i, nm in zip(big, names):
        x, y, w, h = st[i, :4]; mk = cv2.dilate((l == i).astype('uint8'), np.ones((5, 5)))
        for j in range(1, n):
            if j not in big and st[j, 4] > 30 and x - 20 < ce[j][0] < x + w + 20 and y - 40 < ce[j][1] < y + h + 20: mk |= (l == j).astype('uint8'); y2 = min(y, st[j, 1]); h += y - y2; y = y2
        r = q.copy(); r[..., 3] = r[..., 3] * mk; im = Image.fromarray(r[max(0, y-3):y+h+3, max(0, x-3):x+w+3]); im.thumbnail((size, size), Image.LANCZOS); im.save(f'assets/media/ep-{nm}.webp', quality=87, method=6); print(nm, im.size, os.path.getsize(f'assets/media/ep-{nm}.webp') // 1024, 'KB')
