"""상세 페이지(es · ko)와 처리방침 · 약관 만들기: site/pages/의 원본 → 페이지 4개(es · ko의 그림 · 글꼴 · 엔진은 _p/ 파일로 따로). 설명은 site/pages/README.md"""
import base64, hashlib, html, io, json, os, re, sys, uuid
from fontTools import subset
HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pages')
MIME = {'jpg': 'image/jpeg', 'webp': 'image/webp', 'png': 'image/png', 'svg': 'image/svg+xml', 'js': 'text/javascript', 'woff2': 'font/woff2', 'woff': 'font/woff'}
def rd(p): return open(os.path.join(HERE, p), encoding='utf-8', newline='').read()
def js(o): return json.dumps(o).replace('</', '<\\u002F')
def fill(s, d):
    for k, v in d.items(): s = s.replace('{{' + k + '}}', v)
    return s
def css(lang):
    other = '/*@ko*/' if lang == 'es' else '/*@es*/'; mine = f'/*@{lang}*/'
    return '\n'.join(l[len(mine):] if l.startswith(mine) else l for l in rd('detail.css').split('\n') if not l.startswith(other))
HAND = 'frame/bff18da6.woff'  # 손글씨
HERO = 'files/3c0c2807.webp'  # 첫 화면 배경(detail.css의 .hero)
FILES = {}  # 떼어 낸 파일: 이름(내용 지문) → 내용. build()가 <출력>/_p/에 씀. 이름이 곧 내용이라 브라우저가 1년 저장해도 옛 그림이 남지 않음
def split(f, b):
    n = hashlib.sha256(b).hexdigest()[:12] + '.' + f.rsplit('.', 1)[-1]; FILES[n] = b; return '/_p/' + n
def letters(t):
    """이 페이지에 나올 수 있는 글자: 원본의 글자 + &이름; + \\uXXXX · css의 \\XXXX + 영어 · 스페인어 기본 글자"""
    return set(html.unescape(t)) | {chr(int(x, 16)) for x in re.findall(r'\\u?([0-9a-fA-F]{4})(?![0-9a-fA-F])', t)} | {chr(c) for c in range(0x20, 0x100)}
def small_font(b, chars):
    """손글씨에서 이 페이지가 쓰는 글자만(글자 모양은 그대로). 학생 공간(build_me.py)과 같은 방법"""
    o = subset.Options(); o.flavor = 'woff'; o.layout_features = ['*']; f = subset.load_font(io.BytesIO(b), o); f.recalcTimestamp = False
    x = subset.Subsetter(o); x.populate(text=''.join(sorted(chars))); x.subset(f); q = io.BytesIO(); subset.save_font(f, q, o); return q.getvalue()
def used_faces(css, chars):
    """구글 글꼴 목록(479칸)에서 이 페이지 글자가 하나도 없는 칸은 뺌. 어차피 받지 않는 칸이라 보이는 것은 같음"""
    C = {ord(c) for c in chars}
    def hit(m):
        u = re.search(r'unicode-range:([^;}]+)', m[0])
        if not u: return m[0]
        for x in u[1].split(','):
            a, _, z = x.strip()[2:].partition('-'); a, z = (a.replace('?', '0'), a.replace('?', 'F')) if '?' in a else (a, z or a)
            if any(int(a, 16) <= c <= int(z, 16) for c in C): return m[0]
        return ''
    return re.sub(r'(?:/\*[^*]*\*/\s*)?@font-face\s*\{[^}]*\}\n?', hit, css)
def page(k, M):
    m = M[k]
    if k in ('es', 'ko'):
        t = rd('frame/detail-top.html') + css(k) + rd(k + '.html') + rd(k + '.js').replace('/*@flow*/', rd('frame/flow.js')) + rd('frame/detail-end.html')
    else: t = rd(k + '.html')
    # 화면 엔진은 onClick 같은 이름을 sc-camel-on-click으로 받음
    t = re.sub(r'(\s)on([A-Z][a-z]+)([A-Z][a-z]+)?=(?="\{\{)', lambda x: x[1] + 'sc-camel-on-' + x[2].lower() + ('-' + x[3].lower() if x[3] else '') + '=', t)
    d = {'HEAD': rd(k + '.head.html').rstrip('\n'), 'LANG': m['lang'], 'TITLE': m['title'], 'LOADCSS': rd('frame/loading.css.html'),
         'LOADER': rd('frame/loading.html').replace('{{LOADTEXT}}', m['loading']), 'FONTS': rd('frame/' + m['fonts']), 'PLACE': m['place'], 'NOSCRIPT': ''}
    if os.path.exists(os.path.join(HERE, k + '.noscript.html')): d['NOSCRIPT'] = '\n' + rd(k + '.noscript.html').rstrip('\n')
    chars = letters(fill(t, dict(d, FONTS='')))
    # 기다리는 화면은 바깥 HTML과 안쪽 틀에 두 번 들어감: 안쪽에는 번호만 두고, 열 때 바깥 것을 다시 씀(shell.html의 @@L)
    ld = []
    def once(x):
        if x[0] not in ld: ld.append(x[0])
        return f'@@L{ld.index(x[0])}@@'
    inner = {n: re.sub(r'data:[\w/+.-]+;base64,[A-Za-z0-9+/=]+', once, d[n]) for n in ('LOADCSS', 'LOADER')}
    t = fill(t, dict(d, FONTS=used_faces(d['FONTS'], chars), **inner))
    # 첫 화면(hero) 아래 그림은 기다리는 화면이 걷힌 뒤에 받음: 글꼴이 먼저 와서 첫 화면이 빨리 나옴(detail-top.html의 data-late).
    # loading은 src보다 앞에 있어야 함: 화면 엔진(React)이 적힌 차례대로 넣어서, 뒤에 있으면 이미 받기 시작함
    lazy = lambda more: lambda x: '<img loading="lazy" ' + more + re.sub(r'\s+loading="lazy"', '', x[0][5:])
    c = t.index('</section>', t.index('class="hero"')); img = r'<img [^>]*@files/[^>]*>'
    t = re.sub(img, lazy(''), t[:c]) + re.sub(img, lazy('data-late="" '), t[c:])
    man, seen = {}, {}
    use = re.findall(r'@((?:files|frame)/[\w.-]+\.\w+)', t)
    known = [f for f in m['files'] if f[0] in use or (f[0].startswith('frame/') and f[0].endswith('.js'))]
    new = [[f, str(uuid.uuid5(uuid.NAMESPACE_URL, k + f)), MIME[f.rsplit('.', 1)[-1]], False] for f in dict.fromkeys(use) if f not in {x[0] for x in known}]
    for f, u, mime, z in known + new:
        p = os.path.join(HERE, f)
        if not os.path.exists(p): sys.exit(f'그림이 없음: site/pages/{f} ({k})')
        # 2026-12-31: 전에는 그림 · 글꼴 · 엔진을 모두 글자로 바꿔 HTML 한 장에 넣어서, 1.9MB를 다 받아야 첫 화면이 나왔음 → 파일로 떼고 HTML에는 주소만
        seen[f] = u; man[u] = {'mime': mime, 'url': split(f, small_font(open(p, 'rb').read(), chars) if f == HAND else open(p, 'rb').read())}
    t = re.sub(r'@((?:files|frame)/[\w.-]+\.\w+)', lambda x: seen[x[1]], t)
    ext = [{'id': i, 'uuid': seen['frame/' + f]} for i, f in m['ext']]
    # 첫 화면을 그리는 데 꼭 필요한 것(엔진 · 글꼴 · 배경)은 HTML을 받는 동안 같이 받기
    first = [f for f in seen if f.startswith('frame/')] + [f for f in seen if f == HERO]
    d['HEAD'] += ''.join('\n<link rel="preload" href="' + man[seen[f]]['url'] + '" as="' + ('script">' if f.endswith('.js') else 'image">' if f == HERO else 'font" type="' + MIME[f.rsplit('.', 1)[-1]] + '" crossorigin>') for f in first)
    s = fill(rd('frame/shell.html'), d)
    return s.replace('{{EXT}}', '\n' + json.dumps(ext, separators=(',', ':')) + '\n  ').replace('{{MANIFEST}}', json.dumps(man)).replace('{{TEMPLATE}}', '\n' + js(t) + '\n  ')
def legal(k, M):
    """약관 · 처리방침: 글이 바로 들어 있는 보통 HTML(2026-12-30). 전에는 자바스크립트가 그려야 글이 보여서, 자동으로 읽는 곳(결제 회사 심사 · 검색)에는 '불러오는 중'만 보였음.
    스크립트가 없으면 두 언어가 다 보이고, 있으면 고른 언어만 보임. 주소에 #es · ?lang=es면 스페인어."""
    m = M[k]; t = rd(k + '.html')
    body = t[t.index('</helmet>') + 9:t.index('</x-dc>')]; own = re.sub(r'<style>\{\{FONTS\}\}</style>', '', t[t.index('<helmet>') + 8:t.index('</helmet>')])
    for l, v in (('ko', 'isKo'), ('es', 'isEs')):
        body, n = re.subn(r'<sc-if value="\{\{' + v + r'\}\}"[^>]*>([\s\S]*?)</sc-if>', lambda x: f'<main class="lg-{l}" lang="{l}">{x[1]}</main>', body); assert n == 1, (k, l)
    for l, on in (('ko', 'toKo'), ('es', 'toEs')):
        body, n = re.subn(r'sc-camel-on-click="\{\{' + on + r'\}\}" aria-pressed="[^"]*" style="[^"]*"', f'data-l="{l}"', body); assert n == 1, (k, on)
    body = body.replace('{{backHref}}', '/')
    assert '{{' not in body and 'sc-' not in re.sub(r'<style[\s\S]*?</style>', '', body), k
    rule = '<style>html[data-l=ko] .lg-es,html[data-l=es] .lg-ko{display:none}.lg-tab{background:transparent;color:#6B5D52}html[data-l=ko] .lg-tab[data-l=ko],html[data-l=es] .lg-tab[data-l=es]{background:#3F3129;color:#FFFFFF}</style>'
    first = '<script>(function(){var d=document.documentElement,h=(location.hash+location.search).toLowerCase(),s="";try{s=localStorage.getItem("yoolmi-web-lang")||""}catch(e){}var l=/#ko|lang=ko/.test(h)?"ko":/#es|lang=es/.test(h)?"es":/^(ko|es)$/.test(s)?s:/^ko/i.test(navigator.language||"")?"ko":"es";d.dataset.l=d.lang=l})()</script>'
    last = '<script>(function(){var d=document.documentElement,b=document.querySelectorAll(".lg-tab"),k=document.querySelector(".lg-back");function p(){var l=d.dataset.l;b.forEach(function(x){x.setAttribute("aria-pressed",x.dataset.l===l)});k.href=l==="ko"?"/ko":"/"}b.forEach(function(x){x.onclick=function(){d.dataset.l=d.lang=x.dataset.l;try{localStorage.setItem("yoolmi-web-lang",x.dataset.l)}catch(e){}p()}});p()})()</script>'
    s = '<!DOCTYPE html>\n<html lang="es"><head>\n<meta charset="utf-8"><title>' + m['title'] + '</title>\n' + rd(k + '.head.html').rstrip('\n') + '\n' + first + '\n' + own + rule + '\n</head><body>' + body + '\n' + last + '\n<style>' + rd('frame/' + m['fonts']) + '</style></body></html>\n'
    def data(x):
        q = os.path.join(HERE, x[1]); return 'data:' + MIME[x[1].rsplit('.', 1)[-1]] + ';base64,' + base64.b64encode(open(q, 'rb').read()).decode()
    return re.sub(r'@((?:files|frame)/[\w.-]+\.\w+)', data, s)
def build(out):
    M = json.loads(rd('frame/map.json')); r = {}
    for k in M:
        r[k] = legal(k, M) if k in ('terms', 'privacy') else page(k, M); open(os.path.join(out, M[k]['out']), 'w', encoding='utf-8', newline='').write(r[k])
    os.makedirs(os.path.join(out, '_p'), exist_ok=True)
    for n, b in FILES.items(): open(os.path.join(out, '_p', n), 'wb').write(b)
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8', newline='').write(r['es'])
    return r
