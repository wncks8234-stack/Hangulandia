import os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-qa');os.makedirs(OUT,exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
root,out,staff=sys.argv[1],sys.argv[2],sys.argv[3]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://'+root+'/Cafe.dc.html?dbg'); pg.wait_for_timeout(600)
    pg.evaluate("st=>{localStorage.setItem('yoolmi-lang','ko');localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify({ck1:{l:10,m:1,s:30},ca1:{l:10,m:1,s:30}}));localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:500,exp:2,tables:[1,1,1,1],staff:st?{server:3}:{},sel:['ck1','ca1']}))}",staff=='1')
    pg.reload(); pg.wait_for_timeout(6500)
    pg.locator('text=영업 시작').click(); pg.wait_for_timeout(600); pg.locator('text=가게 문 열기').click()
    shots=0
    for t in range(60):
        pg.wait_for_timeout(700)
        if pg.locator('.sheet.on').count()==0 and pg.locator('.bub').count():
            try: pg.locator('.bub').first.click(force=True,timeout=1500)
            except: continue
            pg.wait_for_timeout(500)
            ans=pg.evaluate("()=>{const q=window.__q;return q?(Array.isArray(q.ans)?q.ans:[...q.ans]):[]}")
            for a in ans:
                bs=pg.locator('.sheet.on .opt:not(.used)')
                for i in range(bs.count()):
                    if bs.nth(i).inner_text().strip().replace('-','')==a.replace('+','').strip() or bs.nth(i).inner_text().strip()==a:
                        bs.nth(i).click(force=True);break
                pg.wait_for_timeout(120)
            for k,ms in enumerate([1500,1100,900,1200]):
                pg.wait_for_timeout(ms); pg.screenshot(path=f'{out}-{shots}-{k}.png')
            shots+=1
            if shots>=2: break
    print('served',shots,'errors',errs[:3]); b.close()
