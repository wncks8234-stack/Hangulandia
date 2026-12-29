"""상세 페이지 찍기: python3 site/view.py [full] → /tmp/site-view.png (왼쪽부터 스페인어 폰 · 한국어 폰 · 스페인어 컴퓨터 · 한국어 컴퓨터)"""
import sys, os, tempfile, threading, functools, http.server
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_pages
from PIL import Image
from playwright.sync_api import sync_playwright
full = 'full' in sys.argv; out = tempfile.mkdtemp(); build_pages.build(out)
os.symlink(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'blobs'), os.path.join(out, '_blob'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=out)); threading.Thread(target=srv.serve_forever, daemon=True).start()
ims, errs = [], []
with sync_playwright() as p:
    exe = '/usr/bin/google-chrome'; b = p.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        for f in ('Main', 'DetailKoH'):
            g = b.new_page(viewport={'width': w, 'height': h}); g.on('pageerror', lambda e, t=f'{f} {w}': errs.append(f'{t}: {e}'))
            g.goto(f'http://127.0.0.1:{srv.server_port}/{f}.dc.html'); g.wait_for_timeout(10000)
            if full:
                for y in range(0, g.evaluate('document.documentElement.scrollHeight'), 600): g.evaluate(f'scrollTo(0,{y})'); g.wait_for_timeout(250)
                g.evaluate('scrollTo(0,0)'); g.wait_for_timeout(400)
            q = os.path.join(out, f'{f}{w}.png'); g.screenshot(path=q, full_page=full); ims.append(Image.open(q)); g.close()
    b.close()
W = sum(i.width for i in ims) + 60; im = Image.new('RGB', (W, max(i.height for i in ims)), 'white'); x = 0
for i in ims: im.paste(i, (x, 0)); x += i.width + 20
k = min(1, 2400 / im.width); im.resize((int(im.width * k), int(im.height * k))).save('/tmp/site-view.png'); print('/tmp/site-view.png', im.size, '오류', errs or 0)
