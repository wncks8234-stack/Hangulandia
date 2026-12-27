"""특별 손님 소피아 · 다니엘 → assets/media/cf-sf_* · cf-dn_* (12/27). 율미와 같은 방식(night1_apply.py)
   python3 art/cafe/guests_apply.py <받은 그림 폴더: sofia-A sofia-B daniel-A daniel-B .png, ref-sofia ref-daniel .jpg>"""
import sys, os, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cut_sheet import cut
IN = sys.argv[1] + '/'; MED = 'assets/media/'; Q = dict(quality=90, method=6)
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'night1_apply.py')).read(); exec(src[src.index('def groups'):src.index('# ---------- 테마')])
for f, k in [('sofia', 'sf'), ('daniel', 'dn')]:
    A = groups(cut(IN + f + '-A.png', min_area=300), 5); B = groups(cut(IN + f + '-B.png', min_area=300), 5)
    sa = 300 / A[0][4].height
    # 동작 장은 서 있는 칸(아쉬움)의 키를 걷기 장과 맞춤
    sb = 300 / B[3][4].height
    def shirt(im):  # 셔츠(푸른 부분)의 평균색
        a = np.asarray(im).astype(float); m = (a[..., 3] > 250) & (a[..., 2] > a[..., 0] + 8) & (a[..., 2] > 170); return a[m][:, :3].mean(0) if m.sum() > 500 else None
    if k == 'dn': dc = shirt(A[0][4]) - shirt(B[3][4]); print('셔츠 색 맞춤', dc.round(1))
    def tint(im):
        if k != 'dn': return im
        a = np.asarray(im).astype(float).copy(); m = (a[..., 3] > 0) & (a[..., 2] > a[..., 0] + 4) & (a[..., 2] > 150); a[m, :3] = np.clip(a[m, :3] + dc, 0, 255); return Image.fromarray(a.astype('uint8'))
    B = [(*x[:4], tint(x[4])) for x in B]
    for G, s, N in ((A, sa, ['0', 'w1', 'w2', 'w3', 'w4']), (B, sb, ['6', '3', '4', '5', 'wave'])):
        for x, n in zip(G, N): im = x[4]; im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS).save(MED + f'cf-{k}_{n}.webp', **Q); print(k, n, round(im.width * s), round(im.height * s))
    im = groups(cut(IN + f'ref-{f}.jpg', min_area=300), 1)[0][4]; im = im.resize((round(im.width * 322 / im.height), 322), Image.LANCZOS); c = Image.new('RGB', (360, 340), Image.open(MED + 'cf-yoolmi_face.webp').convert('RGB').getpixel((4, 4))); c.paste(im, ((360 - im.width) // 2, 20), im); im = c; im.save(MED + f'cf-{k}_face.webp', **Q); print(k, 'face', im.size)
