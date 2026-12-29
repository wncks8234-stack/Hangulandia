import sys,os,json,time;sys.path.insert(0,'/home/claude/film')
import shoot as Z
from shoot import *
_o=Z.mk
BL={}
for _p in json.load(open(R+'/packs/index.json'))['packs']:
    for _e in _p['items']:BL[_e['id']]=(_p['file'],_e['o'],_e['n'],_e['t'])
def blob(i):
    f,o,n,t=BL[i]
    with open(R+'/packs/'+f,'rb') as h:h.seek(o);return h.read(n),t
def mk(p,b,w,h,dsf,ls,url):
    c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=dsf,has_touch=True,is_mobile=True,service_workers='block');pg=c.new_page()
    pg.on('pageerror',lambda e:print('ERR',str(e)[:300]))
    def rt(r):
        u=r.request.url
        if not u.startswith(U):return r.abort()
        if '/_blob/' in u:
            i=u.split('/_blob/')[1].split('?')[0]
            if i not in BL:print('없는 그림',i);return r.fulfill(status=404)
            d,t=blob(i);return r.fulfill(body=d,content_type=t)
        if r.request.resource_type=='document' and '/Main.dc.html' not in u:print('막음',u);return r.fulfill(status=204)
        if '/Main.dc.html' in u:
            s=open(R+'/Main.dc.html',encoding='utf8').read();a='T.location.replace(T.location.pathname);';assert a in s;s=s.replace(a,'').replace("location.replace('./?next=","void('./?next=");q='if(window.top===window&&!/[?&]noshell=1/';assert q in s;s=s.replace(q,'if(0&&!/[?&]noshell=1/');return r.fulfill(body=s,content_type='text/html; charset=utf-8')
        r.continue_()
    pg.route('**/*',rt);pg.add_init_script("{const o=%s;if(!localStorage.__qa){localStorage.__qa=1;for(const k in o)localStorage.setItem(k,o[k])}}"%json.dumps(ls))
    pg.add_init_script(CLK);pg.add_init_script("window.__hlSfx=window.hlSfx=k=>window.__log(k);");pg.goto(U+url);return pg
now=1798509600000  # 2026-12-28 쯤
def day(m,d):
    import datetime;return int(datetime.datetime(2026,m,d,10).timestamp()*1000)
BASE={'hl-reset-ep':'20261111a','yoolmi-data-v':'6','yoolmi-lang':'es','yoolmi-lang-set':'1','yoolmi-intro':'seen','yoolmi-story':'done','yoolmi-onb':'done','yoolmi-nick':'Ana','yoolmi-auth':'{"prov":"google","done":true}','yoolmi-tour':'done','yoolmi-tour-main':'done','yoolmi-tour-map':'done','hl-inst-hide':'9999999999999','yoolmi-beta1':'1','yoolmi-free1':'1','yoolmi-level':'{"level":0}','yoolmi-app-onb':'done','yoolmi-paid':'1','yoolmi-cls':'LH','yoolmi-tour-tip-trip':'done','yoolmi-tip-trip':'done'}
LSM=dict(BASE,**{'yoolmi-postcards':'["busan","jeonju"]','yoolmi-cls':'LH','yoolmi-paid':'1','yoolmi-coins':'120','yoolmi-hw-LH-w2':'1','yoolmi-hw-LH-w1':'1','yoolmi-app-onb':'done','yoolmi-nick':'Ana','yoolmi-auth':'{"prov":"google","at":1,"done":true}','yoolmi-age':'1','yoolmi-country':'"MX"',
'yoolmi-trip-board':json.dumps({'f':[{'c':'jeju','t':'11:10','g':5,'p':45},{'c':'seoul','t':'11:10','g':3,'p':20},{'c':'gyeongju','t':'11:10','g':2,'p':80}]}),
'yoolmi-stamps':json.dumps([{'c':'busan','at':day(12,10),'p':0},{'c':'jeonju','at':day(12,18),'p':0}]),'yoolmi-trip-wish':'["seoul"]'})
def open_(p,b):
    pg=mk(p,b,375,812,2,LSM,'Main.dc.html?noshell=1');return pg
# 여행 상자(엽서) 저장 이름은 앱에서 읽음
