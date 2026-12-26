#!/usr/bin/env python3
"""캔버스 Download HTML → coreanayoolmi.com 사이트 폴더(zip)

사용: python3 build_site.py <캔버스에서 받은 .html> <출력 폴더>
"""
import shutil
import base64, gzip, json, os, re, sys, zipfile

SRC, OUT = sys.argv[1], sys.argv[2]
DOMAIN = 'https://coreanayoolmi.com'
VP = '<meta name="viewport" content="width=device-width, initial-scale=1">'
FAV = ('\n<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">'
       '<link rel="apple-touch-icon" href="/apple-touch-icon.png">')

# 보드 이름(캔버스 frame title)에 들어 있는 말 → 사이트 파일 이름
BOARDS = [
    ('Español (상세페이지)', 'Main'),
    ('한국어 (상세페이지)', 'DetailKoH'),
    ('개인정보 처리방침', 'Privacy'),
    ('이용약관', 'Terms'),
    ('링크 공유 미리보기', 'SharePreview'),
]
# 검색·공유에 쓰는 페이지 정보: (제목, 설명, 공유 그림, 주소, 언어)
OG = {
    'Main': ('Clases de coreano grabadas para hispanohablantes · Coreana Yoolmi',
             'Aprende coreano con las clases grabadas de Yoolmi (unos 50 min), material PDF en cada clase y una app para practicar cada día. La clase 1 es gratis.',
             'og-es.jpg', DOMAIN + '/', 'es'),
    'DetailKoH': ('스페인어권 학생을 위한 녹화 한국어 강의 · Coreana Yoolmi',
                  '율미가 찍은 녹화 강의(약 50분), 강의마다 PDF 교재, 매일 연습하는 앱. 1강은 무료예요.',
                  'og-ko.jpg', DOMAIN + '/ko', 'ko'),
    # 약관 페이지는 처음에 한국어로 열리므로 lang=ko (스페인어 버튼으로 바뀜)
    'Privacy': ('개인정보 처리방침 · Política de privacidad · Coreana Yoolmi',
                '학생 개인정보를 어떻게 모으고 지키는지 안내해요. Cómo Coreana Yoolmi recoge, usa y protege los datos de sus estudiantes.',
                'og-ko.jpg', DOMAIN + '/privacy', 'ko'),
    'Terms': ('이용약관 · Términos de uso · Coreana Yoolmi',
              '강의·결제·환불·앱 이용 조건이에요. Condiciones de las clases, pagos, reembolsos y uso de la app de Coreana Yoolmi.',
              'og-ko.jpg', DOMAIN + '/terms', 'ko'),
}
SOCIAL = ['https://www.instagram.com/coreano.con.yoolmi_', 'https://www.youtube.com/@coreano.con.yoolmi',
          'https://www.tiktok.com/@coreano.con.yoolmi']
# 구글이 읽는 학원 정보(구조화 데이터). 페이지에 실제로 있는 사실만 넣는다.
LD = {
    '@context': 'https://schema.org',
    '@graph': [
        {'@type': 'EducationalOrganization', '@id': DOMAIN + '/#org', 'name': 'Coreana Yoolmi', 'url': DOMAIN + '/',
         'logo': DOMAIN + '/og-es.jpg', 'email': 'coreanayoolmi@gmail.com', 'sameAs': SOCIAL,
         'contactPoint': {'@type': 'ContactPoint', 'contactType': 'customer support', 'telephone': '+82-10-2327-5003',
                          'email': 'coreanayoolmi@gmail.com', 'availableLanguage': ['es', 'ko']}},
        {'@type': 'WebSite', '@id': DOMAIN + '/#site', 'name': 'Coreana Yoolmi', 'url': DOMAIN + '/',
         'inLanguage': ['es', 'ko'], 'publisher': {'@id': DOMAIN + '/#org'}},
    ]}
# 자바스크립트를 못 돌리는 검색 로봇·미리보기용 짧은 본문
NOSCRIPT = {
    'Main': ('Clases de coreano grabadas para hispanohablantes',
             'Clases grabadas de Yoolmi (unos 50 min), material PDF en cada clase y una app para practicar cada día. La clase 1 es gratis.',
             [('/ko', '한국어'), ('/privacy', 'Política de privacidad'), ('/terms', 'Términos de uso')]),
    'DetailKoH': ('스페인어권 학생을 위한 녹화 한국어 강의',
                  '율미가 찍은 녹화 강의(약 50분), 강의마다 PDF 교재, 매일 연습하는 앱. 1강은 무료예요.',
                  [('/', 'Español'), ('/privacy', '개인정보 처리방침'), ('/terms', '이용약관')]),
}
PATHS = {'Main': '/', 'DetailKoH': '/ko', 'Privacy': '/privacy', 'Terms': '/terms'}
# Cloudflare Pages는 .html을 뗀 주소로 파일을 보여 줌(me.html = /me). 200 규칙의 목적지에 .html을 쓰면 돌고 돌아서 안 열림
REDIRECTS = """/ko            /DetailKoH.dc   200
/privacy       /Privacy.dc     200
/terms         /Terms.dc       200
/Home.dc.html  /                    302
/Pay.dc.html   /                    302
/HomeBooked.dc.html /              302
/Clase.dc.html /                   302
/app           https://wncks8234-stack.github.io/Hangulandia/app/    302
/app/*         https://wncks8234-stack.github.io/Hangulandia/app/:splat    302
"""


HERE = os.path.dirname(os.path.abspath(__file__))
LOADER_TEXT = {'Main': 'Plantando tu semilla', 'DetailKoH': '씨앗을 심고 있어요',
               'Privacy': 'Cargando · 불러오는 중', 'Terms': 'Cargando · 불러오는 중'}


ASSETS = {}  # loader-font.woff, ld-seed.webp, ld-sprout.webp, ld-flower.webp (다운로드 파일 안에서 꺼냄)


def b64(name, mime):
    return f'data:{mime};base64,' + base64.b64encode(ASSETS[name]).decode()


def find_loader_assets(page_html):
    """스페인어 페이지 묶음에서 레벨 아이콘 3개(160×160 webp: 씨앗 베이지 · 새싹 초록 · 꽃 분홍)와
    손글씨 글꼴(font/woff)을 찾아, 로딩 문구 글자만 남긴 작은 글꼴을 만든다."""
    import io, subprocess, tempfile
    from PIL import Image
    a, b = block(page_html, '__bundler/manifest'); m = json.loads(page_html[a:b])
    icons = []
    for v in m.values():
        if v['mime'] == 'image/webp':
            data = unpack(v)
            im = Image.open(io.BytesIO(data)).convert('RGBA')
            if im.size == (160, 160):
                px = [p for p in list(im.resize((40, 40)).getdata()) if p[3] > 200]
                r = sum(p[0] for p in px) / len(px); g = sum(p[1] for p in px) / len(px); bl = sum(p[2] for p in px) / len(px)
                icons.append((r, g, bl, data))
    if len(icons) >= 3:
        ASSETS['ld-sprout.webp'] = max(icons, key=lambda c: c[1] - c[0])[3]          # 초록이 가장 강함
        ASSETS['ld-flower.webp'] = max(icons, key=lambda c: c[0] - c[1])[3]          # 분홍(빨강) 가장 강함
        rest = [c for c in icons if c[3] not in (ASSETS['ld-sprout.webp'], ASSETS['ld-flower.webp'])]
        ASSETS['ld-seed.webp'] = rest[0][3]
    fonts = [unpack(v) for v in m.values() if v['mime'] == 'font/woff']
    if fonts:
        with tempfile.TemporaryDirectory() as d:
            src_f = os.path.join(d, 'yh.woff'); out_f = os.path.join(d, 'ld.woff'); txt = os.path.join(d, 't.txt')
            open(src_f, 'wb').write(max(fonts, key=len))
            open(txt, 'w', encoding='utf-8').write('Coreana Yoolmi.·' + ''.join(LOADER_TEXT.values()))
            subprocess.run(['pyftsubset', src_f, f'--text-file={txt}', f'--output-file={out_f}', '--flavor=woff', '--no-hinting'],
                           check=True, capture_output=True)
            ASSETS['loader-font.woff'] = open(out_f, 'rb').read()
    missing = [k for k in ('loader-font.woff', 'ld-seed.webp', 'ld-sprout.webp', 'ld-flower.webp') if k not in ASSETS]
    if missing:
        sys.exit('로딩 화면 파일을 못 찾음: ' + ', '.join(missing))


def loader(name):
    """번들을 푸는 동안 보이는 로딩 화면: 씨앗 → 새싹 → 꽃이 차례로 자란다. 페이지가 열리면 저절로 사라진다."""
    css = ('<style>'
           f"@font-face{{font-family:'YL Load';src:url({b64('loader-font.woff','font/woff')}) format('woff')}}"
           'html:not(.yl-ready),html:not(.yl-ready) body{background:#D8D2EC!important}'
           '#__bundler_loading,#__bundler_placeholder,#__bundler_thumbnail{display:none!important}'
           '#yl-load{position:fixed;inset:0;z-index:10001;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:calc(64vh - 118px);box-sizing:border-box;gap:10px;'
           'background:linear-gradient(180deg,#D8D2EC 0%,#CBC6E8 28%,#ADA9D9 44%,#908DCB 56%,#B3A5DA 62%,#C3D2A4 66%,#C8D8AB 80%,#EDE7EE 100%);color:#3F3129;font-family:"YL Load",-apple-system,sans-serif;overflow:hidden}'
           '#yl-load .yl-logo{display:none}'
           '#yl-load .yl-stage{position:relative;width:104px;height:112px;margin-top:6px}'
           '#yl-load .yl-stage img{position:absolute;left:4px;top:0;width:96px;height:96px;object-fit:contain;opacity:0;animation:ylGrow 3.6s ease-in-out infinite}'
           '#yl-load .yl-stage img:nth-child(2){animation-delay:1.2s}#yl-load .yl-stage img:nth-child(3){animation-delay:2.4s}'
           '#yl-load .yl-ground{position:absolute;left:-8px;right:-8px;bottom:0;height:18px;border-radius:50%;background:#C8D9AC;opacity:.9}'
           '#yl-load .yl-txt{font-size:15px;color:#5B4B57;opacity:.8}'
           '#yl-load .yl-txt b{font-weight:400;animation:ylDot 1.2s infinite}#yl-load .yl-txt b:nth-child(2){animation-delay:.2s}#yl-load .yl-txt b:nth-child(3){animation-delay:.4s}'
           '#yl-load .yl-sp{position:absolute;color:#F4D36B;font-family:-apple-system,sans-serif;animation:ylTw 2.4s ease-in-out infinite}'
           '@keyframes ylGrow{0%{opacity:0;transform:translateY(10px) scale(.6)}7%{opacity:1;transform:translateY(-6px) scale(1.06)}13%{transform:translateY(0) scale(1)}30%{opacity:1;transform:none}36%,100%{opacity:0;transform:scale(.92)}}'
           '@keyframes ylDot{0%,60%,100%{opacity:.2}30%{opacity:1}}'
           '@keyframes ylTw{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}'
           '@media (prefers-reduced-motion:reduce){#yl-load *{animation:none!important}#yl-load .yl-stage img:first-child{opacity:1}}'
           '</style>')
    sp = ''.join(f'<i class="yl-sp" style="left:{x}%;top:{y}%;font-size:{z}px;animation-delay:{d}s">✦</i>'
                 for x, y, z, d in [(18, 22, 16, 0), (78, 18, 22, .6), (30, 70, 12, 1.1), (70, 64, 14, 1.7), (88, 40, 10, .3), (10, 48, 12, 1.4)])
    html = ('<div id="yl-load" role="status" aria-live="polite">' + sp +
            '<div class="yl-logo">Coreana Yoolmi</div>'
            '<div class="yl-stage" aria-hidden="true">'
            f'<img src="{b64("ld-seed.webp","image/webp")}" alt=""><img src="{b64("ld-sprout.webp","image/webp")}" alt=""><img src="{b64("ld-flower.webp","image/webp")}" alt="">'
            '<i class="yl-ground"></i></div>'
            f'<div class="yl-txt">{LOADER_TEXT[name]}<b>.</b><b>.</b><b>.</b></div></div>')
    return css, html


def block(s, t):
    tag = f'<script type="{t}">'
    i = s.index(tag) + len(tag)
    return i, s.index('</script>', i)


def unpack(v):
    b = base64.b64decode(v['data'])
    return gzip.decompress(b) if v.get('compressed') else b


src = open(SRC, encoding='utf-8').read()
i, j = block(src, '__bundler/manifest'); man = json.loads(src[i:j])
i, j = block(src, '__bundler/template'); tpl = json.loads(src[i:j])

# 보드 제목 → 페이지 uuid (바깥 템플릿의 <h2>제목</h2><iframe src="about:blank#uuid">)
found = {}
for m in re.finditer(r'<h2>(.*?)</h2><iframe src="about:blank#([0-9a-f-]{36})', tpl):
    title, uid = m.group(1), m.group(2)
    for key, name in BOARDS:
        if key in title and name not in found:
            found[name] = uid
missing = [n for _, n in BOARDS if n not in found]
if missing:
    sys.exit('보드를 못 찾음: ' + ', '.join(missing))

os.makedirs(OUT, exist_ok=True)

# 공유 미리보기 이미지 (작은 jpg = 한국어, 큰 jpg = 스페인어: 보드 안 순서가 ES → KO)
sp = unpack(man[found['SharePreview']]).decode('utf-8')
a, b = block(sp, '__bundler/manifest'); spm = json.loads(sp[a:b])
a, b = block(sp, '__bundler/template'); spt = json.loads(sp[a:b])
jpgs = [k for k, v in spm.items() if v['mime'] == 'image/jpeg']
jpgs.sort(key=lambda k: spt.find(k))  # 템플릿에 나오는 순서
if len(jpgs) >= 2:
    open(os.path.join(OUT, 'og-es.jpg'), 'wb').write(unpack(spm[jpgs[0]]))
    open(os.path.join(OUT, 'og-ko.jpg'), 'wb').write(unpack(spm[jpgs[1]]))
# 2026-12-23: 녹화 강의로 바뀐 공유 그림(site/og/)이 있으면 그것을 씀
for _n in ['og-es.jpg', 'og-ko.jpg']:
    _p = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'og', _n)
    if os.path.exists(_p):
        shutil.copyfile(_p, os.path.join(OUT, _n))

find_loader_assets(unpack(man[found['Main']]).decode('utf-8'))

for name in ['Main', 'DetailKoH', 'Privacy', 'Terms']:
    s = unpack(man[found[name]]).decode('utf-8')
    a, b = block(s, '__bundler/template'); t = json.loads(s[a:b])
    if 'name="viewport"' not in t:
        t = re.sub(r'(<head[^>]*>)', r'\1\n' + VP, t, count=1)
    s = s[:a] + '\n' + json.dumps(t).replace('</', '<\\u002F') + '\n  ' + s[b:]
    head = VP + FAV
    if name in OG:
        import html as _h
        title, desc, img, url, lang = OG[name]
        e = lambda x: _h.escape(x, quote=True)
        head += (f'\n<meta name="description" content="{e(desc)}">'
                 f'\n<link rel="canonical" href="{url}">')
        if name in ('Main', 'DetailKoH'):  # 같은 내용의 두 언어판을 서로 알려 줌
            head += (f'\n<link rel="alternate" hreflang="es" href="{DOMAIN}/">'
                     f'<link rel="alternate" hreflang="ko" href="{DOMAIN}/ko">'
                     f'<link rel="alternate" hreflang="x-default" href="{DOMAIN}/">')
        head += (f'\n<meta property="og:type" content="website"><meta property="og:url" content="{url}">'
                 f'<meta property="og:site_name" content="Coreana Yoolmi">'
                 f'<meta property="og:locale" content="{"ko_KR" if lang == "ko" else "es_LA"}">'
                 f'\n<meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}">'
                 f'\n<meta property="og:image" content="{DOMAIN}/{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">'
                 f'\n<meta name="twitter:card" content="summary_large_image">'
                 f'\n<meta name="theme-color" content="#FAF6EE">')
        if name == 'Main':
            head += '\n<script type="application/ld+json">' + json.dumps(LD, ensure_ascii=False).replace('</', '<\\/') + '</script>'
        s = re.sub(r'<title>.*?</title>', lambda m: f'<title>{e(title)}</title>', s, count=1)
        s = re.sub(r'<html[^>]*>', f'<html lang="{lang}">', s, count=1)
        if name in NOSCRIPT:
            h1, p, links = NOSCRIPT[name]
            nos = (f'<noscript><main style="max-width:640px;margin:40px auto;padding:0 20px;font-family:sans-serif;color:#3A2E28">'
                   f'<h1>{e(h1)}</h1><p>{e(p)}</p><p>WhatsApp +82 10-2327-5003 · coreanayoolmi@gmail.com</p><p>'
                   + ' · '.join(f'<a href="{u}">{e(t)}</a>' for u, t in links) + '</p></main></noscript>')
            s = s.replace('<body>', '<body>\n' + nos, 1)
    # 페이지가 뜬 뒤에는 템플릿의 <head>로 바뀌므로, 같은 내용을 템플릿에도 넣는다(구글은 뜬 뒤 화면을 읽음)
    a, b = block(s, '__bundler/template'); t = json.loads(s[a:b])
    # 2026-12-07: 번들이 풀린 뒤 화면이 다 그려지기 전, 다듬기 전 화면(로그인 창 등)이 잠깐 보이던 문제.
    # 템플릿 안에도 같은 로딩 화면을 넣고, 첫 화면이 실제로 그려지고 글꼴이 준비된 뒤에 부드럽게 걷어 낸다(최대 9초).
    if name in ('Main', 'DetailKoH'):
        lcss2, lhtml2 = loader(name)
        guard = ('<style>#yl-load{transition:opacity .45s ease}#yl-load.yl-out{opacity:0;pointer-events:none}'
                 '[role=dialog][aria-modal]{visibility:hidden}html.yl-ready [role=dialog][aria-modal]{visibility:visible}</style>')
        scr = ('<script>(function(){var t0=Date.now();function done(){document.documentElement.classList.add("yl-ready");'
               'var l=document.getElementById("yl-load");if(!l)return;l.classList.add("yl-out");setTimeout(function(){if(l.parentNode)l.parentNode.removeChild(l)},520)}'
               'function chk(){var h=document.querySelector(".hero h1");var ok=h&&h.getBoundingClientRect().height>0;'
               'if(ok){var f=document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve();f.then(function(){setTimeout(done,250)});return}'
               'if(Date.now()-t0>9000){done();return}setTimeout(chk,120)}chk()})();</script>')
        # 2026-12-27 렉: 화면 밖 칸의 움직임은 멈추고(다시 보이면 이어짐), 인사 영상은 누를 때만 받는다. 보이는 모습은 그대로.
        guard += '<style>[data-yl-off] *,[data-yl-off] *::before,[data-yl-off] *::after{animation-play-state:paused!important}</style>'
        scr += ('<script>(function(){if(!window.IntersectionObserver)return;var io=new IntersectionObserver(function(es){es.forEach(function(e){'
                'e.isIntersecting?e.target.removeAttribute("data-yl-off"):e.target.setAttribute("data-yl-off","")})},{rootMargin:"160px"}),n=0;'
                'function go(){var s=document.querySelectorAll("main>section,main>div,section");if(s.length<4&&n++<60){setTimeout(go,200);return}[].forEach.call(s,function(x){if(!x._yl){x._yl=1;io.observe(x)}})}go()})();</script>')
        t = re.sub(r'(<video[^>]*?)preload="metadata"', r'\1preload="none"', t)
        t = t.replace('</head>', lcss2 + guard + '</head>', 1)
        t = re.sub(r'(<body[^>]*>)', lambda m: m.group(1) + lhtml2 + scr, t, count=1)
    t = re.sub(r'<meta name="viewport"[^>]*>', '', t, count=1)
    t = re.sub(r'(<head[^>]*>)', lambda m: m.group(1) + '\n' + head, t, count=1)
    if name in OG:
        t = re.sub(r'<title>.*?</title>', lambda m: f'<title>{e(title)}</title>', t, count=1, flags=re.S)
        t = re.sub(r'<html[^>]*>', f'<html lang="{lang}">', t, count=1)
    s = s[:a] + '\n' + json.dumps(t).replace('</', '<\\u002F') + '\n  ' + s[b:]
    s = s.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + head, 1)
    lcss, lhtml = loader(name)
    s = s.replace('</head>', lcss + '\n</head>', 1)
    s = re.sub(r'<div id="__bundler_placeholder">.*?</div>', lambda m: m.group(0) + '\n' + lhtml, s, count=1)
    open(os.path.join(OUT, f'{name}.dc.html'), 'w', encoding='utf-8').write(s)
    if name == 'Main':
        open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(s)

# /_blob/ 그림: 번들러가 JS 글자 안의 /_blob/<id> 주소는 안 바꿔서 배포본에서 깨진다(2026-12-03 QA S1).
# 그래서 그 파일들을 사이트의 /_blob/<id>에 실제로 넣는다. 바이트는 번들 안에서 sha256으로 찾고,
# 번들에 없는 것은 blobs/<id> 폴더(캔버스 에셋에서 받아 둔 것)에서 가져온다. id→sha256 표는 blob_sha.json.
import hashlib
HERE = os.path.dirname(os.path.abspath(__file__))
BLOB_SHA = json.load(open(os.path.join(HERE, 'blob_sha.json')))
by_sha, refs = {}, set()
def scan(s, keep=True):
    if keep: refs.update(re.findall(r'/_blob/([0-9a-f]{32})', s))
    try:
        a, b = block(s, '__bundler/manifest')
    except ValueError:
        return
    for v in json.loads(s[a:b]).values():
        d = unpack(v)
        if v['mime'].startswith('text/html'):
            scan(d.decode('utf-8', 'ignore'), keep)
        else:
            by_sha[hashlib.sha256(d).hexdigest()] = (v['mime'], d)
scan(src, keep=False)  # 그림 바이트는 다운로드 파일 전체(다른 보드 포함)에서 찾음
for name in ['Main', 'DetailKoH', 'Privacy', 'Terms']:
    scan(unpack(man[found[name]]).decode('utf-8'))
os.makedirs(os.path.join(OUT, '_blob'), exist_ok=True)
headers, lost = [], []
for h in sorted(refs):
    data = mime = None
    if BLOB_SHA.get(h) in by_sha:
        mime, data = by_sha[BLOB_SHA[h]]
    elif os.path.exists(os.path.join(HERE, 'blobs', h)):
        data = open(os.path.join(HERE, 'blobs', h), 'rb').read()
        mime = 'image/png' if data[:4] == b'\x89PNG' else 'image/webp' if data[8:12] == b'WEBP' else 'image/jpeg' if data[:2] == b'\xff\xd8' else 'image/svg+xml' if b'<svg' in data[:300] else 'font/woff' if data[:4] == b'wOFF' else 'video/mp4' if data[4:8] == b'ftyp' else 'application/octet-stream'
    if data is None:
        lost.append(h); continue
    open(os.path.join(OUT, '_blob', h), 'wb').write(data)
    headers.append(f'/_blob/{h}\n  Content-Type: {mime}\n  Cache-Control: public, max-age=31536000, immutable\n')
if lost:
    sys.exit('그림 파일을 못 찾음(캔버스 에셋에서 받아 blobs/에 넣고, blob_sha.json에 추가): ' + ', '.join(lost))
# 2026-12-24: 율미 인사 영상(17MB)이 페이지 묶음 안에 통째로 들어가 첫 화면이 26MB가 되던 문제.
# 영상은 묶음에서 빼서 /_blob/<id> 파일로 따로 두고, 페이지는 그 주소로 불러요(재생할 때만 받음, 첫 화면은 가벼움).
_id_by_sha = {v: k for k, v in BLOB_SHA.items()}
for _n in ['Main', 'DetailKoH']:
    _f = os.path.join(OUT, f'{_n}.dc.html'); _s = open(_f, encoding='utf-8').read()
    _a, _b = block(_s, '__bundler/manifest'); _m = json.loads(_s[_a:_b]); _moved = 0
    for _u, _v in list(_m.items()):
        if not _v['mime'].startswith('video/'): continue
        _d = unpack(_v); _h = _id_by_sha.get(hashlib.sha256(_d).hexdigest())
        if not _h: continue
        open(os.path.join(OUT, '_blob', _h), 'wb').write(_d)
        if not any(x.startswith(f'/_blob/{_h}\n') for x in headers):
            headers.append(f'/_blob/{_h}\n  Content-Type: {_v["mime"]}\n  Cache-Control: public, max-age=31536000, immutable\n')
        del _m[_u]; _moved += 1
        _s = _s[:_a] + json.dumps(_m) + _s[_b:]
        _s = _s.replace(_u, f'/_blob/{_h}')
        _a, _b = block(_s, '__bundler/manifest'); _m = json.loads(_s[_a:_b])
    if _moved:
        open(_f, 'w', encoding='utf-8').write(_s)
        if _n == 'Main': open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(_s)
open(os.path.join(OUT, '_headers'), 'w').write(
    '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n'
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n'
    '  Strict-Transport-Security: max-age=31536000\n'
    "  Content-Security-Policy: object-src 'none'; base-uri 'self'; frame-ancestors 'self'; upgrade-insecure-requests\n\n" + '\n'.join(headers))

open(os.path.join(OUT, '_redirects'), 'w').write(REDIRECTS)

# 학생 공간 /me (로그인 후 화면): me/me.src.html + 손글씨 글꼴(쓰는 글자만)
sys.path.insert(0, os.path.join(HERE, 'me'))
import build_me
_me_font = build_me.build(OUT)
with open(os.path.join(OUT, '_headers'), 'a') as _h:
    _h.write(f'\n/_me/{_me_font}\n  Content-Type: font/woff\n  Cache-Control: public, max-age=31536000, immutable\n'
             '\n/_me/me.webmanifest\n  Content-Type: application/manifest+json\n  Cache-Control: no-cache\n'
             '\n/me\n  Cache-Control: no-cache\n  X-Robots-Tag: noindex\n'
             '\n/_me/rain/a/*\n  Cache-Control: public, max-age=604800\n'
             '\n/_me/pdfjs/*\n  Content-Type: text/javascript; charset=utf-8\n  Cache-Control: public, max-age=604800\n')

# 탭 아이콘(파비콘): 토순이 얼굴. blobs/의 토순이 그림에서 만들어요 (Pillow 필요)
FAV_SRC = os.path.join(HERE, 'blobs', '8e150f0461a7f077d1d8513d6d69c049')
def make_favicons(out):
    from PIL import Image, ImageDraw
    im = Image.open(FAV_SRC).convert('RGBA'); im = im.crop(im.getbbox()); W, H = im.size
    side = int(H * 0.66); x0 = max(0, int(W * 0.5 - side / 2) + int(W * 0.02))
    face = im.crop((x0, 0, min(W, x0 + side), side))
    def icon(n):
        S = n * 4; bg = Image.new('RGBA', (S, S), (0, 0, 0, 0))
        ImageDraw.Draw(bg).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * 0.24), fill=(251, 231, 166, 255))
        bg.alpha_composite(face.resize((int(S * 0.92), int(S * 0.92)), Image.LANCZOS), (int(S * 0.04), int(S * 0.07)))
        return bg.resize((n, n), Image.LANCZOS)
    icon(180).save(os.path.join(out, 'apple-touch-icon.png'))
    icon(32).save(os.path.join(out, 'favicon-32.png'))
    icon(48).save(os.path.join(out, 'favicon.ico'), sizes=[(16, 16), (32, 32), (48, 48)])
make_favicons(OUT)

# 없는 주소로 들어왔을 때 보여 주는 안내 화면 (Netlify가 404.html을 자동으로 써요)
open(os.path.join(OUT, '404.html'), 'w', encoding='utf-8').write("""<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Página no encontrada · Coreana Yoolmi</title><meta name="robots" content="noindex">
<link rel="icon" href="/favicon.ico" sizes="any"><link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FAF6EE;color:#3F3129;font-family:system-ui,-apple-system,"Noto Sans KR",sans-serif;text-align:center}
main{padding:32px 24px;max-width:420px}img{width:96px;height:96px;border-radius:24px}h1{font-size:24px;margin:20px 0 8px;font-weight:700}
p{margin:0 0 6px;font-size:16px;line-height:1.7;color:#6B5D52}nav{margin-top:24px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap}
a{display:inline-block;padding:12px 22px;border-radius:999px;border:2px solid #3F3129;color:#3F3129;font-weight:700;text-decoration:none}a.y{background:#F4D36B}</style></head>
<body><main><img src="/apple-touch-icon.png" alt="">
<h1>No encontramos esta página</h1><p>Puede que el enlace haya cambiado.</p>
<p lang="ko">이 주소의 페이지를 찾지 못했어요.</p>
<nav><a class="y" href="/">Ir al inicio</a><a href="/ko" lang="ko">한국어 첫 화면</a></nav></main></body></html>
""")
# 2026-12-26: 저장소를 연결하던 날 앱(main)이 약 30초 홈페이지에 올라갔다. 그때 들어온 브라우저에 남은 앱 서비스워커를 스스로 지우는 파일. 지우지 말 것.
open(os.path.join(OUT, 'sw.js'), 'w').write("""self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())await caches.delete(k);
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  await self.registration.unregister();
  for(const c of cs){try{await c.navigate(c.url)}catch(_){}}
})()));
""")
open(os.path.join(OUT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {DOMAIN}/sitemap.xml\n')
# 2026-12-24 Google Search Console 소유권 확인(구글 로그인 화면에 'Coreana Yoolmi' 이름을 띄우는 브랜딩 인증에 필요). 지우지 말 것.
open(os.path.join(OUT, 'googled68489bda04a0e74.html'), 'w').write('google-site-verification: googled68489bda04a0e74.html')
# 사이트 지도: 검색 엔진에 페이지 목록과 두 언어판 관계를 알려 줌
import datetime
today = datetime.date.today().isoformat()
alt = (f'<xhtml:link rel="alternate" hreflang="es" href="{DOMAIN}/"/>'
       f'<xhtml:link rel="alternate" hreflang="ko" href="{DOMAIN}/ko"/>'
       f'<xhtml:link rel="alternate" hreflang="x-default" href="{DOMAIN}/"/>')
urls = ''.join(f'<url><loc>{DOMAIN}{p}</loc><lastmod>{today}</lastmod>{alt if n in ("Main", "DetailKoH") else ""}</url>\n'
               for n, p in PATHS.items())
open(os.path.join(OUT, 'sitemap.xml'), 'w').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
    'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + urls + '</urlset>\n')

zpath = OUT.rstrip('/') + '.zip'
with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
    for root, _, files in os.walk(OUT):
        if '__pycache__' in root: continue
        for f in sorted(files):
            p = os.path.join(root, f)
            z.write(p, os.path.relpath(p, OUT))
print('ok', found, zpath)
