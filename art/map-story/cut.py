#!/usr/bin/env python3
"""'한글란디아 탐험' 그림 자르기: python3 art/map-story/cut.py <받은 png 폴더>
흰 배경을 지우고 하나씩 잘라 art/map-story/cut/ms-<번호>-<순서>.webp 로. 순서는 요청문(prompts.md)의 순서, 줄마다 왼쪽부터.
탐험은 아직 앱에 없으므로 assets에 넣지 않는다. 만들 때 쓰는 것만 assets/media로 옮길 것."""
import os
import sys

import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'cut')
FROM = sys.argv[1]
ROWS = {1: [5], 2: [5], 3: [5], 4: [5], 5: [5], 6: [5], 7: [5], 8: [4], 9: [4, 4], 10: [4, 4], 11: [2, 5], 12: [6, 6], 13: [2, 2, 2], 14: [2, 2],
        15: [2, 2], 16: [3, 3], 17: [2, 3], 18: [4, 4], 19: [4], 20: [4, 4, 8], 21: [3, 3], 22: [4, 4]}
JOIN = 26  # 이만큼 가까운 조각(놀람 표시, 잠 표시)은 같은 그림


def cut(n, rows):
    im = np.array(Image.open(os.path.join(FROM, f'hl27-ms-{n:02d}.png')).convert('RGB'))
    h, w = im.shape[:2]
    white = (im.min(2) > 246).astype(np.uint8)
    flood, mask = white.copy(), np.zeros((h + 2, w + 2), np.uint8)
    cv2.floodFill(flood, mask, (2, 2), 2)
    out = flood == 2
    alpha = cv2.GaussianBlur(cv2.erode((~out).astype(np.uint8) * 255, np.ones((3, 3), np.uint8)), (0, 0), .8)
    want = sum(rows)
    for gap in (JOIN, 18, 12, 7, 3, 1):  # 옆 그림과 붙으면 더 좁게
        solid = cv2.dilate((alpha > 40).astype(np.uint8), np.ones((gap, gap), np.uint8))
        k, lab, st, ce = cv2.connectedComponentsWithStats(solid)
        big = [i for i in range(1, k) if st[i, 4] > st[1:, 4].max() * .06]
        if len(big) >= want:
            break
    big = sorted(sorted(big, key=lambda i: -st[i, 4])[:want], key=lambda i: st[i, 1] + st[i, 3])
    if len(big) < want:
        print('!! ms-%02d: %d개 가운데 %d개만 나뉨' % (n, want, len(big)))
    # 남은 작은 조각은 가장 가까운 그림에 붙임
    owner = {i: i for i in big}
    for i in range(1, k):
        if i not in owner and st[i, 4] > 120:
            owner[i] = min(big, key=lambda b: max(st[b, 0] - ce[i][0], ce[i][0] - st[b, 0] - st[b, 2], 0) + max(st[b, 1] - ce[i][1], ce[i][1] - st[b, 1] - st[b, 3], 0))
    at, num = 0, 0
    for r in rows:
        for b in sorted(big[at:at + r], key=lambda i: ce[i][0]):
            num += 1
            mine = np.zeros(k, np.uint8)
            mine[[i for i, o in owner.items() if o == b]] = 1
            a = alpha * mine[lab]
            pic = Image.fromarray(np.dstack([im, a]))
            pic = pic.crop(a_box(a))
            pic.thumbnail((480, 480), Image.LANCZOS)
            pic.save(os.path.join(OUT, f'ms-{n:02d}-{num}.webp'), quality=84, method=4)
        at += r


def a_box(a):
    ys, xs = np.flatnonzero(a.any(1)), np.flatnonzero(a.any(0))
    return xs[0], ys[0], xs[-1] + 1, ys[-1] + 1


os.makedirs(OUT, exist_ok=True)
for number, layout in ROWS.items():
    if os.path.exists(os.path.join(FROM, f'hl27-ms-{number:02d}.png')):
        cut(number, layout)
