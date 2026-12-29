"""상세 페이지(es · ko)와 처리방침 · 약관 만들기: site/pages/의 원본 → 한 파일짜리 페이지 4개. 설명은 site/pages/README.md"""
import base64, gzip, json, os, re, sys, uuid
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
def page(k, M):
    m = M[k]
    if k in ('es', 'ko'):
        t = rd('frame/detail-top.html') + css(k) + rd(k + '.html') + rd(k + '.js') + rd('frame/detail-end.html')
    else: t = rd(k + '.html')
    # 화면 엔진은 onClick 같은 이름을 sc-camel-on-click으로 받음
    t = re.sub(r'(\s)on([A-Z][a-z]+)([A-Z][a-z]+)?=(?="\{\{)', lambda x: x[1] + 'sc-camel-on-' + x[2].lower() + ('-' + x[3].lower() if x[3] else '') + '=', t)
    d = {'HEAD': rd(k + '.head.html').rstrip('\n'), 'LANG': m['lang'], 'TITLE': m['title'], 'LOADCSS': rd('frame/loading.css.html'),
         'LOADER': rd('frame/loading.html').replace('{{LOADTEXT}}', m['loading']), 'FONTS': rd('frame/' + m['fonts']), 'PLACE': m['place'], 'NOSCRIPT': ''}
    if os.path.exists(os.path.join(HERE, k + '.noscript.html')): d['NOSCRIPT'] = '\n' + rd(k + '.noscript.html').rstrip('\n')
    t = fill(t, d)
    man, seen = {}, {}
    use = re.findall(r'@((?:files|frame)/[\w.-]+\.\w+)', t)
    known = [f for f in m['files'] if f[0] in use or (f[0].startswith('frame/') and f[0].endswith('.js'))]
    new = [[f, str(uuid.uuid5(uuid.NAMESPACE_URL, k + f)), MIME[f.rsplit('.', 1)[-1]], False] for f in dict.fromkeys(use) if f not in {x[0] for x in known}]
    for f, u, mime, z in known + new:
        p = os.path.join(HERE, f)
        if not os.path.exists(p): sys.exit(f'그림이 없음: site/pages/{f} ({k})')
        b = open(p, 'rb').read(); seen[f] = u
        man[u] = {'mime': mime, 'compressed': z, 'data': base64.b64encode(gzip.compress(b, 9, mtime=0) if z else b).decode()}
    t = re.sub(r'@((?:files|frame)/[\w.-]+\.\w+)', lambda x: seen[x[1]], t)
    ext = [{'id': i, 'uuid': seen['frame/' + f]} for i, f in m['ext']]
    s = fill(rd('frame/shell.html'), d)
    return s.replace('{{EXT}}', '\n' + json.dumps(ext, separators=(',', ':')) + '\n  ').replace('{{MANIFEST}}', json.dumps(man)).replace('{{TEMPLATE}}', '\n' + js(t) + '\n  ')
def build(out):
    M = json.loads(rd('frame/map.json')); r = {}
    for k in M:
        r[k] = page(k, M); open(os.path.join(out, M[k]['out']), 'w', encoding='utf-8', newline='').write(r[k])
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8', newline='').write(r['es'])
    return r
