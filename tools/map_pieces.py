"""맵과 챕터 화면의 강의 조각 그림: 학생 화면 퍼즐 그림(site/me/img/hero-LH-강.webp)에서 얼굴 · 물건이 잘리지 않게 자름.
값 = 조각 몸통의 [왼쪽, 위, 너비]. 몸통 84 x 76에 볼록한 곳 18씩 더해서 자름. 새 강의가 나오면 여기와 heroes.js의 JN, site/me/src/js/19-class-enter.js의 CRJ에 더하기."""
import os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
W = {1: [(265, 165, 300), (500, 330, 245), (725, 110, 345)], 2: [(265, 165, 300), (520, 325, 200), (730, 105, 330)],
     3: [(240, 170, 325), (552, 372, 225), (730, 105, 330)], 4: [(290, 215, 325), (472, 75, 205), (690, 80, 330)]}
for n, P in W.items():
    im = Image.open(f'{R}/site/me/img/hero-LH-{n}.webp').convert('RGB')
    for i, (x, y, w) in enumerate(P):
        u = w / 84
        im.crop((round(x - 18 * u), round(y - 18 * u), round(x + 102 * u), round(y + 94 * u))).resize((480, 448), Image.LANCZOS).save(f'{R}/assets/media/jr-l-{n}-{i + 1}.webp', quality=82, method=6)
