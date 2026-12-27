"""내 수업 뒤 그림(씨앗 한옥 · 새싹 돌담길 · 꽃잎 연못) 만들기. 2026-12-27 사장님: PC에서 흐릿함 → 크게, 모바일은 가볍게 따로.
원본 1536x512 를 Real-ESRGAN(x4plus-anime, ncnn)으로 4배 키운 x4-LH|SS|GE.png 를 받아 하늘을 투명하게 하고 세 크기로 저장.
usage: python3 make.py <x4 폴더> <site/me/img>"""
import sys, os, cv2, numpy as np
src, out = sys.argv[1:3]
M = {'LH': (0, 760), 'SS': (776, 1536), 'GE': (836, 1536)}   # 모바일: 대표 건물이 있는 쪽만 (원본 좌표)
for l, (x0, x1) in M.items():
    a = cv2.resize(cv2.imread(f'{src}/x4-{l}.png'), (3072, 1024), interpolation=cv2.INTER_AREA)
    h, w = a.shape[:2]
    # 하늘 = 맨 위에서 이어진 비슷한 색
    g = cv2.GaussianBlur(a, (0, 0), 1.2); m = np.zeros((h + 2, w + 2), np.uint8)
    for x in range(0, w, 64):
        if not m[1, x + 1]:
            cv2.floodFill(g, m, (x, 0), 0, (3, 3, 3), (3, 3, 3), 8 | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    # 연한 덤불까지 번지지 않게: 줄마다 진짜 하늘색을 구해 그 색과 아주 가까운 곳만, 맨 위와 이어진 것만
    pre = m[1:-1, 1:-1] > 0; S = np.zeros((h, 3), np.float32); last = None
    for y in range(h):
        r = a[y][pre[y]]
        if len(r) > 60: last = np.median(r[r[:, 0] >= np.percentile(r[:, 0], 70)], 0)
        S[y] = last
    S = np.stack([np.convolve(np.pad(S[:, c], 20, 'edge'), np.ones(41) / 41, 'valid') for c in range(3)], 1)
    near = (np.abs(g.astype(np.float32) - S[:, None]).max(2) < 9).astype(np.uint8)
    n, lb = cv2.connectedComponents(near, connectivity=4); sky = np.isin(lb, [i for i in np.unique(lb[0]) if i]).astype(np.uint8) * 255
    sky[near == 0] = 0
    al = 255 - cv2.GaussianBlur(sky, (0, 0), 1.3)
    im = np.dstack([a, al]); im[al < 3, :3] = a[4, 4]
    sv = lambda n, i, q: (cv2.imwrite(f'{out}/room-{l}-{n}.webp', i, [cv2.IMWRITE_WEBP_QUALITY, q]), print(l, n, i.shape[1::-1], os.path.getsize(f'{out}/room-{l}-{n}.webp') // 1000, 'KB', '하늘 %d%%' % (100 * (al < 9).mean())))
    pm = lambda i, s: (lambda f: np.dstack([(f[:, :, :3] / np.maximum(f[:, :, 3:], 1e-3)).clip(0, 255), f[:, :, 3:] * 255]).round().astype(np.uint8))(cv2.resize(np.dstack([i[:, :, :3].astype(np.float32) * (i[:, :, 3:] / 255.), i[:, :, 3] / 255.]).astype(np.float32), s, interpolation=cv2.INTER_AREA))
    sv('pc2', im, 82); sv('pc', pm(im, (1920, 640)), 84)
    y0 = 512 - (x1 - x0) * 20 // 39
    sv('m', pm(im[y0 * 2:, x0 * 2:x1 * 2], (1080, 554)), 78)
