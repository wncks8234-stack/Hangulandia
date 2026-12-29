from sh import *
import glob
for f in glob.glob(F+'/w*.jpg'):os.remove(f)
LOG="""(()=>{const L=k=>{try{(top.__sl=top.__sl||[]).push([top.__fn||0,k])}catch(e){}};const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){L('au:'+(this.currentSrc||this.src));return P.call(this).catch(()=>{})};window.__L=L;
const os=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...a){L('buf:'+(this.buffer?this.buffer.duration.toFixed(2):'?'));return os.apply(this,a)}})();"""
K={**{f'29-{i}':1 for i in range(2,13)},**{f'{g}-{i}':1 for g,n in((0,10),(3,13),(11,14),(19,11),(7,13)) for i in range(n)}}
import datetime
DAY=(datetime.date(2026,12,28)-datetime.date(1970,1,1)).days
LSX={'yoolmi-v4bag':'[]','yoolmi-v3-LH':json.dumps(K),'yoolmi-v3g-LH':'[0,3,11,19,7]','rain-tut':'1','yoolmi-camp-day':'{"d":0,"b0":0,"b1":0,"k0":0,"k1":0,"s0":[]}','hl-camp-seen':'1','yoolmi-vw-day':json.dumps({'last':DAY,'st':3})}
class U_(T):
    def f(s,k=1):
        for _ in range(k):
            s.pg.evaluate('n=>{window.__fn=n}',s.n);s2=super().f(1)
    def q(s,js,a=None):return s.cur.evaluate(js,a)
    def tap(s,js,pre=4):
        xy=s.q("()=>{const e=(%s);if(!e)return null;const r=e.getBoundingClientRect();window.__el=e;return [r.x+r.width/2,r.y+r.height/2]}"%js)
        if not xy:
            print('!! 없음',js);s.pg.screenshot(path='/tmp/miss.png');s.save();raise SystemExit
        s.taps.append([s.n,*xy]);s.f(pre);s.q("()=>window.__el.click()")
    def slide(s,sl,n=14):
        r=s.q("(sl)=>{const k=[...document.querySelectorAll('[data-sl=\"'+sl+'\"] [data-knob]')].filter(e=>e.getBoundingClientRect().width>0)[0];window.__k=k;const r=k.getBoundingClientRect(),T=k.closest('[data-sl]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,T.right-24]}",sl)
        x,y,X2=r;ev="([t,X,Y])=>window.__k.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerId:1,clientX:X,clientY:Y,isPrimary:true}))"
        a=s.n;s.q(ev,['pointerdown',x,y]);P=[]
        for i in range(1,n+1):
            u=i/n;u=u*u*(3-2*u);X=x+(X2-x)*u;s.q(ev,['pointermove',X,y]);P.append([s.n,X,y]);s.f()
        s.q(ev,['pointerup',X2,y]);s.drags.append(P)
    def wait(s,sel,mx=300):
        o=s.on;s.on=False
        for i in range(mx):
            if s.q("q=>[...document.querySelectorAll(q)].some(e=>e.getBoundingClientRect().width>0)",sel):break
            s.f()
        else:print('못 기다림',sel);s.pg.screenshot(path='/tmp/miss.png')
        s.on=o
    def save(s):json.dump({'n':s.n,'taps':s.taps,'drags':s.drags,'marks':s.marks,'snd':s.pg.evaluate('window.__sl||[]')},open(f'{F}/{s.tag}.json','w'),ensure_ascii=False)
B=lambda r:"[...document.querySelectorAll('button')].filter(e=>e.getBoundingClientRect().width>0&&/%s/i.test(e.innerText)).pop()"%r
TL=lambda w:"[...document.querySelectorAll('.vk-tl')].filter(e=>e.innerText.trim().startsWith('%s'))[0]"%w
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--disable-lcd-text','--autoplay-policy=no-user-gesture-required']);pg=mk(p,b,LSX,dsf=2);pg.context.add_init_script(LOG)
    pg.goto(U);pg.wait_for_timeout(7000);pg.touchscreen.tap(187,650);pg.wait_for_timeout(5000)
    pg.evaluate("__hlGo('Quiz.dc.html#words')");pg.wait_for_timeout(9000)
    pg.evaluate("()=>{window.__hold=1;const o=window.__hlSfx;window.__hlSfx=k=>{window.__sl.push([window.__fn||0,'fx:'+k])};window.__sl=[]}");pg.wait_for_timeout(300)
    t=U_(pg,'w');t.drags=[];t.cur=t.fr();t0=time.time()
    t.v=1.13;t.mark('camp');t.sec(1.5);t.tap("document.querySelector('button.hs')");t.v=1.55;t.mark('curtain');t.sec(3.4);t.v=1.13;t.mark('room');t.sec(.5)
    t.tap("[...document.querySelectorAll('[data-g7=\"29\"]')].pop()");t.mark('ask');t.sec(1.2);t.tap("document.querySelector('.go.hz')");t.v=1.7;t.mark('pack');t.sec(3.6)
    t.mark('packed');t.tap("document.querySelector('.vw-bag:not(.vw-bagE)')");t.sec(.4);t.skip(1);
    t.on=False
    for _ in range(8):
        if 'Uno menos' in t.q("document.body.innerHTML") and t.q("()=>{const e=document.querySelector('[aria-label=\"Uno menos\"]');if(e&&!e.disabled)e.click();return 1}"):t.f(6)
    t.on=True
    if t.q("()=>!!(%s)"%B('Vamos')):t.mark('ask2');t.sec(.5);t.tap(B('Vamos'))
    t.wait('[data-sl="intro"] [data-knob]');t.v=1.25;t.mark('lupa0');t.sec(.8);t.mark('lupa');t.sec(2.6);t.slide('intro');t.mark('lupa2');t.sec(1.0)
    t.on=False;t.slide('intro',6);t.sec(2);t.q("()=>{(%s).click()}"%B('Usar la br'));t.sec(2);t.on=True
    t.mark('bru0');t.sec(.6);t.tap(B('Comprobar'));t.v=1.18;t.mark('bru');t.sec(1.5);t.tap(B('significado'));t.mark('bruM');t.sec(1.4);t.slide('rec');t.mark('bru2');t.sec(.9)
    t.on=False;t.q("()=>{(%s).click()}"%B('significado'));t.sec(1);t.slide('rec',6);t.sec(2);t.on=True
    t.mark('pz0');t.sec(.4);t.tap(B('Empezar'));t.v=1.15;t.mark('pz');t.sec(1.1);t.tap(TL('오'));t.sec(.55);t.tap(TL('리'));t.mark('pzok');t.sec(2.6)
    t.on=False;t.sec(1);t.q("()=>{(%s).click()}"%TL('나'));t.sec(.4);t.q("()=>{(%s).click()}"%TL('무'));t.f(20);t.on=True;t.v=1.55;t.mark('badge0');t.sec(4);t.mark('badge');t.save()
    pg.evaluate("window.__hlRain({lang:'es',exit:'camp',words:[['나무','árbol'],['바다','mar'],['오리','pato'],['포도','uva'],['우유','leche'],['바나나','plátano'],['아기','bebé'],['지도','mapa']],say(w){__sl.push([window.__fn||0,'ko:'+w])},win(){return 5},onClose(){}})")
    t.on=False;ev=lambda c:rf.evaluate("c=>window.__ev(c)",c);rf=None
    for _ in range(100):
        pg.wait_for_timeout(40);t.f()
        rf=next((f for f in pg.frames if 'rain' in f.url),None)
        try:
            if rf and rf.evaluate("()=>!!window.__ev") and ev("state==='play'"):break
        except Exception:pass
    t.cur=rf
    print(ev("(()=>{for(const d of [...drops])drop(d,'x',1);const O=['우유','오리','바다','나무'];const all=[...LEARN];bag[0]=O.map(k=>all.find(w=>w[0]===k)).filter(Boolean);n0=0;next=.05;return bag[0].map(w=>w[0]).join()})()"))
    pg.wait_for_timeout(300);t.f(16);t.on=True;t.v=1.55;t.mark('rain')
    for w in('나무','바다','오리'):
        for _ in range(120):
            if ev("drops.some(d=>d.word[0]==='%s'&&d.p>.07)"%w):break
            t.f()
        ev("drops.forEach(d=>hint(d))");t.sec(.35)
        for k in ev("keysOf('%s')"%w):
            t.taps.append([t.n]+ev("(()=>{const r=K['%s'].getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]})()"%k));t.f(2);ev("press('%s')"%k);t.f(2)
        t.mark('hit '+w);ev("next=.25");t.sec(.3)
    for _ in range(60):
        if ev("drops.length>0&&drops[0].p>.06"):break
        t.f()
    t.mark('last');t.sec(1.8);print(ev("JSON.stringify(drops.map(d=>[d.word,d.x,d.y,d.w]))"));t.mark('end');t.save();print('초',time.time()-t0,t.n);b.close()
