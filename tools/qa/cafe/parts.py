import os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-qa');os.makedirs(OUT,exist_ok=True)
from playwright.sync_api import sync_playwright
root=ROOT
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2,has_touch=True,is_mobile=True)
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://'+root+'/Cafe.dc.html');pg.wait_for_timeout(500)
    pg.evaluate("()=>{localStorage.setItem('yoolmi-lang','ko');localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:900,exp:1,tables:[1,1,1],own:{'room:wood':0,'door:hanok':0,'win:berry':0,'wall:winter':0,'door:wood':0},eq:{room:'wood',door:'hanok',win:'berry',wall:'winter'}}))}")
    pg.reload();pg.wait_for_timeout(5000);pg.screenshot(path=os.path.join(OUT,'parts-room.png'))
    pg.evaluate("()=>{const b=[...document.querySelectorAll('button,div,span')].find(e=>e.innerText&&e.innerText.trim()==='상점');b&&b.click()}");pg.wait_for_timeout(800)
    pg.evaluate("()=>{const b=[...document.querySelectorAll('*')].find(e=>e.children.length==0&&e.innerText&&e.innerText.trim()==='꾸미기');b&&b.click()}");pg.wait_for_timeout(500)
    pg.evaluate("()=>{const b=document.querySelector('.sl2[data-s=door]');b&&b.click()}");pg.wait_for_timeout(500)
    pg.screenshot(path=os.path.join(OUT,'parts-deco.png'))
    pg.evaluate("()=>{const b=[...document.querySelectorAll('*')].find(e=>e.children.length==0&&e.innerText&&e.innerText.trim()==='뽑기');b&&b.click()}");pg.wait_for_timeout(500)
    for i in range(4):
        pg.evaluate("()=>{const g=document.querySelectorAll('.gm')[1];g&&g.click()}");pg.wait_for_timeout(5200)
        if i==0: pg.screenshot(path=os.path.join(OUT,'parts-pull.png'))
        pg.evaluate("()=>{const b=document.querySelector('.gres button');b&&b.click()}");pg.wait_for_timeout(600)
    print('own',pg.evaluate("()=>localStorage.getItem('yoolmi-cafe')")[:400])
    print('errors',errs[:3]);b.close()
