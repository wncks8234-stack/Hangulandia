"""학생 공간 /me 만들기: python3 build_me.py <출력 폴더>
src/ 안의 조각(order.txt 차례) + 손글씨 글꼴(쓰는 글자만) → <출력>/me.html, <출력>/_me/yh-<hash>.woff"""
import sys, os, re, hashlib
from fontTools import subset
HERE = os.path.dirname(os.path.abspath(__file__))
PUBKEY = 'sb_publishable_e3pnBpIximPrgJNMuiTjOg_QTMkgUlM'  # 공개 키(publishable). 비밀 키 아님.
FONT = os.environ.get('YL_HAND_TTF', os.path.join(HERE, 'hand.woff'))  # 손글씨. 자주 쓰는 한글 2,350자 + 이 저장소에서 쓰는 글자
def source():
    """화면별로 나눈 조각을 order.txt 차례대로 이어 붙임(2026-12-29에 me.src.html 하나를 나눔)"""
    d = os.path.join(HERE, 'src')
    if os.path.exists(os.path.join(HERE, 'me.src.html')):
        sys.exit('site/me/me.src.html은 이제 쓰지 않아요. 고칠 곳은 site/me/src/ 안의 조각이에요. 옮긴 뒤 지워 주세요')
    order = open(os.path.join(d, 'order.txt'), encoding='utf-8').read().split()
    have = {os.path.relpath(os.path.join(r, f), d) for r, _, fs in os.walk(d) for f in fs if f.endswith(('.html', '.css', '.js'))}
    if have != set(order):
        sys.exit('order.txt와 파일이 안 맞음: ' + ', '.join(sorted(have ^ set(order))))
    # 2026-12-30: 모든 js가 한 함수 안에 이어 붙어서, 같은 이름의 함수가 둘이면 뒤의 것이 앞의 것을 덮음(오늘의 카드가 멈춘 까닭) → 겹치면 만들지 않음
    seen, dup = {}, []
    for n in order:
        if n.endswith('.js'):
            for f in re.findall(r'^(?:async )?function ([\w$]+)\s*\(', open(os.path.join(d, n), encoding='utf-8').read(), re.M):
                if f in seen: dup.append(f'{f} ({seen[f]} · {n})')
                seen[f] = n
    if dup: sys.exit('같은 이름의 함수가 둘 있어요. 하나를 다른 이름으로: ' + ', '.join(dup))
    return ''.join(open(os.path.join(d, n), encoding='utf-8', newline='').read() for n in order)
def build(out):
    src = source()
    # 앱과 같이 쓰는 AI 말(앱 ↔ 강의 · 교재 균형)
    src = src.replace('/*__HLBAL__*/', open(os.path.join(HERE, '..', '..', 'src', 'shared', 'balance.js'), encoding='utf-8').read())
    chars = set(re.sub(r'<[^>]+>', '', src)) | set('0123456789US$·,.!¡¿?()- ')
    chars = ''.join(sorted(c for c in chars if not c.isspace() or c == ' '))
    o = subset.Options(); o.flavor = 'woff'; o.layout_features = ['*']
    f = subset.load_font(FONT, o); s = subset.Subsetter(o); s.populate(text=chars); s.subset(f)
    have = f.getBestCmap(); miss = [c for c in chars if '가' <= c <= '힣' and ord(c) not in have]
    if miss: print('손글씨에 없는 글자(다른 글씨체로 보임):', ''.join(miss))
    os.makedirs(os.path.join(out, '_me'), exist_ok=True)
    tmp = os.path.join(out, '_me', 'yh.woff'); subset.save_font(f, tmp, o)
    h = hashlib.sha256(open(tmp, 'rb').read()).hexdigest()[:10]
    name = f'yh-{h}.woff'; os.replace(tmp, os.path.join(out, '_me', name))
    html = src.replace('__HAND__', '/_me/' + name).replace('__PUBKEY__', PUBKEY)
    open(os.path.join(out, 'me.html'), 'w', encoding='utf-8').write(html)
    import shutil
    shutil.copytree(os.path.join(HERE, 'pdfjs'), os.path.join(out, '_me', 'pdfjs'), dirs_exist_ok=True)
    shutil.copytree(os.path.join(HERE, 'img'), os.path.join(out, '_me', 'img'), dirs_exist_ok=True)
    shutil.copytree(os.path.join(HERE, 'free'), os.path.join(out, '_me', 'free'), dirs_exist_ok=True)  # 2026-12-24 율미: 결제 전 씨앗 교재 맛보기 6쪽
    import subprocess, sys as _s; subprocess.check_call([_s.executable, os.path.join(HERE if 'HERE' in globals() else os.path.dirname(os.path.abspath(__file__)), '..', '..', 'src', 'rain', 'build_rain.py')])  # 단어 비(내 식물 지키기)
    shutil.copytree(os.path.join(HERE, 'rain'), os.path.join(out, '_me', 'rain'), dirs_exist_ok=True)  # 2026-12-26 율미: 단어 비(내 식물 지키기). 원본 src/rain
    shutil.copy(os.path.join(HERE, 'pdfjs-LICENSE.txt'), os.path.join(out, '_me', 'pdfjs-LICENSE.txt'))
    shutil.copy(os.path.join(HERE, 'me.webmanifest'), os.path.join(out, '_me', 'me.webmanifest'))  # 2026-12-25 홈 화면 바로가기(학생 공간)
    shutil.copy(os.path.join(HERE, 'voc-mid.json'), os.path.join(out, '_me', 'voc-mid.json'))  # 중급 단어(꽃잎, tools/vocmid)
    shutil.copy(os.path.join(HERE, 'voc.json'), os.path.join(out, '_me', 'voc.json'))  # 단어장 만들기: 앱 단어 탐험 단어(src/data/quiz/words.json)
    return name
if __name__ == '__main__':
    print(build(sys.argv[1]))
