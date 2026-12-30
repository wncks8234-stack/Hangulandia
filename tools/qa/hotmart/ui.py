"""결제 방법 고르기 화면 시험: python3 tools/qa/hotmart/ui.py → /tmp/hm-*.png"""
import sys, os, tempfile, threading, functools, http.server
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..'); sys.path.insert(0, os.path.join(R, 'site', 'me'))
import build_me
from playwright.sync_api import sync_playwright
out = tempfile.mkdtemp(); build_me.build(out)
M = os.path.join(out, 'me.html'); t = open(M, encoding='utf-8').read(); assert t.count('function hmMx(') == 1; open(M, 'w', encoding='utf-8').write(t.replace('function hmMx(', 'window.__E=function(s){return eval(s)};function hmMx('))  # 시험용 손잡이
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=out)); threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = 0
def ok(n, c, x=''):
    global bad; print('ok  ' if c else 'BAD ', n, x if not c else ''); bad += 0 if c else 1
with sync_playwright() as p:
    exe = '/usr/bin/google-chrome'; b = p.chromium.launch(executable_path=exe if os.path.exists(exe) else None, args=['--no-sandbox'])
    for w, h, ln in ((390, 844, 'ko-KR'), (320, 568, 'es-MX'), (1280, 800, 'es-MX')):
        c = b.new_context(viewport={'width': w, 'height': h}, is_mobile=w < 700, has_touch=w < 700, locale=ln, timezone_id='America/Mexico_City', reduced_motion='reduce'); g = c.new_page(); er = []
        g.on('pageerror', lambda e: er.append(str(e)))
        c.route('https://pay.hotmart.com/**', lambda r: r.fulfill(body='<h1>hotmart</h1>', content_type='text/html'))
        E = lambda x: g.evaluate('s=>{const r=__E(s);return typeof r==="boolean"?r:null}', x)
        g.goto(f'http://127.0.0.1:{srv.server_port}/me.html?demo=1&none=1&hm=1#/pick'); g.wait_for_timeout(2500)
        E("(()=>{const o=rpc;window.CALLS=[];rpc=(n,a)=>{CALLS.push([n,a]);if(n==='pay_hotmart_ticket')return Promise.resolve(window.HMR||{ok:true,url:'https://pay.hotmart.com/A1?sck=abc'});return o(n,a);};payOpen=()=>true;myUid=()=>'u';route();})()"); g.wait_for_timeout(700)
        k = f'{w} {ln[:2]}'
        E("buy('LH')"); g.wait_for_selector('.hmr'); g.wait_for_timeout(400)
        ok(k + ' 두 가지가 나옴', g.locator('.hmr').count() == 2, g.locator('.hmr').count())
        ok(k + ' 창이 화면 안', g.evaluate("()=>{const r=document.querySelector('.bm').getBoundingClientRect(),b=document.querySelector('.bmbd');return r.left>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&b.scrollWidth<=b.clientWidth}"))
        g.screenshot(path=f'/tmp/hm-{w}.png')
        with c.expect_page() as np: g.locator('[data-hm=oxxo]').click()
        q = np.value; q.wait_for_url('https://pay.hotmart.com/**', timeout=8000); ok(k + ' Hotmart가 새 창에', 'sck=abc' in q.url, q.url); q.close(); g.wait_for_timeout(400)
        ok(k + ' 표를 약관 판과 같이 받음', E("CALLS.some(x=>x[0]==='pay_hotmart_ticket'&&x[1].p_level==='LH'&&x[1].p_terms===TERMSV)"))
        ok(k + ' 기다림 안내', g.evaluate("()=>{const m=document.getElementById('buy-LH');return m&&!m.hidden&&/OXXO/.test(m.textContent)}"))
        g.screenshot(path=f'/tmp/hm-{w}-wait.png'); E('route()'); g.wait_for_timeout(300)
        ok(k + ' 다시 와도 안내가 남음', g.evaluate("()=>{const m=document.getElementById('buy-LH');return m&&!m.hidden&&/OXXO/.test(m.textContent)}"))
        E("window.HMR={ok:false,why:'off'};buy('LH')"); g.wait_for_selector('.hmr'); g.locator('[data-hm=oxxo]').click(); g.wait_for_timeout(500)
        ok(k + ' 서버가 거절하면 창을 닫고 안내', len(c.pages) == 1 and E("!PAY.busy&&!document.getElementById('buy-LH').hidden"), len(c.pages))
        E("window.HMR={ok:true,url:'https://evil.example/x'};buy('LH')"); g.wait_for_selector('.hmr'); g.locator('[data-hm=oxxo]').click(); g.wait_for_timeout(500); ok(k + ' 다른 주소는 안 엶', len(c.pages) == 1)
        E("PAY.hm=[];buy('LH')"); g.wait_for_timeout(400); ok(k + ' 꺼져 있으면 고르는 창 없음', g.locator('.hmr').count() == 0)
        ok(k + ' 오류 0', not er, er[:2]); c.close()
    b.close()
print('BAD', bad) if bad else print('hotmart ui ok'); sys.exit(1 if bad else 0)
