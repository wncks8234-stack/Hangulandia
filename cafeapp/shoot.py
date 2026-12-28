import sys,os,re,json,time;sys.path.insert(0,'/home/claude/film')
from base import *
U=serve();F='/home/claude/film/fr';os.makedirs(F,exist_ok=True)
CLK=open('/home/claude/film/clock.js').read()
DT=1000/30
FAKE=r"""(()=>{const nk=['Sofía','Mateo','Valentina','Daniel','Camila','Lucía'],nm=['Café de Sofía','La Luna','Café Bonito','Café de Dani','Dulce Café','Café Lucía'],rm=['sea','blossom','forest','berry','sea','mint'];
const cs=nk.map((n,i)=>({id:'f'+i,me:false,nick:n,name:nm[i],lv:i%2?1:2,days:40-i*3,open:i%3!==1,room:rm[i],cloth:rm[i],hearts:38-i*4,gave:false}));const me={id:'me',me:true,nick:'Ana',name:'Café de Tosuni',lv:1,days:3,open:true,room:'wood',cloth:'',hearts:9,gave:false};
const api=(fn,a)=>{const ok=x=>new Promise(r=>setTimeout(()=>r(x),120));if(/street/.test(fn))return ok({state:'ok',total:7,cafes:[me,...cs],picks:cs.slice(0,3)});if(/regulars/.test(fn))return ok({state:'ok',cafes:cs.slice(0,3)});if(/week/.test(fn))return ok({state:'ok',total:12,members:7,mine:12,rank:null});
if(/friend_list/.test(fn))return ok({state:'ok',code:'482913',reqs:[],sent:[],cafes:cs});if(/visit/.test(fn))return ok({state:'ok',id:a.p_id,nick:'Sofía',name:'Café de Sofía',hearts:38,look:{eq:{room:'sea',table:'sea',chair:'sea',plant:'sea',rug:'sea',lamp:'sea',wall:'sea',cloth:'sea',door:'sea',win:'sea',kw:'sea',tp:'sea',cp:'sea'},col:{},exp:2,tables:4,staff:{},days:40}});return ok({ok:true,state:'ok',rows:[]})};
const h=()=>{if(!window.YM)window.YM={};window.YM.cafe=api};h();document.addEventListener('DOMContentLoaded',h);window.__fk=h})();"""
def patch(s):
    def rep(a,b):
        nonlocal s
        assert a in s,a
        s=s.replace(a,b,1)
    # 첫 손님은 곰, 문제는 ㅈ+ㅜ=주, 뽑기는 벚꽃 화분 (촬영할 때만)
    rep("function makeQ(m,want){","function makeQ(m,want){const F=(window.__fq||[]).shift();if(F)return Object.assign({type:'build',shape:'base',say:'주스 주세요!',sayEs:'¡Un jugo, por favor!',task:'듣고 글자를 만들어요'},F,{key:'f'});")
    rep("S.lastG=g.G.k;","{const w=(window.__fg||[]).shift();if(w){g.G=GUESTS.find(x=>x.k===w);gi=0;g.gi=0}}S.lastG=g.G.k;")
    rep("const o=odds(),r=Math.random(),gi=","const o=odds(),r=Math.random();let gi=")
    rep('const DKG=','const DKG=window.__dkg0=') if 'const DKG=' in s else None
    rep("function gRoll(m){","function gRoll(m){const w=(window.__fr||[]).shift();if(w)return {g:gGrade(w[1]),pick:w};")
    return s
def mk(p,b,w,h,dsf,ls,url):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dsf,has_touch=True,is_mobile=True);pg=c.new_page()
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]));pg.on('console',lambda m:print('LOG',m.text[:200]) if m.type=='error' and 'net::' not in m.text and 'Failed' not in m.text else None)
    def rt(r):
        u=r.request.url
        if not u.startswith(U):return r.abort()
        if 'Cafe.dc.html' in u:return r.fulfill(body=patch(open(R+'/Cafe.dc.html',encoding='utf8').read()),content_type='text/html; charset=utf-8')
        r.continue_()
    pg.route('**/*',rt)
    pg.add_init_script("{const o=%s;if(!localStorage.__qa){localStorage.__qa=1;for(const k in o)localStorage.setItem(k,o[k])}}"%json.dumps(ls))
    pg.add_init_script(CLK);pg.add_init_script("window.hlSfx=window.__hlSfx=k=>window.__log(k);"+FAKE)
    pg.goto(U+url)
    pg.evaluate("()=>{window.hlSfx=k=>window.__log(k);window.cafeFx=k=>window.__log(k);{const c=document.createElement('style');c.textContent='.cwhy,.toast{display:none!important}';document.head.appendChild(c)}window.hlKo=t=>{window.__log('ko:'+t);return true};try{__fk()}catch(e){}}")
    return pg
class T:
    def __init__(s,pg,tag):s.pg=pg;s.tag=tag;s.n=0;s.taps=[];s.marks=[];s.on=True;s.map=[]
    def mark(s,m):s.marks.append([s.n,m]);print(s.tag,s.n,m,flush=True)
    def f(s,k=1):
        for _ in range(k):
            ms=s.pg.evaluate('dt=>window.__step(dt)',DT)
            if s.on:s.pg.screenshot(path=f'{F}/{s.tag}{s.n:05d}.jpg',type='jpeg',quality=93,animations='allow');s.map.append(ms);s.n+=1
    def sec(s,t):s.f(round(t*30))
    def skip(s,t):
        s.on=False;s.f(round(t*30));s.on=True
    def tap(s,sel,txt=None,ev='click'):
        q="([s,t])=>{const e=[...document.querySelectorAll(s)].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&(!t||e.innerText.replace(/\\s+/g,' ').includes(t))})[0];if(!e)return null;const r=e.getBoundingClientRect();window.__el=e;return [r.x+r.width/2,r.y+r.height/2]}"
        xy=s.pg.evaluate(q,[sel,txt])
        if not xy:
            print('!! 없음',sel,txt,s.pg.evaluate("document.body.innerText.replace(/\\s+/g,' ').slice(0,300)"));s.pg.screenshot(path='/home/claude/film/miss.png');s.save();raise SystemExit
        s.taps.append([s.n,*xy]);s.f(4)
        s.pg.evaluate("ev=>{const e=window.__el;if(ev==='pd'){const r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2}))}else e.click()}",ev)
        return xy
    def wait(s,js,mx=12,rec=True):
        o=s.on;s.on=rec
        for _ in range(int(mx*30)):
            if s.pg.evaluate(js):
                s.on=o;return True
            s.f()
        s.on=o;print('!! 못 기다림',js);return False
    def save(s):json.dump({'n':s.n,'taps':s.taps,'marks':s.marks,'snd':s.pg.evaluate('window.__snd'),'map':s.map},open(f'{F}/{s.tag}.json','w'),ensure_ascii=False)
