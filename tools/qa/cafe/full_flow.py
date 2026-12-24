# 3D 카페 처음부터 끝까지 (상점→뽑기→매장·직원 사기→영업 한 판(정답+오답)→정산→연구소→카페 거리→화면 돌리기)
# python3 tools/qa/cafe/full_flow.py <w> <h> <ko|es>   스크린샷: /tmp/cafe-full
import os,sys,json,subprocess,time,socket
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
W,H,LANG=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-full');os.makedirs(OUT,exist_ok=True)
from playwright.sync_api import sync_playwright
tag=f'{LANG}{W}x{H}'
log=[]
def P(*a):
    s=' '.join(str(x) for x in a);print(s);log.append(s)
CHECK=r"""()=>{const vw=innerWidth,vh=innerHeight,bad=[];
 document.querySelectorAll('button,.opt,.tab,.gm,.it,.oc-t,.dock span,.godp b,.godp li').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none'||+cs.opacity===0)return;
  if(r.right>vw+1||r.left<-1||r.bottom>vh+1&&!e.closest('[style*=overflow],.oc-list,.sheet,.cst,.list,.items,.grid')){bad.push((e.className||e.tagName)+'@'+Math.round(r.left)+','+Math.round(r.top)+' '+Math.round(r.width)+'x'+Math.round(r.height))}});
 const ko=document.documentElement.lang;const hang=[];
 return {bad:bad.slice(0,6)}}"""
HANG=r"""()=>{const out=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.nodeValue.trim();if(!t||!/[가-힣]/.test(t))continue;const e=n.parentElement;if(!e||e.closest('.esi,.es,script,style'))continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')continue;let p=e,hid=false;while(p){const c=getComputedStyle(p);if(c.display==='none'||+c.opacity===0||c.visibility==='hidden'){hid=true;break}p=p.parentElement}if(hid)continue;if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;out.push(t.slice(0,30))}return [...new Set(out)].slice(0,12)}"""
sk=socket.socket();sk.bind(('127.0.0.1',0));PORT=sk.getsockname()[1];sk.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
URL=f'http://127.0.0.1:{PORT}/Cafe.dc.html?dbg'
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.on('console',lambda m:errs.append('console:'+m.text[:160]) if m.type=='error' and 'net::' not in m.text and 'Failed to load' not in m.text else None)
    pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('http://127.0.0.1') else r.continue_())
    pg.goto(URL);pg.wait_for_timeout(500)
    pg.evaluate("(l)=>{localStorage.clear();localStorage.setItem('yoolmi-lang',l);localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('hl-cafe-tour1','1');localStorage.setItem('hl-cafe-tour2','1');localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify({ju1:{l:10,m:1,s:12},ck1:{l:10,m:1,s:12}}));localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:3000,exp:1,tables:[1,1,1],sel:['ju1','ck1'],days:3}))}",LANG)
    pg.reload();pg.wait_for_timeout(1500)
    if H>W:
        pg.wait_for_timeout(500);shot0=pg.screenshot(path=os.path.join(OUT,f'{tag}-00-rotate.png'));P('rotate prompt',pg.evaluate("()=>{const b=document.querySelector('.rot .rno');if(!b)return false;b.click();return true}"))
    pg.wait_for_timeout(5500)
    n=[0]
    def shot(name):
        n[0]+=1;pg.screenshot(path=os.path.join(OUT,f'{tag}-{n[0]:02d}-{name}.png'))
        c=pg.evaluate(CHECK)
        if c['bad']:P('  !넘침',name,c['bad'])
        if LANG=='es':
            h=pg.evaluate(HANG)
            if h:P('  !한글',name,h)
    def click(sel):return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return false;e.click();return true}",sel)
    def clickText(t):return pg.evaluate("(t)=>{const e=[...document.querySelectorAll('button,span,div,b,a')].filter(e=>e.offsetParent!==null&&e.innerText&&e.innerText.trim().split('\\n')[0].trim()===t).pop();if(!e)return false;e.click();return true}",t)
    shot('room')
    # ---- 상점 ----
    P('shop',click('.dock [data-a=shop]'));pg.wait_for_timeout(900);shot('shop')
    P('tabs',pg.evaluate("()=>[...document.querySelectorAll('.sheet.on .tabs .tab,.sheet.on .tb span,.sheet.on [data-t]')].map(e=>e.innerText.split('\\n')[0]).join('|')"))
    # 뽑기
    pulls=0
    for i in range(3):
        ok=pg.evaluate("()=>{const g=[...document.querySelectorAll('.sheet.on .gm')].filter(x=>!x.disabled);const t=g[1]||g[0];if(!t)return false;t.click();return true}")
        if not ok:break
        pg.wait_for_timeout(1500)
        if i==0:shot('pull-mid')
        for k in range(40):
            if pg.evaluate("()=>!!document.querySelector('.dla .dhint.on')"):break
            pg.wait_for_timeout(200)
        for k in range(3):
            pg.mouse.click(W//2,H//2);pg.wait_for_timeout(380)
        for k in range(30):
            if pg.evaluate("()=>[...document.querySelectorAll('.dla .dbtn button')].some(b=>b.offsetParent!==null)"):break
            pg.wait_for_timeout(200)
        pg.wait_for_timeout(600)
        if i==0:shot('pull-res')
        r=pg.evaluate("()=>{const o=document.querySelector('.dla');return o?o.innerText.replace(/\\s+/g,' ').slice(0,140):null}")
        P('pull',i,r);pulls+=1
        P('  buttons',pg.evaluate("()=>[...document.querySelectorAll('.dla .dbtn button')].map(b=>b.innerText.replace(/\\s+/g,' ')).join('|')"))
        pg.evaluate("()=>{const b=[...document.querySelectorAll('.dla .dbtn button')].filter(b=>b.offsetParent!==null);(b.find(x=>/꾸미기에|Guardar|guardar/.test(x.innerText))||b[0])&&(b.find(x=>/꾸미기에|Guardar|guardar/.test(x.innerText))||b[0]).click()}");pg.wait_for_timeout(1200)
        P('  overlay left',pg.evaluate("()=>!!document.querySelector('.dla')"))
        pg.wait_for_timeout(500)
    P('coins after pulls',pg.evaluate("()=>JSON.parse(localStorage.getItem('yoolmi-cafe')||'{}').coins"))
    # 매장 탭: 살 수 있는 첫 물건
    for tname in (['매장','직원'] if LANG=='ko' else ['매장','직원']):
        P('tab',tname,pg.evaluate("(t)=>{const e=[...document.querySelectorAll('.sheet.on *')].find(e=>e.children.length<=1&&e.innerText&&e.innerText.trim().split('\\n')[0]===t);if(!e)return false;e.click();return true}",tname))
        pg.wait_for_timeout(700);shot('shop-'+('store' if tname=='매장' else 'staff'))
        bought=pg.evaluate("()=>{const it=[...document.querySelectorAll('.sheet.on .it:not(.own):not(.lock):not(.hired)')];for(const e of it){const b=e.querySelector('button:not([disabled])');if(b){b.click();return e.innerText.replace(/\\s+/g,' ').slice(0,60)}}return null}")
        pg.wait_for_timeout(700)
        cf=pg.evaluate("()=>{const d=document.querySelector('.cfm,.confirm,[class*=cfm]');return d?d.innerText.replace(/\\s+/g,' ').slice(0,80):null}")
        if cf:P('  confirm',cf);click('.cfm .y,.confirm .y,[class*=cfm] .y');pg.wait_for_timeout(800)
        P('  bought',bought);shot('bought-'+tname)
    P('coins',pg.evaluate("()=>JSON.parse(localStorage.getItem('yoolmi-cafe')||'{}').coins"))
    click('.sheet.on .x') or click('.sheet.on .shd .x') or pg.keyboard.press('Escape');pg.wait_for_timeout(800)
    if pg.evaluate("()=>!!document.querySelector('.sheet.on')"):
        pg.evaluate("()=>{const b=[...document.querySelectorAll('.sheet.on button')].find(b=>/닫기|×|‹|✕/.test(b.innerText)||b.classList.contains('x'));b&&b.click()}");pg.wait_for_timeout(800)
    P('sheet open after close',pg.evaluate("()=>!!document.querySelector('.sheet.on')"))
    shot('room-after-shop')
    # ---- 영업 ----
    P('menu',click('.dock [data-a=menu]'));pg.wait_for_timeout(900);shot('menu')
    P('open',pg.evaluate("()=>{const b=document.querySelector('.sheet.on [data-a=go]')||[...document.querySelectorAll('.sheet.on button')].find(b=>/가게 문 열기|Abrir/.test(b.innerText));if(!b)return false;b.click();return true}"))
    pg.wait_for_timeout(1500)
    served=0;wrong=0;rot=False;stock0=pg.evaluate("()=>JSON.stringify(window.__REC?Object.fromEntries(Object.entries(window.__REC).map(([k,v])=>[k,v.stock])):{})")
    for t in range(120):
        pg.wait_for_timeout(600)
        if pg.evaluate("()=>!!document.querySelector('.godp,.gov.on .gp')"):break
        if not pg.evaluate("()=>document.querySelector('.sheet.on')") and pg.locator('.bub').count():
            try:pg.locator('.bub').first.click(force=True,timeout=1500)
            except:continue
            pg.wait_for_timeout(600)
            if served==0:shot('order')
            ans=pg.evaluate("()=>{const q=window.__q;return q?(Array.isArray(q.ans)?q.ans:[...q.ans]):[]}")
            if served==1 and wrong==0:
                # 일부러 틀리기
                pg.evaluate("(a)=>{const o=[...document.querySelectorAll('.sheet.on .opt:not(.used)')].find(o=>!a.includes(o.innerText.trim()));o&&o.click()}",ans);wrong+=1
                pg.wait_for_timeout(900);shot('wrong')
                ans=pg.evaluate("()=>{const q=window.__q;return q?(Array.isArray(q.ans)?q.ans:[...q.ans]):[]}")
            for a in ans:
                pg.evaluate("(a)=>{const bs=[...document.querySelectorAll('.sheet.on .opt:not(.used)')];const b=bs.find(x=>x.innerText.trim().replace('-','')===a.replace('+','').trim()||x.innerText.trim()===a);b&&b.click()}",a)
                pg.wait_for_timeout(150)
            served+=1;pg.wait_for_timeout(1200)
            if served==2 and not rot:
                # 영업 도중 화면 돌리기
                pg.evaluate('()=>{window.__mark=1}');pg.set_viewport_size({'width':H,'height':W});pg.wait_for_timeout(1500);shot('rotated-mid');P('  kept after rotate',pg.evaluate('()=>window.__mark===1'),pg.evaluate("()=>{const t=document.querySelector('.toast.on');return t&&t.innerText}"));pg.set_viewport_size({'width':W,'height':H});pg.wait_for_timeout(1200);shot('rotated-back');P('  kept after back',pg.evaluate('()=>window.__mark===1'));rot=True
        if served>=8:
            # 일찍 끝내기
            pg.evaluate("()=>{const b=document.querySelector('[data-a=end]');b&&b.click()}");pg.wait_for_timeout(800)
            pg.evaluate("()=>{const b=document.querySelector('[data-a=y],.cfm .y');b&&b.click()}")
    pg.wait_for_timeout(1500)
    P('served',served,'wrong',wrong)
    shot('settle')
    P('settle text',pg.evaluate("()=>{const o=document.querySelector('.godp')||document.querySelector('.gov.on');return o?o.innerText.replace(/\\s+/g,' ').slice(0,200):null}"))
    for i in range(4):
        if not click('.godp .gp,.gov.on .gp,.godp button'):break
        pg.wait_for_timeout(1000)
    shot('after-day')
    # ---- 연구소 ----
    P('lab',click('.dock [data-a=lab]'));pg.wait_for_timeout(2500);shot('lab')
    P('lab text',pg.evaluate("()=>document.body.innerText.replace(/\\s+/g,' ').slice(0,160)"))
    pg.evaluate("()=>{const b=document.querySelector('.lab .x,.lb-x,.lab-x,[aria-label*=뒤로],.lab button.x');b&&b.click()}");pg.wait_for_timeout(1200);shot('lab-closed')
    # ---- 거리(로그인 안 됨) ----
    P('street',click('.clsb'));pg.wait_for_timeout(2000);shot('street')
    click('.cst.on .x');pg.wait_for_timeout(600)
    # ---- 가로/세로 바꿔 보기 ----
    pg.set_viewport_size({'width':H,'height':W});pg.wait_for_timeout(1500);shot('rotated-room')
    P('dock fits',pg.evaluate("()=>{const d=document.querySelector('.dock');if(!d)return null;const r=d.getBoundingClientRect();return [Math.round(r.left),Math.round(r.right),innerWidth]}"))
    P('errors',errs[:6])
    open(os.path.join(OUT,f'{tag}-log.txt'),'w').write('\n'.join(log))
    b.close()
srv.terminate()
