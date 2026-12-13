import sys
from playwright.sync_api import sync_playwright
root='/home/claude/hangulandia/.build/out'
L=[('작은 안드로이드',800,360),('아이폰 SE',667,375),('아이폰14 기준',844,390),('프로맥스',932,430),('갤럭시S',915,412),('아이패드',1180,820),('태블릿 4:3',1024,768)]
P=[('작은 안드로이드',360,800),('아이폰14 기준',390,844),('프로맥스',430,932),('아이패드',820,1180)]
rec={k:{'l':10,'m':1,'s':20} for k in ['ju1','ju2','ck1','ck2','ca1','ca2']};rec.update({'ck3':{'l':15,'m':1,'s':12},'ca3':{'l':15,'m':1,'s':12}})
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    for tag,cases in (('L',L),('P',P)):
        for i,(n,w,h) in enumerate(cases):
            pg=b.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=True,is_mobile=True)
            pg.on('pageerror',lambda e:errs.append(str(e)))
            pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
            pg.goto('file://'+root+'/Cafe.dc.html');pg.wait_for_timeout(500)
            pg.evaluate("a=>{localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe-rec',JSON.stringify(a));localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:500,exp:2,tables:[1,1,1,1],staff:{server:3,juice:3,cookie:3},sel:['ju2','ck3','ca3']}))}",rec)
            pg.reload();pg.wait_for_timeout(6000);pg.screenshot(path=f'/home/claude/art3/dev-{tag}{i}.png');pg.close()
    print('errors',errs[:3]);b.close()
