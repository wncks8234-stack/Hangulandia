"""흰 배경 시트에서 물건을 오려 냄. cut(path) -> [(x0,y0,x1,y1, RGBA PIL)] 읽는 순서(줄 → 왼쪽부터)."""
import numpy as np, cv2
from PIL import Image

def mask_of(rgb, thr=243, holes=False):
    mn = rgb.min(2); sat = rgb.max(2).astype(int) - mn
    bg = ((mn >= thr) & (sat < 18)).astype(np.uint8)
    h, w = bg.shape
    ff = bg.copy(); m = np.zeros((h + 2, w + 2), np.uint8)
    # 가장자리에서 흰 곳을 채워 바깥 배경을 찾음
    for x in range(0, w, 4):
        for y in (0, h - 1):
            if ff[y, x] == 1: cv2.floodFill(ff, m, (x, y), 2)
    for y in range(0, h, 4):
        for x in (0, w - 1):
            if ff[y, x] == 1: cv2.floodFill(ff, m, (x, y), 2)
    outside = ff == 2
    if holes:  # 테두리 안의 큰 흰 구멍도 배경으로 (창문 유리 등)
        n, l, s, _ = cv2.connectedComponentsWithStats((ff == 1).astype(np.uint8))
        for i in range(1, n):
            if s[i, 4] > holes: outside |= (l == i)
    return ~outside

def alpha_from(rgb, obj):
    a = obj.astype(np.float32)
    # 가장자리 1px 부드럽게 + 흰색과 섞인 테두리 픽셀은 흰색을 빼고 색 복원
    er = cv2.erode(obj.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
    edge = obj & ~er
    mn = rgb.min(2).astype(np.float32)
    ae = np.clip((255 - mn) / 60.0, 0.35, 1.0)
    a[edge] = ae[edge]
    a = cv2.GaussianBlur(a, (3, 3), 0.6) * obj
    out = rgb.astype(np.float32)
    aa = np.maximum(a, 1e-3)[..., None]
    out = np.where(edge[..., None], np.clip((out - (1 - aa) * 255) / aa, 0, 255), out)
    return np.dstack([out.astype(np.uint8), (a * 255).astype(np.uint8)])

def cut(path, min_area=1500, join=9, holes=False, thr=243, rows=None):
    rgb = np.asarray(Image.open(path).convert('RGB'))
    obj = mask_of(rgb, thr, holes)
    obj = cv2.morphologyEx(obj.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    grp = cv2.dilate(obj.astype(np.uint8), np.ones((join, join), np.uint8))
    n, l, s, c = cv2.connectedComponentsWithStats(grp)
    items = []
    for i in range(1, n):
        if s[i, 4] < min_area: continue
        x, y, w, h = s[i, :4]
        sub = (l[y:y + h, x:x + w] == i) & obj[y:y + h, x:x + w]
        rgba = alpha_from(rgb[y:y + h, x:x + w], sub)
        ys, xs = np.nonzero(sub)
        rgba = rgba[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        items.append((x + xs.min(), y + ys.min(), x + xs.max() + 1, y + ys.max() + 1, Image.fromarray(rgba)))
    # 줄 나누기: 세로 가운데로 묶음
    items.sort(key=lambda t: (t[1] + t[3]) / 2)
    rows_ = []
    for it in items:
        cy = (it[1] + it[3]) / 2
        if rows_ and abs(cy - rows_[-1][0]) < (rows or 120): rows_[-1][1].append(it); rows_[-1][0] = np.mean([(a[1] + a[3]) / 2 for a in rows_[-1][1]])
        else: rows_.append([cy, [it]])
    out = []
    for _, r in rows_: out += sorted(r, key=lambda t: t[0])
    return out

def contact(items, path, cell=200):
    W = cell * min(len(items), 7); H = cell * ((len(items) + 6) // 7)
    S = Image.new('RGB', (W, H), (150, 150, 150))
    for i, it in enumerate(items):
        im = it[4].copy(); im.thumbnail((cell - 8, cell - 8))
        S.paste(im, ((i % 7) * cell + 4, (i // 7) * cell + 4), im)
    S.save(path)

def split_row(path, n, thr=243, holes=False):
    """한 줄에 n개가 붙어 있어도 세로 골짜기에서 잘라 n개로"""
    rgb = np.asarray(Image.open(path).convert('RGB'))
    obj = mask_of(rgb, thr, holes)
    obj = cv2.morphologyEx(obj.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)) > 0
    col = obj.sum(0).astype(float); xs = np.nonzero(col > 2)[0]; x0, x1 = xs.min(), xs.max(); w = (x1 - x0) / n
    cuts = [x0]
    for k in range(1, n):
        c = x0 + k * w; a, b = int(c - .25 * w), int(c + .25 * w)
        cuts.append(a + int(np.argmin(col[a:b])))
    cuts.append(x1 + 1)
    out = []
    for a, b in zip(cuts[:-1], cuts[1:]):
        m = np.zeros_like(obj); m[:, a:b] = obj[:, a:b]
        ys, xs_ = np.nonzero(m)
        y0, y1, xa, xb = ys.min(), ys.max() + 1, xs_.min(), xs_.max() + 1
        rgba = alpha_from(rgb[y0:y1, xa:xb], m[y0:y1, xa:xb])
        out.append((xa, y0, xb, y1, Image.fromarray(rgba)))
    return out
