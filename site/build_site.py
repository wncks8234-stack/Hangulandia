#!/usr/bin/env python3
"""coreanayoolmi.com 사이트 폴더(zip) 만들기: 상세 페이지 · 처리방침 · 약관(site/pages) + 학생 공간(site/me)

사용: python3 site/build_site.py <출력 폴더>
"""
import os, re, shutil, sys, zipfile

OUT = sys.argv[1]
DOMAIN = 'https://coreanayoolmi.com'
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
PATHS = {'Main': '/', 'DetailKoH': '/ko', 'Privacy': '/privacy', 'Terms': '/terms'}
# Cloudflare Pages는 .html을 뗀 주소로 파일을 보여 줌(me.html = /me). 200 규칙의 목적지에 .html을 쓰면 돌고 돌아서 안 열림
REDIRECTS = """/ko            /DetailKoH.dc   200
/privacy       /Privacy.dc     200
/terms         /Terms.dc       200
/Home.dc.html  /                    302
/Pay.dc.html   /                    302
/HomeBooked.dc.html /              302
/Clase.dc.html /                   302
/app           https://app.coreanayoolmi.com/    302
/app/*         https://app.coreanayoolmi.com/:splat    302
"""

shutil.rmtree(OUT, ignore_errors=True)
os.makedirs(os.path.join(OUT, '_blob'))
for n in ['og-es.jpg', 'og-ko.jpg']:
    shutil.copyfile(os.path.join(HERE, 'og', n), os.path.join(OUT, n))

import build_pages
pages = build_pages.build(OUT)

# /_blob/<id>: 페이지가 주소로 부르는 그림과 인사 영상(누를 때만 받음). 원본은 site/blobs/
def mime_of(d):
    return ('image/png' if d[:4] == b'\x89PNG' else 'image/webp' if d[8:12] == b'WEBP' else 'image/jpeg' if d[:2] == b'\xff\xd8'
            else 'image/svg+xml' if b'<svg' in d[:300] else 'video/mp4' if d[4:8] == b'ftyp' else 'application/octet-stream')
headers = []
for h in sorted({x for p in pages.values() for x in re.findall(r'/_blob/([0-9a-f]{32})', p)}):
    src = os.path.join(HERE, 'blobs', h)
    if not os.path.exists(src): sys.exit('그림 파일이 없음: site/blobs/' + h)
    shutil.copyfile(src, os.path.join(OUT, '_blob', h))
    headers.append(f'/_blob/{h}\n  Content-Type: {mime_of(open(src, "rb").read(400))}\n  Cache-Control: public, max-age=31536000, immutable\n')
open(os.path.join(OUT, '_headers'), 'w').write(
    '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  X-Frame-Options: SAMEORIGIN\n'
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()\n'
    '  Strict-Transport-Security: max-age=31536000\n'
    "  Content-Security-Policy: object-src 'none'; base-uri 'self'; frame-ancestors 'self'; upgrade-insecure-requests\n\n" + '\n'.join(headers))

open(os.path.join(OUT, '_redirects'), 'w').write(REDIRECTS)

# 학생 공간 /me (로그인 후 화면): me/src/ 조각 + 손글씨 글꼴(쓰는 글자만)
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

# 없는 주소로 들어왔을 때 보여 주는 안내 화면 (Cloudflare Pages가 404.html을 자동으로 써요)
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
print('ok', OUT, zpath)
