# 단어 탐험 1부 찍기: 앱 전체(껍데기 + 안쪽 화면)를 한 장면씩 움직임
import sys,os,json,time;sys.path.insert(0,'/home/claude/wx')
from base import *
import re
F='/home/claude/wx/fr';U=serve();CLK=open('/home/claude/wx/clock.js').read()
SM=open('/home/claude/dev/tools/qa/smoke.js').read();DT=1000/30
BASE=json.loads(re.sub(r"'([^']*)'",lambda m:json.dumps(m[1]),re.search(r"const BASE = (\{.*\});",SM)[1].replace("JSON.stringify({ prov: 'google', done: true })","'{Qprov Q}'")).replace('{Qprov Q}','{\\"prov\\":\\"google\\",\\"done\\":true}'))
BASE.update({"yoolmi-ai-pick":"1","yoolmi-ai-from":"app","hl-met":"1","yoolmi-tune":'{"st":1}',"yoolmi-book-story":"1","yoolmi-onb-map":"done","yoolmi-onb-flow":"done","yoolmi-app-onb":"done","yoolmi-onb-seen":'{"lv1":1,"lv2":1}','yoolmi-paid':'1','yoolmi-tent':'1','yoolmi-onb-tentin':'1','yoolmi-onb-bagin':'1','yoolmi-onb-vkpick':'1','yoolmi-onb-study':'{"end":1,"ask":1,"intro":1,"tdone":1,"recall":1,"rec2":1,"build":1,"tdone2":1}','yoolmi-vgrp':'9','yoolmi-lang':'es'})
PRE="window.__rSI=window.setInterval.bind(window);"
LSS='{const o=%s;if(!localStorage.__qa){localStorage.clear();localStorage.__qa=1;for(const k in o)localStorage.setItem(k,o[k])}}'
LIVE="(()=>{let b=0;window.__rSI(async()=>{if(b||(window.top.__hold))return;b=1;try{await window.__step(33)}catch(e){}b=0},30)})();"
_do=H.do_GET
def do_GET(s):
    m=re.match(r'bytes=(\d+)-(\d*)',s.headers.get('Range') or '')
    if not m:return _do(s)
    q=s.translate_path(s.path)
    try:b=open(q,'rb').read()
    except Exception:return s.send_error(404)
    a=int(m[1]);e=min(len(b)-1,int(m[2] or len(b)-1));s.send_response(206);s.send_header('Content-Type',s.guess_type(q));s.send_header('Content-Range',f'bytes {a}-{e}/{len(b)}');s.send_header('Content-Length',str(e-a+1));s.end_headers();s.wfile.write(b[a:e+1])
H.do_GET=do_GET
def mk(p,b,ls={},dsf=2):
    c=b.new_context(viewport={'width':375,'height':812},device_scale_factor=dsf,has_touch=True,is_mobile=True);
    c.add_init_script(LSS%json.dumps(dict(BASE,**ls)));c.route(lambda u:not u.startswith(U) and not u.startswith('blob:') and not u.startswith('data:'),lambda r:r.abort())
    p0=c.new_page();p0.goto(U);t0=time.time()
    while time.time()-t0<150:   # 먼저 진짜 시계로 다 내려받기
        p0.wait_for_timeout(1000)
        if p0.evaluate("()=>{const s=document.getElementById('hl-sp');return !s||s.classList.contains('rdy')}"):break
    print('받음',round(time.time()-t0));p0.close();pg=c.new_page();pg.on('pageerror',lambda e:print('ERR',str(e)[:200]))
    pg.add_init_script(PRE+CLK+LIVE)
    return pg
class T:
    def __init__(s,pg,tag):s.pg=pg;s.tag=tag;s.n=0;s.taps=[];s.marks=[];s.on=True;s.map=[];s.v=1.0
    def fr(s,k='Quiz'):return next((f for f in s.pg.frames if k in f.url),None)
    def mark(s,m):s.marks.append([s.n,m]);print(s.tag,s.n,m,flush=True)
    def f(s,k=1):
        for _ in range(k):
            for q in s.pg.frames:
                try:q.evaluate('dt=>window.__step&&window.__step(dt)',DT*s.v)
                except Exception as e:pass
            if s.on:s.pg.screenshot(path=f'{F}/{s.tag}{s.n:05d}.jpg',type='jpeg',quality=93,animations='allow');s.n+=1
    def sec(s,t):s.f(round(t*30/s.v))
    def skip(s,t):s.on=False;s.f(round(t*30/s.v));s.on=True
