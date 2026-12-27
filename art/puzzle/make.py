#!/usr/bin/env python3
"""챕터 퍼즐 조각 3개의 두께 · 빛 · 종이 질감 (2026-12-27 사장님: 입체적으로 부드럽게).
python3 art/puzzle/make.py → assets/media/pz-0~2.webp (조각 위에 얹는 투명 그림). 모양은 Mapa.dc.html의 lxc0~2와 같아야 함"""
import os
import cairocffi as C
import cv2
import numpy as np
from PIL import Image
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'media')
S, W, H = 3, 300, 188


def knob(c, x, down=True):
    """x 자리의 세로 이음매. 오른쪽으로 볼록"""
    if down:
        c.line_to(x, 76); c.curve_to(x, 83, x + 7, 82, x + 10.5, 79); c.curve_to(x + 16, 73, x + 27, 77, x + 27, 94)
        c.curve_to(x + 27, 111, x + 16, 115, x + 10.5, 109); c.curve_to(x + 7, 106, x, 105, x, 112); c.line_to(x, H)
    else:
        c.line_to(x, 112); c.curve_to(x, 105, x + 7, 106, x + 10.5, 109); c.curve_to(x + 16, 115, x + 27, 111, x + 27, 94)
        c.curve_to(x + 27, 77, x + 16, 73, x + 10.5, 79); c.curve_to(x + 7, 82, x, 83, x, 76); c.line_to(x, 0)


def mask(i):
    s = C.ImageSurface(C.FORMAT_A8, W * S, H * S); c = C.Context(s); c.scale(S, S)
    a, b = i * 100, (i + 1) * 100
    c.move_to(a, 0); c.line_to(b, 0)
    knob(c, b) if i < 2 else c.line_to(b, H)
    c.line_to(a, H)
    knob(c, a, False) if i else c.line_to(a, 0)
    c.close_path(); c.fill()
    return np.frombuffer(bytes(s.get_data()), np.uint8).reshape(H * S, s.get_stride())[:, :W * S].astype(np.float32) / 255


def main():
    rng = np.random.default_rng(7)
    # 종이결: 가는 가로 · 세로 올 + 고운 알갱이
    g = rng.normal(0, 1, (H * S, W * S)).astype(np.float32)
    grain = cv2.GaussianBlur(g, (0, 0), 1.1) * 2.2 + cv2.GaussianBlur(g, (0, 0), 6, sigmaY=.7) * 2.4 + cv2.GaussianBlur(g[:, ::-1], (0, 0), .7, sigmaY=6) * 2.4
    grain /= grain.std()
    for i in range(3):
        m0 = mask(i)
        P = 24
        m = cv2.copyMakeBorder(m0, P, P, P, P, cv2.BORDER_CONSTANT, value=0)
        d = cv2.distanceTransform((m > .5).astype(np.uint8), cv2.DIST_L2, 5)
        e = (d > .75 * S).astype(np.float32)                       # 조각 사이 틈
        e = (cv2.GaussianBlur(e, (0, 0), 2.6 * S) > .5).astype(np.float32) * (d > .6 * S)   # 모서리를 둥글게
        soft = cv2.GaussianBlur(e, (0, 0), .8)
        d2 = cv2.distanceTransform((e > .5).astype(np.uint8), cv2.DIST_L2, 5) / S
        t = np.clip(d2 / 7.5, 0, 1); h = np.sqrt(1 - (1 - t) ** 2) * 7.0    # 둥글게 솟은 옆면
        h = cv2.GaussianBlur(h.astype(np.float32), (0, 0), 1.5 * S)
        gx = cv2.Sobel(h, cv2.CV_32F, 1, 0, ksize=3) / 8 * S; gy = cv2.Sobel(h, cv2.CV_32F, 0, 1, ksize=3) / 8 * S
        n = np.sqrt(gx * gx + gy * gy + 1); L = np.array([-.5, -.68, .54])
        lum = (-gx * L[0] - gy * L[1] + L[2]) / n - L[2]               # 평평한 곳 = 0
        v = lum[P:-P, P:-P] * 1.05 + grain * .016
        hi = np.clip(v, 0, 1) * .85; lo = np.clip(-v, 0, 1) * .74
        al = np.maximum(hi, lo); col = np.where(hi > lo, 255, 0).astype(np.float32)
        s1 = soft[P:-P, P:-P]   # 틈은 판 색으로 덮음
        A = al * s1 + (m0 > .02) * (1 - s1); Cc = np.where(A > 0, (col * al * s1 + 11 * (m0 > .02) * (1 - s1)) / np.maximum(A, 1e-4), 0)
        A = A * np.clip(m0 * 1.0, 0, 1)
        im = np.dstack([Cc * 1.0, Cc * .985, Cc * .95, A * 255])
        im = np.clip(im, 0, 255).astype(np.uint8)                  # BGRA: 빛은 살짝 따뜻하게
        im[..., 0] = np.clip(Cc * .93, 0, 255); im[..., 1] = np.clip(Cc * .975, 0, 255); im[..., 2] = np.clip(Cc, 0, 255)
        x0 = max(0, i * 100 * S); x1 = min(W * S, ((i + 1) * 100 + 28) * S)
        Image.fromarray(cv2.cvtColor(im[:, x0:x1], cv2.COLOR_BGRA2RGBA)).save(os.path.join(R, f'pz-{i}.webp'), quality=55, alpha_quality=88, method=6)
        print(i, im[:, x0:x1].shape, os.path.getsize(os.path.join(R, f'pz-{i}.webp')) // 1024, 'KB')


main()
