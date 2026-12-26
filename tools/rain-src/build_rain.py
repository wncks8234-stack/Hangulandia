"""단어 비 만들기. 원본은 tools/rain-src/index.html 하나.
웹(내 식물 지키기) → site/me/rain/ : python3 tools/rain-src/build_rain.py
손글씨 글꼴은 게임에 나오는 글자만 남김. 순위의 다른 학생 이름에 없는 글자는 기본 글꼴로 보임."""
import os, re, shutil, sys
H = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(H, '..', '..')
OUT = os.path.join(R, 'site', 'me', 'rain')
# 앱(모닥불) → 그림 · 글꼴은 앱의 media/ 것을 그대로 쓰고, 새로 들어가는 것은 index.html과 words.js 둘. tools/build.py가 부름: build_rain.py --app <앱 폴더>
APP = {'a/tent2.webp': 'camp-tent-sprout.webp', 'a/carrot.webp': 'qf-carrot.webp', 'a/night.webp': 'vw-camp-seed-night.webp', 'a/yoolmi-hand.woff': 'cf-yoolmi_hand.woff'}
if len(sys.argv) > 2 and sys.argv[1] == '--app':
    out = os.path.join(sys.argv[2], 'rain'); os.makedirs(os.path.join(out, 'a'), exist_ok=True)
    h = open(os.path.join(H, 'index.html'), encoding='utf-8').read()
    h = h.replace('<script src="a/sounds.js"></script>', '')
    h = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', h)
    h = re.sub(r'(?<![\w/])(?:' + '|'.join(re.escape(k) for k in APP) + ')', lambda m: '../media/' + APP[m[0]], h)
    h = re.sub(r'(?<![\w/])a/(?=camp-|campfire-|side-bag|tos-gardener)', '../media/', h)
    for m in set(re.findall(r'\.\./media/([\w.-]+\.(?:webp|woff))', h)):
        if not os.path.exists(os.path.join(R, 'assets', 'media', m)): sys.exit('단어 비: media/' + m + ' 없음')
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(h)
    shutil.copy(os.path.join(H, 'a', 'words.js'), os.path.join(out, 'a', 'words.js'))
    sys.exit(0)
from fontTools import subset
src = open(os.path.join(H, 'index.html'), encoding='utf-8').read()
html = src.replace('<title>단어 비</title>', '<title>단어 비 · Lluvia de palabras</title>')
html = html.replace('<script src="a/sounds.js"></script>', "<script>window.RAIN_MODE='plant'</script>")
html = re.sub(r'<meta name="claude:search"[^>]*>\n?', '<meta name="robots" content="noindex">\n', html)
assert "RAIN_MODE='plant'" in html
shutil.rmtree(OUT, ignore_errors=True); os.makedirs(os.path.join(OUT, 'a'))
names = set(re.findall(r'a/([\w.-]+\.(?:webp|js|mp3))', html)) | {f for f in os.listdir(os.path.join(H, 'a')) if re.match(r'(p-|field-|camp-flame-)', f)}
for n in sorted(names):
    p = os.path.join(H, 'a', n)
    if os.path.exists(p): shutil.copy(p, os.path.join(OUT, 'a', n))
words = open(os.path.join(H, 'a', 'words.js'), encoding='utf-8').read()
syl = ''.join(chr(0xAC00 + i) for i in range(0, 11172, 28))  # 치는 중에 나오는 받침 없는 글자
chars = set(html) | set(words) | set(syl) | set(map(chr, range(32, 127))) | set('ÁÉÍÓÚÜÑáéíóúüñ¡¿·×º○→›')
o = subset.Options(); o.flavor = 'woff'; o.layout_features = ['*']
f = subset.load_font(os.path.join(H, 'a', 'yoolmi-hand.woff'), o); s = subset.Subsetter(o); s.populate(text=''.join(c for c in chars if c >= ' ')); s.subset(f)
subset.save_font(f, os.path.join(OUT, 'a', 'yoolmi-hand.woff'), o)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('rain', len(os.listdir(os.path.join(OUT, 'a'))), 'files', sum(os.path.getsize(os.path.join(OUT, 'a', x)) for x in os.listdir(os.path.join(OUT, 'a'))) // 1024, 'KB')
