"""3D 카페 방 규칙(12/20) 검사·맞추기: 벽지·바닥 무늬 밝기와 대비.
규칙: 벽지 밝기 L≥225, 대비(밝기 표준편차)≤20 / 바닥 L 200~245, 대비≤15. 벽이 가장 밝고, 바닥은 한 단계 어둡고, 가구가 가장 진해야 물건이 읽힘.
쓰는 법: python3 tools/cafe-art/room_rules.py [--fix]   (고칠 때 원본은 tools/cafe-art/orig/ 에 둠)"""
import sys, os, glob, shutil, numpy as np, cv2
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MED = os.path.join(ROOT, 'assets/media'); ORIG = os.path.join(ROOT, 'tools/cafe-art/orig')
RULE = {'wp': (225, 255, 20), 'fl': (200, 245, 15)}
fix = '--fix' in sys.argv; bad = 0
for f in sorted(glob.glob(MED + '/cf-r-wp-*.webp') + glob.glob(MED + '/cf-r-fl-*.webp')):
    k = 'wp' if '-wp-' in f else 'fl'; lo, hi, cmax = RULE[k]
    o = os.path.join(ORIG, os.path.basename(f)); src = o if (fix and os.path.exists(o)) else f
    lab = cv2.cvtColor(np.asarray(Image.open(src).convert('RGB')), cv2.COLOR_RGB2LAB).astype(np.float32)
    L = lab[..., 0]; m, s = L.mean(), L.std(); ok = lo <= m <= hi and s <= cmax
    msg = f'{os.path.basename(f)[5:-5]:22} L {m:.0f} 대비 {s:.0f}'
    if ok and (src == f or not fix): print(msg, 'ok'); continue
    if not fix: print(msg, '규칙 밖'); bad += 1; continue
    if not os.path.exists(o): shutil.copy(f, o)
    k2 = min(1, cmax * .85 / max(s, 1)); t = min(max(m, lo + 6), hi - 4)
    L2 = t + (L - m) * k2; lab[..., 0] = L2
    lab[..., 1:] = 128 + (lab[..., 1:] - 128) * (.75 if m < lo else 1)  # 많이 밝힐 땐 색도 조금 연하게
    out = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    Image.fromarray(out).save(f, quality=90, method=6); print(msg, '→ 맞춤', f'L {L2.mean():.0f} 대비 {L2.std():.0f}')
sys.exit(1 if bad else 0)
