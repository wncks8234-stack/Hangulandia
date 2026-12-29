"""학생 공간을 무료 · 유료로 나눠 찍기: python3 site/me/view.py ['#/lesson/LH-1'] [ko|es]
→ /tmp/me-view.png 한 장(무료 폰 · 유료 폰 / 무료 컴퓨터 · 유료 컴퓨터). 보기용 가짜 학생이라 로그인 · 영상 · 교재는 안 열림"""
import sys, os, tempfile, threading, functools, http.server
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_me
from PIL import Image
from playwright.sync_api import sync_playwright
where = sys.argv[1] if len(sys.argv) > 1 else '#/'; ln = sys.argv[2] if len(sys.argv) > 2 else 'ko'
out = tempfile.mkdtemp(); build_me.build(out)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=out)); threading.Thread(target=srv.serve_forever, daemon=True).start()
shots, errs = [], []
with sync_playwright() as p:
    exe = '/usr/bin/google-chrome'
    b = p.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox'])
    for w, h in ((390, 844), (1280, 800)):
        for who, q in (('무료', '&none=1'), ('유료', '')):
            c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700, locale=ln, reduced_motion='reduce'); g = c.new_page()
            g.on('pageerror', lambda e, t=f'{who} {w}': errs.append(f'{t}: {e}'))
            g.goto(f'http://127.0.0.1:{srv.server_port}/me.html?demo=1&parts=1{q}{where}'); g.wait_for_timeout(4500)
            f = os.path.join(out, f'{w}{q}.png'); g.screenshot(path=f); shots.append(Image.open(f)); c.close()
    b.close()
W = 1280 * 2 + 20; im = Image.new('RGB', (W, 844 + 820), 'white')
im.paste(shots[0], (445, 0)); im.paste(shots[1], (1745, 0)); im.paste(shots[2], (0, 864)); im.paste(shots[3], (1300, 864))
im.resize((W // 2, im.height // 2)).save('/tmp/me-view.png'); print('/tmp/me-view.png (왼쪽 무료, 오른쪽 유료) 오류', errs or 0)
