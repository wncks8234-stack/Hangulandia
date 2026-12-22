import os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-qa');os.makedirs(OUT,exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
root=ROOT;e=int(sys.argv[1]);out=sys.argv[2];extra=sys.argv[3] if len(sys.argv)>3 else '{}'
with sync_playwright() as p:
    b=p.chromium.launch(); errs=[]
    pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=3)
    pg.on('pageerror',lambda x:errs.append(str(x)))
    pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://'+root+'/Cafe.dc.html'+('?box' if len(sys.argv)<5 else '?x')+''); pg.wait_for_timeout(600)
    pg.evaluate("([e,x])=>{localStorage.setItem('yoolmi-lang','ko');localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify({ju1:{l:10,m:1,s:30},ju2:{l:10,m:1,s:30},ck1:{l:10,m:1,s:30},ck2:{l:10,m:1,s:30},ca1:{l:10,m:1,s:30}}));localStorage.setItem('yoolmi-cafe',JSON.stringify(Object.assign({coins:500,exp:e,tables:[1,1,1,1]},JSON.parse(x))))}",[e,extra])
    pg.reload(); pg.wait_for_timeout(5000); (len(sys.argv)<5) and pg.evaluate("typeof drawBoxDbg==='function'&&drawBoxDbg()")
    pg.screenshot(path=out,clip={'x':40,'y':50,'width':500,'height':320})
    print('errors',errs[:3]); b.close()
