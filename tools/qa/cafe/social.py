# 카페 거리·이웃·순위·놀러가기·하트·알바 화면 점검 (가짜 친구 30명). python3 tools/qa/cafe/social.py <w> <h> <lang> <case>
import os,sys,json
ROOT=os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','..','.build','out'))
W,H,LANG,CASE=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3],sys.argv[4]
OUT=os.environ.get('CAFE_QA_OUT','/tmp/cafe-soc');os.makedirs(OUT,exist_ok=True)
from playwright.sync_api import sync_playwright
FAKE=r"""
(()=>{const N=CASE==='empty'?0:CASE==='few'?2:30;const rooms=['wood','berry','mint','beach','hanok','gingham','bunsik','winter','candy','space'],cl=['wood','gingham','hanok','beach','berry','candy','space','tkd','school','bearpj','wizard',''];
 const names=['','토끼네 카페','Café de Sofía','마시멜로 하우스','달빛','','아주아주긴카페이름입니다요','Luna','','한글사랑','Mi café bonito',''];
 const nicks=['민지','Sofía','토순이 친구','Daniel','하늘','María José','긴닉네임긴닉네임긴닉','Ana','Lucía','Carlos','지우','Valentina'];
 const cafes=[];for(let i=0;i<N;i++)cafes.push({id:'f'+i,me:false,nick:nicks[i%12],name:names[i%12],lv:i%3,days:(i*7)%120,open:i%3!==1,room:rooms[i%10],cloth:cl[i%12],hearts:Math.max(0,40-i*2+(i%5)),gave:i%4===0});
 const me={id:'me',me:true,nick:'Ana',name:'아나의 카페',lv:1,days:12,open:true,room:'wood',cloth:'hanok',hearts:9,gave:false};
 window.__soc={calls:[]};
 window.__fakeCafe=(fn,a)=>{window.__soc.calls.push(fn);const ok=x=>new Promise(r=>setTimeout(()=>r(x),300));
  if(CASE==='offline')return ok({state:'error'});
  if(CASE==='noclass')return ok({state:'noclass'});
  if(fn==='cafe_profile_save'||fn==='cafe_profile_save_v2')return ok({ok:true});
  if(fn==='cafe_class_street_v3'||fn==='cafe_school_street'){let L=[me,...cafes];const q=(a.p_q||'');if(q)L=L.filter(c=>c.name.includes(q)||c.nick.includes(q));if(a.p_sort==='days')L.sort((x,y)=>(y.me-x.me)||(y.days-x.days));else if(a.p_sort==='open')L.sort((x,y)=>(y.me-x.me)||(y.open-x.open)||(y.hearts-x.hearts));else if(a.p_sort==='new')L.sort((x,y)=>(y.me-x.me)||(y.id<x.id?-1:1));else L.sort((x,y)=>(y.me-x.me)||(y.hearts-x.hearts));return ok({state:'ok',total:L.length,cafes:L.slice(a.p_offset,a.p_offset+a.p_limit),picks:a.p_offset||q?[]:cafes.filter(c=>c.open).slice(3,6)})}
  if(fn==='cafe_class_regulars'||fn==='cafe_school_regulars')return ok({state:'ok',cafes:cafes.slice(0,CASE==='few'?1:5).map((c,i)=>Object.assign({},c,{my_hearts:i+1,i_helped:i%2,helped_me:i%3,score:9-i}))});
  if(fn==='cafe_class_week'||fn==='cafe_school_week'){if(N<3)return ok({state:'ok',total:12,members:N+1,mine:12,rank:null});const T=[];for(let i=0;i<50;i++)T.push({nick:i===0?'긴닉네임긴닉네임긴닉':nicks[i%12],n:Math.max(1,90-i*2),rank:i+1,me:false});return ok({state:'ok',total:812,members:128,mine:3,top:T,me:{rank:87,n:3,of:128,pct:68},above:{nick:'하늘',n:4,rank:80}})}
  if(fn==='cafe_friend_list')return ok({state:'ok',code:'482913',reqs:(window.__rq=window.__rq||(CASE==='full'?[{id:'r1',nick:'Valentina',cloth:'hanok'},{id:'r2',nick:'긴닉네임긴닉네임긴닉',cloth:''}]:[])),sent:(window.__st=window.__st||[]),cafes:(window.__fr=window.__fr||(CASE==='empty'?[]:cafes.slice(0,CASE==='few'?1:7).map((c,i)=>Object.assign({},c,{helped:i===4,fresh:i===1}))))});
  if(fn==='cafe_friend_add')return ok(a.p_code==='482913'?{state:'self'}:a.p_code==='111111'?{state:'none'}:(window.__st=(window.__st||[]).concat('Camila'),{state:'sent',nick:'Camila'}));
  if(fn==='cafe_friend_answer'){const q=window.__rq.find(x=>x.id===a.p_from);window.__rq=window.__rq.filter(x=>x!==q);if(a.p_yes)window.__fr.unshift(Object.assign({},cafes[2],{id:q.id,nick:q.nick,name:'',fresh:true}));return ok(a.p_yes?{state:'ok',nick:q.nick}:{state:'no'})}
  if(fn==='cafe_friend_remove'){window.__fr=window.__fr.filter(c=>c.id!==a.p_id);return ok({ok:true})}
  if(fn==='cafe_heart'||fn==='cafe_heart_v2')return ok({ok:true,hearts:41});
  if(fn==='cafe_visit'||fn==='cafe_visit_v2')return ok({state:'ok',id:a.p_id,nick:'Sofía',name:'Café de Sofía',hearts:41,look:{eq:{room:'berry',table:'wood',chair:'wood'},col:{room:0},exp:1,tables:3,shop:{open:true,m:{ju1:3,ck1:2}},staff:{},days:30}});
  if(fn==='cafe_help_start'||fn==='cafe_help_start_v2')return ok({state:'ok',menus:{ju1:3,ck1:2}});
  if(fn==='cafe_help_finish'||fn==='cafe_help_finish_v2')return ok({ok:true});
  if(fn==='cafe_help_claim')return ok({state:'ok',rows:[]});
  if(fn==='cafe_help_pending')return ok({state:'ok',n:0});
  if(fn==='cafe_add_correct')return ok({added:1,week:24});
  return ok({state:'error'})};
 const hook=()=>{try{if(!window.YM)window.YM={};if(window.YM.cafe!==window.__fakeCafe){window.YM.cafe=window.__fakeCafe}}catch(e){}};setInterval(hook,50);
})();""".replace('CASE',json.dumps(CASE))
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1,has_touch=True,is_mobile=True)
    pg.on('pageerror',lambda e:errs.append(str(e)[:160]))
    pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    pg.add_init_script(FAKE)
    pg.goto('file://'+ROOT+'/Cafe.dc.html');pg.wait_for_timeout(500)
    pg.evaluate("(l)=>{localStorage.setItem('yoolmi-lang',l);localStorage.setItem('yoolmi-cafe-onb',JSON.stringify({st:'done'}));localStorage.setItem('hl-cafe-tour1','1');localStorage.setItem('hl-cafe-tour2','1');localStorage.setItem('yoolmi-cls','GE');localStorage.setItem('yoolmi-cafe',JSON.stringify({coins:900,exp:1,tables:[1,1,1],days:12}))}",LANG)
    pg.reload();pg.wait_for_timeout(5000)
    tag=f'{CASE}-{LANG}{W}x{H}'
    def shot(n):pg.screenshot(path=os.path.join(OUT,f'{tag}-{n}.png'))
    def click(sel):return pg.evaluate("(s)=>{const e=document.querySelector(s);if(!e)return false;e.click();return true}",sel)
    shot('0room')
    print('clsb',click('.clsb'));pg.wait_for_timeout(1500);click('.cst.on .tab[data-t=street]');pg.wait_for_timeout(1500);shot('1street')
    info=pg.evaluate("()=>{const p=document.querySelector('.cst.on');if(!p)return null;const r=p.getBoundingClientRect();const over=[...p.querySelectorAll('*')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.right>innerWidth+1||b.left<-1)}).map(e=>e.className).slice(0,5);const cut=[...p.querySelectorAll('.oc-nmx,.oc-tx b')].filter(e=>e.scrollWidth>e.clientWidth+1).length;return {cards:p.querySelectorAll('.oc-t').length,over,cut,more:!!p.querySelector('.oc-more'),scrollH:p.scrollHeight,h:r.height}}")
    print('street',info)
    if CASE=='full':
        print('more',click('.oc-more'));pg.wait_for_timeout(1200)
        print('after more',pg.evaluate("()=>document.querySelectorAll('.cst.on .oc-t').length"))
        pg.evaluate("()=>{const p=document.querySelector('.cst.on');p&&p.scrollTo(0,99999)}");pg.wait_for_timeout(300);shot('2more')
        pg.evaluate("()=>{const p=document.querySelector('.cst.on');p&&p.scrollTo(0,0)}")
        print('sort',click('.oc-so span[data-s=days]'));pg.wait_for_timeout(1200);shot('3sortdays')
        h=pg.evaluate("()=>{const b=[...document.querySelectorAll('.cst.on .oc-h')].find(x=>!x.classList.contains('on'));if(!b)return 'none';b.click();return b.innerText}");pg.wait_for_timeout(900);print('heart',h,pg.evaluate("()=>{const t=document.querySelector('.toast,.tst,[class*=toast]');return t&&t.innerText}"));shot('4heart')
        print('tab street',click('.cst.on .tab[data-t=street]'));pg.wait_for_timeout(1500);print('ranking',click('.cst.on .oc-rkd summary'));pg.wait_for_timeout(1500);shot('5week')
        print('week text',pg.evaluate("()=>{const p=document.querySelector('.cst.on');return p&&p.innerText.replace(/\\s+/g,' ').slice(0,500)}"))
        print('tab street',click('.cst.on .tab[data-t=street]'));pg.wait_for_timeout(1500)
        print('visit',pg.evaluate("()=>{const e=document.querySelector('.cst.on .oc-t[data-v]');if(!e)return false;e.click();return true}"));pg.wait_for_timeout(3500);shot('6visit')
        print('vbar',pg.evaluate("()=>{const v=document.querySelector('.vbar');return v&&v.innerText.replace(/\\s+/g,' ')}"))
        print('help',click('.vbar .vb-h'));pg.wait_for_timeout(2500);shot('7help')
        print('helping text',pg.evaluate("()=>document.body.innerText.replace(/\\s+/g,' ').slice(0,300)"))
    elif CASE in ('few','empty'):
        print('tab street',click('.cst.on .tab[data-t=street]'));pg.wait_for_timeout(1500);print('ranking',click('.cst.on .oc-rkd summary'));pg.wait_for_timeout(1500);shot('5week')
        print('week text',pg.evaluate("()=>{const p=document.querySelector('.cst.on');return p&&p.innerText.replace(/\\s+/g,' ').slice(0,400)}"))
    else:
        print('text',pg.evaluate("()=>{const p=document.querySelector('.cst.on');return p&&p.innerText.replace(/\\s+/g,' ').slice(0,300)}"))
    print('calls',pg.evaluate("()=>window.__soc&&window.__soc.calls.join(',')"))
    print('errors',errs[:4]);b.close()
