# 영업 문제 3모양 × 메뉴 3 · 특별 손님 · 도감 · 틀린 문제 저장 화면. python3 tools/qa/cafe/shapes.py <w> <h> <ko|es>
import os,sys,subprocess,time,socket,json
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
W,H,LANG=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];OUT='/tmp/shapes';os.makedirs(OUT,exist_ok=True)
from playwright.sync_api import sync_playwright
sk=socket.socket();sk.bind(('127.0.0.1',0));PORT=sk.getsockname()[1];sk.close()
srv=subprocess.Popen([sys.executable,'-m','http.server',str(PORT),'--bind','127.0.0.1','-d',ROOT],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(1)
tag=f'{LANG}{W}'
CUT="""()=>{const s=document.querySelector('#cafe .sheet.on');if(!s)return 'no sheet';const R=s.getBoundingClientRect();return [...s.querySelectorAll('.opt,.cup .s,.ysent,.big,.qdo,.fb,.ask b,.dgi,.dgt')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.right>innerWidth+1||r.left<R.left-1||(r.bottom>innerHeight+1&&!e.closest('.dgw'))||e.scrollWidth>e.clientWidth+3&&e.matches('.opt'))}).map(e=>e.className+':'+e.innerText.slice(0,14)).slice(0,5)}"""
with sync_playwright() as p:
    b=p.chromium.launch();errs=[];pg=b.new_page(viewport={'width':W,'height':H},has_touch=True,is_mobile=True)
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('http://127.0.0.1') else r.continue_())
    MS=os.environ.get('MENU','ju1,ck1,ca2').split(',')
    pg.goto(f'http://127.0.0.1:{PORT}/Cafe.dc.html?dbg');pg.wait_for_timeout(400)
    own={f'{k}:{t}':0 for k in ['room','table','chair','plant','lamp','rug','wall','door','win','kw','tp','cp','cloth'] for t in ['wood','berry']}
    pg.evaluate("([l,own])=>{localStorage.clear();localStorage.setItem('yoolmi-lang',l);localStorage.setItem('yoolmi-level',JSON.stringify({level:"+os.environ.get('LV','2')+"}));localStorage.setItem('yoolmi-cafe-ori','v');localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('hl-cafe-tour1','1');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify({ju1:{l:10,m:1,s:20},ck1:{l:10,m:1,s:20},ca1:{l:10,m:1,s:20},ca2:{l:10,m:1,s:20}}));localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:900,exp:1,tables:[1,1,1],sel:MSEL,day:5,own}))}".replace("MSEL",json.dumps(MS)),[LANG,own])
    pg.reload();pg.wait_for_timeout(6500)
    pg.evaluate("()=>document.querySelector('.dock [data-a=shop]').click()");pg.wait_for_timeout(500)
    pg.evaluate("()=>document.querySelector('.sheet.on .tab[data-t=도감]').click()");pg.wait_for_timeout(900);pg.screenshot(path=f'{OUT}/{tag}-dogam.png');print('도감',pg.evaluate(CUT),pg.evaluate("()=>document.querySelector('.dgw').innerText.replace(/\\s+/g,' ').slice(0,260)"))
    pg.evaluate("()=>document.querySelector('.dgr[data-r=bunsik] .dgt').click()");pg.wait_for_timeout(700);pg.screenshot(path=f'{OUT}/{tag}-dogam3.png');pg.evaluate("()=>document.querySelector('.dgi.no').click()");pg.wait_for_timeout(500);pg.screenshot(path=f'{OUT}/{tag}-dogam2.png');pg.evaluate("()=>document.querySelector('.gov .gp').click()")
    pg.evaluate("()=>document.querySelector('.sheet.on .x').click()");pg.wait_for_timeout(400)
    combos=[(m,s) for m in ['ju1','ck1','ca2'] for s in ['pick','err','order']]
    pg.evaluate("()=>{window.__spForce=['"+os.environ.get('SP','ym')+"'];window.__q3s=['pick','err','order','pick','err','order']}")
    pg.evaluate("()=>document.querySelector('.dock [data-a=menu]').click()");pg.wait_for_timeout(700)
    pg.evaluate("()=>{const b=[...document.querySelectorAll('.sheet.on button')].find(b=>/가게 문 열기|Abrir/.test(b.innerText));b.click()}")
    n=0;done=0;wrongQ=[]
    for t in range(260):
        pg.wait_for_timeout(500)
        if pg.evaluate("()=>!!document.querySelector('.sheet.on .rsl')"):break
        if pg.evaluate("()=>!!document.querySelector('.sheet.on')") or not pg.locator('.bub:not(.sv)').count():continue
        ym=pg.evaluate("()=>{const y=document.querySelector('.bub.ym');if(y&&document.querySelectorAll('.bub').length===1){y.click();return true}return false}")
        if ym:
            pg.wait_for_timeout(500);pg.screenshot(path=f'{OUT}/{tag}-ym.png');print('율미',pg.evaluate(CUT))
            pg.evaluate("()=>{const o=[...document.querySelectorAll('.sheet.on .opt')].find(o=>o.innerText.trim()!==window.__q.ans[0]);o.click()}");pg.wait_for_timeout(300);pg.screenshot(path=f'{OUT}/{tag}-ym2.png');print('율미 답',pg.evaluate(CUT));pg.evaluate("()=>document.querySelector('.sheet.on .big').click()");done+=1;continue
        pg.evaluate("()=>{const b=document.querySelector('.bub:not(.ym):not(.sv)');b&&b.click()}");pg.wait_for_timeout(500)
        q=pg.evaluate("()=>window.__q&&{s:window.__q.shape,a:window.__q.ans,o:window.__q.opts,show:window.__q.show}")
        if not q or not pg.evaluate("()=>!!document.querySelector('.sheet.on .opt')"):continue
        pg.screenshot(path=f'{OUT}/{tag}-q{n}-{q["s"]}.png');c=pg.evaluate(CUT);print(n,q['s'],q['show'],c or '')
        bad=n in(1,3) and not os.environ.get('GOOD')
        for a in (([o for o in q['o'] if o!=q['a'][0]]*9)[:len(q['a'])] if bad else q['a']):
            pg.evaluate("(a)=>{const O=window.__q.opts;const e=[...document.querySelectorAll('.sheet.on .opt')].find((e,i)=>O[i]===a&&!e.classList.contains('used'));e&&e.click()}",a);pg.wait_for_timeout(90)
        pg.wait_for_timeout(150);pg.screenshot(path=f'{OUT}/{tag}-q{n}-{q["s"]}-a.png');n+=1;pg.wait_for_timeout(1500)
    pg.wait_for_timeout(3500);pg.screenshot(path=f'{OUT}/{tag}-settle.png')
    print('결과',pg.evaluate("()=>{const r=document.querySelector('.sheet.on');return r&&r.innerText.replace(/\\s+/g,' ').slice(0,200)}"))
    print('저장된 틀린 문제',pg.evaluate("()=>(JSON.parse(localStorage.getItem('yoolmi-cafe')).rtq||[]).map(x=>x.k+':'+x.m+':'+x.Q.show)"))
    pg.evaluate("()=>{const b=document.querySelector('.wrb');b&&b.click()}");pg.wait_for_timeout(400);pg.screenshot(path=f'{OUT}/{tag}-wrong.png')
    pg.reload();pg.wait_for_timeout(5000)
    print('껐다 켠 뒤',pg.evaluate("()=>(JSON.parse(localStorage.getItem('yoolmi-cafe')).rtq||[]).length"))
    print('errors',errs[:4]);b.close()
srv.terminate()
