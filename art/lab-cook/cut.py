#!/usr/bin/env python3
"""연구소 요리 그림 자르기: python3 art/lab-cook/cut.py <받은 png 폴더>
시트의 배경(진한 분홍이나 흰색)을 지우고 하나씩 잘라 assets/media/lc-*.webp로. 요청문은 prompts.md
  lc-ju<1~5>-<0 통과일 · 1 썬 과일 · 2 간 주스 · p 따르는 병>   lc-ju-e 빈 착즙기   lc-cup 얼음 컵
  lc-ck<1~5>-<1 반죽 · 2 굽기 전 · 3 구운 뒤>   lc-oven-<0 · 1>   lc-ca<1~5>-<1 빵 · 2 크림>
  lc-t-<도구>   lc-i-<재료>   lc-bg-<ju · ck · ca · hid> 배경"""
import os
import sys

import cv2
import numpy as np
from PIL import Image, ImageChops, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
MEDIA = os.path.join(HERE, '..', '..', 'assets', 'media')
FROM = sys.argv[1]


def key(path):
    """바깥과 이어진 배경만 지운다. 가장자리에 밴 분홍은 빼 준다."""
    im = np.array(Image.open(path).convert('RGB')).astype(np.float32)
    h, w = im.shape[:2]
    bg = np.median(np.concatenate([im[:6].reshape(-1, 3), im[-6:].reshape(-1, 3)]), axis=0)
    pink = bg[1] < 90
    if pink:  # 분홍기 = (빨강과 파랑 중 작은 쪽) - 초록
        spill = np.clip(np.minimum(im[..., 0], im[..., 2]) - im[..., 1], 0, 255)
        near = (np.abs(im - bg).sum(2) < 150) | (spill > 165)
    else:
        near = np.abs(im - bg).sum(2) < 26
    near = near.astype(np.uint8)
    flood = near.copy()
    mask = np.zeros((h + 2, w + 2), np.uint8)
    for x in range(0, w, 4):
        for y in (0, h - 1):
            if flood[y, x] == 1:
                cv2.floodFill(flood, mask, (x, y), 2)
    out = flood == 2
    if pink:  # 손잡이 안쪽처럼 막힌 구멍의 분홍도 배경
        n, lab, st, _ = cv2.connectedComponentsWithStats((near == 1).astype(np.uint8))
        for i in range(1, n):
            if st[i, 4] > 60 and np.abs(im[lab == i].mean(0) - bg).sum() < 110:
                out |= lab == i
    a = (~out).astype(np.uint8) * 255
    a = cv2.erode(a, np.ones((3, 3), np.uint8))
    a = cv2.GaussianBlur(a, (0, 0), .9)
    if pink:  # 가장자리 4픽셀: 분홍기를 빼서 외곽선 색으로
        edge = cv2.dilate(out.astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
        s = np.clip(np.minimum(im[..., 0], im[..., 2]) - im[..., 1] - 12, 0, 255)
        im[..., 0] = np.where(edge, im[..., 0] - s * .9, im[..., 0])
        im[..., 2] = np.where(edge, im[..., 2] - s * .9, im[..., 2])
    return np.dstack([np.clip(im, 0, 255).astype(np.uint8), a])


def items(name, rows, handle=False):
    """시트에서 그림을 찾아 줄 · 칸 순서로. rows = 줄마다 몇 개"""
    im = key(os.path.join(FROM, 'hl27-' + name + '.png'))
    solid = (im[..., 3] > 40).astype(np.uint8)
    y = 0
    count = cv2.connectedComponentsWithStats(cv2.erode(solid, np.ones((3, 3), np.uint8)))[2][1:, 4]
    for r in rows if (count > solid.sum() * .02).sum() < sum(rows) else []:  # 서로 붙은 쟁반: 칸 사이에서 가장 얇은 세로줄을 끊는다
        band = solid[y:y + im.shape[0] // len(rows)]
        for i in range(1, r):
            xs = np.flatnonzero(band.any(0))
            mid = xs[0] + (xs[-1] - xs[0]) * i // r
            x = mid - 40 + int(band[:, mid - 40:mid + 40].sum(0).argmin())
            band[:, x - 1:x + 2] = 0
        y += band.shape[0]
    n, lab, st, ce = cv2.connectedComponentsWithStats(solid)
    big = sorted(range(1, n), key=lambda i: -st[i, 4])[:sum(rows)]
    big.sort(key=lambda i: ce[i][1])
    out, k = [], 0
    for r in rows:
        for i in sorted(big[k:k + r], key=lambda i: ce[i][0]):
            x, y, w, h = st[i, :4]
            c = im[y:y + h, x:x + w].copy()
            c[..., 3][lab[y:y + h, x:x + w] != i] = 0
            if handle:  # 흰 시트의 병: 손잡이 안쪽(오른쪽 위) 흰 구멍
                m, hl, hs, hc = cv2.connectedComponentsWithStats((c[..., :3].min(2) > 248).astype(np.uint8))
                for z in range(1, m):
                    if hs[z, 4] > 900 and hc[z][0] > w * .62 and hc[z][1] < h * .55:
                        c[..., 3][cv2.dilate((hl == z).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
            out.append(c)
        k += r
    return out


def save(arr, name, width):
    im = Image.fromarray(arr)
    im = im.crop(im.getchannel('A').getbbox())
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    im.save(os.path.join(MEDIA, f'lc-{name}.webp'), quality=84, method=6)
    print(name, im.size)


def icons():
    """레시피 순서 그림(동그라미): cf-lab-gi-<이름>. (그림, 너비, 왼쪽, 위) 를 차례로 얹는다"""
    sets = {'crane': [('ju2-1', 134, 28, 82), ('t-knife', 122, 44, 48)], 'dial': [('ju1-2', 112, 42, 26)], 'scan': [('cup', 78, 42, 66), ('ju1-p', 92, 78, 22)],
            'pipe': [('ck2-1', 132, 30, 56), ('t-spoon', 22, 98, 16)], 'train': [('ck1-2', 134, 28, 88), ('t-cutter', 82, 54, 28)], 'dict': [('oven-1', 126, 32, 26)],
            'swap': [('t-tin', 122, 34, 58)], 'cream': [('ca1-2', 104, 32, 50), ('t-bag', 50, 112, 22)], 'stack': [('ca3-2', 112, 38, 58), ('i-berry', 48, 70, 20)]}
    big = 192 * 4
    disc = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    ImageDraw.Draw(disc).ellipse((8, 8, big - 8, big - 8), fill='#EAF8F4', outline='#4F7F8F', width=20)
    disc = disc.resize((192, 192), Image.LANCZOS)
    inside = Image.new('L', (big, big), 0)
    ImageDraw.Draw(inside).ellipse((30, 30, big - 30, big - 30), fill=255)
    inside = inside.resize((192, 192), Image.LANCZOS)
    for name, layers in sets.items():
        art = Image.new('RGBA', (192, 192), (0, 0, 0, 0))
        for file, w, x, y in layers:
            im = Image.open(os.path.join(MEDIA, f'lc-{file}.webp')).convert('RGBA')
            im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
            art.alpha_composite(im, (x, y), (0, 0, min(im.width, 192 - x), min(im.height, 192 - y)))
        art.putalpha(ImageChops.multiply(art.getchannel('A'), inside))
        out = Image.alpha_composite(disc, art)
        out.save(os.path.join(MEDIA, f'cf-lab-gi-{name}.webp'), quality=88, method=6)


def main():
    for sheet, name, width in (('cook-05', 'ju{}-0', 380), ('cook-06', 'ju{}-1', 380), ('cook-08', 'ju{}-p', 260),
                               ('cook-10', 'ck{}-1', 360), ('cook-11', 'ck{}-2', 380), ('cook-12', 'ck{}-3', 380),
                               ('cook-14', 'ca{}-1', 380), ('cook-15', 'ca{}-2', 380)):
        for i, c in enumerate(items(sheet, [3, 2], sheet == 'cook-08'), 1):
            save(c, name.format(i), width)
    for c, name in zip(items('cook-07', [3, 3]), ['ju-e'] + [f'ju{i}-2' for i in range(1, 6)]):
        save(c, name, 300)
    save(items('cook-09c', [5])[2], 'cup', 260)
    for i, c in enumerate(items('cook-13', [2])):
        save(c, f'oven-{i}', 420)
    for c, name in zip(items('cook-16', [5, 5]), 'knife pin cutter press bag tin spat sift spoon mitt'.split()):
        if name not in ('pin', 'mitt'):  # 아직 안 쓰는 도구
            save(c, 't-' + name, 260)
    for c, name in zip(items('cook-17', [4, 4, 4]), 'ice coin apple berryh lemon blue chip almond butter rice berry carrot'.split()):
        save(c, 'i-' + name, 100)
    icons()
    if '--no-bg' in sys.argv:
        return
    # 배경: 폰마다 키가 달라서, 관만 지나가는 벽(20~28%)을 뒤집어 가며 이어 붙여 길게 만든다. 위 · 아래는 그대로 (lab.js의 #lbg)
    for k in ('ju', 'ck', 'ca', 'hid'):
        im = Image.open(os.path.join(FROM, f'hl27-labbg-{k}.png')).convert('RGB').resize((940, 1410), Image.LANCZOS)
        a, b = (284, 312) if k == 'ju' else (284, 396)  # 주스 방은 오른쪽 관이 312부터 휘어짐
        n = 448 // (b - a)
        band = im.crop((0, a, 940, b))
        parts = [im.crop((0, 0, 940, b))] + [band.transpose(Image.FLIP_TOP_BOTTOM) if i % 2 == 0 else band for i in range(n)] + [im.crop((0, b, 940, 1410))]
        out = Image.new('RGB', (940, sum(p.height for p in parts)))
        y = 0
        for p in parts:
            out.paste(p, (0, y))
            y += p.height
        out.save(os.path.join(MEDIA, f'lc-bg-{k}.webp'), quality=82, method=6)
        print('bg', k, out.size)


main()
