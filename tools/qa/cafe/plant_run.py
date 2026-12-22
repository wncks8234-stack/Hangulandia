import os,sys
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-qa');os.makedirs(OUT,exist_ok=True)
import sys
from playwright.sync_api import sync_playwright
root,out=sys.argv[1],sys.argv[2]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':844,'height':390},device_scale_factor=2); errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.route('**/*', lambda r: r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.goto('file://'+root+'/Cafe.dc.html'); pg.wait_for_timeout(600)
    pg.evaluate("()=>{localStorage.setItem('yoolmi-lang','ko');localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify({ju1:{l:10,m:1,s:20},ck1:{l:10,m:1,s:20},ca1:{l:10,m:1,s:20}}));localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:500,exp:2,tables:[1,1,1,1],own:{'room:dome':0,'room:wood':0,'plant:wood':0},eq:{room:'wood',table:'wood',chair:'wood',plant:'wood',lamp:'wood'},sel:['ju1']}))}")
    pg.reload(); pg.wait_for_timeout(6500); pg.screenshot(path=out+'-0.png')
    room=pg.locator('#cafe .room').bounding_box()
    pl=pg.evaluate("()=>{const e=[...document.querySelectorAll('#cafe .sp')].find(x=>x.querySelector('img').src.includes('k2-plant'));const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height-6, e.style.display]}")
    print('plant',pl)
    def drag(fx,fy,tx,ty,shot=None):
        pg.mouse.move(fx,fy);pg.mouse.down();pg.mouse.move((fx+tx)/2,(fy+ty)/2,steps=4);pg.mouse.move(tx,ty,steps=4)
        if shot: pg.screenshot(path=shot)
        pg.mouse.up();pg.wait_for_timeout(400)
    # invalid: behind counter
    tx=room['x']+room['width']*.70; ty=room['y']+room['height']*.50
    drag(pl[0],pl[1],tx,ty,out+'-bad.png')
    # valid: front right floor
    fr=pg.evaluate("()=>{const L=JSON.parse(localStorage.getItem('yoolmi-cafe')).exp,N=GN[L],g=GEO(N);for(let v=N-.6;v>3;v-=.2)for(let u=.6;u<N-.4;u+=.2)if(fitsFree(L,u,v,.3)){const r=document.querySelector('#cafe .room').getBoundingClientRect(),[x,y]=g.pc(u,v);return [r.x+r.width*x/100,r.y+r.height*y/100]}return null}")
    tx2,ty2=fr
    drag(pl[0],pl[1],tx2,ty2); pg.screenshot(path=out+'-ok.png')
    print('saved',pg.evaluate("()=>JSON.parse(localStorage.getItem('yoolmi-cafe')).pp"))
    print('errors',errs[:3]); b.close()
