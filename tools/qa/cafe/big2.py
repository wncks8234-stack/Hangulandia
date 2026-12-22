import os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-qa');os.makedirs(OUT,exist_ok=True)
from playwright.sync_api import sync_playwright
root=ROOT
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://'+root+'/Cafe.dc.html?dbg'); pg.wait_for_timeout(600)
    pg.evaluate("()=>{Math.random=(()=>{let s=7;return()=>{s=(s*9301+49297)%233280;const r=s/233280;return r>.5?.97:r}})();localStorage.setItem('yoolmi-lang','ko');localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify({ck1:{l:10,m:1,s:30},ca1:{l:10,m:1,s:30}}));localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:500,exp:2,tables:[1,1,1,1],sel:['ck1','ca1']}))}")
    pg.reload(); pg.wait_for_timeout(500)
    pg.evaluate("()=>{let s=7;Math.random=()=>{s=(s*9301+49297)%233280;const r=s/233280;return r<.3?.97:r}}")
    pg.wait_for_timeout(5500)
    pg.locator('text=영업 시작').click(); pg.wait_for_timeout(600); pg.locator('text=가게 문 열기').click()
    done=0;shot=0
    for t in range(80):
        pg.wait_for_timeout(600)
        if pg.locator('.sheet.on').count()==0:
            m2=pg.locator('.bub:has(img.m2)')
            if m2.count()==0: continue
            if shot==0: pg.screenshot(path=os.path.join(OUT,'big-bub.png'));shot=1
            m2.first.click(force=True)
            for rnd in range(2):
                pg.wait_for_timeout(700)
                if rnd==0: pg.screenshot(path=os.path.join(OUT,'big-q1.png'))
                else: pg.screenshot(path=os.path.join(OUT,'big-q2.png'))
                ans=pg.evaluate("()=>{const q=window.__q;return q?(Array.isArray(q.ans)?q.ans:[...q.ans]):[]}")
                for a in ans:
                    bs=pg.locator('.sheet.on .opt:not(.used)')
                    for i in range(bs.count()):
                        tx=bs.nth(i).inner_text().strip()
                        if tx==a or tx.replace('-','')==a.replace('+','').strip(): bs.nth(i).click(force=True);break
                    pg.wait_for_timeout(120)
                print('fb',pg.evaluate("()=>document.querySelector('.sheet.on .fb')?.innerText"),ans)
                pg.wait_for_timeout(1800)
            c0=pg.evaluate("()=>document.querySelector('.pill-coin')?.innerText")
            pg.wait_for_timeout(6000)
            print('coins',c0,'->',pg.evaluate("()=>document.querySelector('.pill-coin')?.innerText"));done=1;break
    print('done',done,'errors',errs[:3]); b.close()
