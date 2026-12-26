#!/usr/bin/env python3
"""한글의 역사 영화 그림 넣기: python3 art/story-films/cut.py <받은 png 폴더>
L1~L6 · S1~S6 · G1~G6 (이름 hl27-L1.png …) → assets/media/film-L1.webp (900×1350), 맵 입구의 작은 그림 film-<L|S|G>-t.webp"""
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MEDIA = os.path.join(HERE, '..', '..', 'assets', 'media')
FROM = sys.argv[1]
COVER = {'L': ('L4', .30), 'S': ('S2', .36), 'G': ('G4', .34)}  # 입구 그림: 어느 장면의 어느 높이

for film in 'LSG':
    for n in range(1, 7):
        name = f'{film}{n}'
        path = next(p for p in (os.path.join(FROM, f'hl27-{name}{x}.png') for x in ('b', '')) if os.path.exists(p))
        im = Image.open(path).convert('RGB').resize((900, 1350), Image.LANCZOS)
        im.save(os.path.join(MEDIA, f'film-{name}.webp'), quality=82, method=6)
        if COVER[film][0] == name:
            top = int(1350 * COVER[film][1])
            im.crop((0, top, 900, top + 573)).resize((440, 280), Image.LANCZOS).save(os.path.join(MEDIA, f'film-{film}-t.webp'), quality=84, method=6)
