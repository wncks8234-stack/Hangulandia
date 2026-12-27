// 탐험을 진짜 터치로 끝까지. IDS=1-1,1-2 W H LG SHOT=dir
const L=require('/tmp/lib.js');const fs=require('fs');const w=+(process.env.W||390),h=+(process.env.H||844),LG=process.env.LG||'ko',tag=process.env.TAG||'t';
(async()=>{const ls={'yoolmi-onb-flow':'done','yoolmi-onb-map':'done','yoolmi-app-onb':'done','yoolmi-lang':LG,'yoolmi-book-story':'1','yoolmi-onb-seen':'{"lv1":1}'};
const{b,p}=await L.start({w,h,s:1,wait:4500,ls});await p.evaluate(()=>__hlGo('Mapa.dc.html'));await p.waitForTimeout(4500);const f=await p.cur();const c=await p.context().newCDPSession(p);
const T=(t,x,y)=>c.send('Input.dispatchTouchEvent',{type:t,touchPoints:t==='touchEnd'?[]:[{x,y}]});
for(const id of (process.env.IDS||'1-1').split(',')){await f.evaluate(([id,ko])=>{window.__done=0;if(!window.__ms){window.__ms=[];const o=hlVo.say;hlVo.say=function(t,e){const r=o.call(hlVo,t,e);if(!r)window.__ms.push(t);return r}}HLTrek.open(id,{ko,onDone:()=>{window.__done=1}})},[id,LG!=='es']);let n=0,last='',bad=0,t0=Date.now();
while(Date.now()-t0<150000){await p.waitForTimeout(260);const q=await f.evaluate(()=>{const X0=document.getElementById('hl-trek'),X=X0&&X0.shadowRoot;if(!X)return{end:1};const C=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]};const g=X.querySelector('.go'),tx=X.querySelector('.tx').innerText;
const pk=[...X.querySelectorAll('.pk')].find(e=>e.__ok&&e.getBoundingClientRect().width);if(pk)return{ch:C(pk),tx:'P:'+tx};const ck=X.querySelector('.ck.on svg');if(ck){if(window.__ckd===ck)return{};const r=ck.getBoundingClientRect(),a=7*Math.PI/6;return{ck:[r.left+r.width*(.5+Math.sin(a)*.38),r.top+r.height*(.5-Math.cos(a)*.38)],tx:'C:'+tx}}
const py=X.querySelector('.py.on');if(py){const s=X.querySelector('.nt.src'),k=X.querySelector('.ty .ok');if(!s)return{};return{ch:C(py.querySelector('b').textContent==='오천 원'?k:s),tx:'Y:'+tx}}const fw=X.querySelector('.fw');if(fw&&!fw.__q&&X.querySelector('.sb').classList.contains('on')){return{fw:1,tx:'F:'+tx}}
const rg=X.querySelector('.rg.on');if(rg)return{rg:C(rg)};const ch=[...X.querySelectorAll('.ch button')];if(ch.length)return{ch:C(ch[ch.length>2?0:ch.length-1]),tx:ch.map(e=>e.innerText).join('/'),done:window.__done};
const pc=[...X.querySelectorAll('.pc:not(.us)')],sl=[...X.querySelectorAll('.sl.op')];if(pc.length&&sl.length){const a=pc.find(e=>sl.some(s=>s.__s.need===e.__k));const s=a&&sl.find(s=>s.__s.need===a.__k),wr=pc.find(e=>e.__k!==(s&&s.__s.need));
 const off=[...pc,...sl].filter(e=>{const r=e.getBoundingClientRect();return r.left<-1||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1}).map(e=>e.innerText||e.__k);
 return a?{from:C(a),to:C(s),wr:wr&&C(wr),tx:'T:'+tx+'|'+pc.length+'|'+sl.length,off}:{stuck:1}}
if(!g.hidden&&X.querySelector('.sb').classList.contains('on'))return{tap:1,tx};return{}});
if(q.end)break;const key=q.tx;if(key&&key!==last){last=key;await p.waitForTimeout(650);await p.screenshot({path:`/tmp/tk/${tag}-${id}-${String(n++).padStart(2,'0')}.png`})}
if(q.off&&q.off.length)console.log(id,'화면 밖',q.off);if(q.stuck)console.log(id,'짝 없음');
if(q.ck){await p.touchscreen.tap(...q.ck);await p.waitForTimeout(1600);continue}if(q.fw){await T('touchStart',w/2,h*.2);for(let i=0;i<=30;i++){await T('touchMove',w/2,h*(.2+i*.025));await p.waitForTimeout(25)}await T('touchEnd');await p.waitForTimeout(1500);continue}if(q.rg){await p.touchscreen.tap(...q.rg);continue}
if(q.tap){await p.waitForTimeout(400);await p.touchscreen.tap(w*.8,h*.72)}
else if(q.from){const mv=async(a,z)=>{await T('touchStart',a[0],a[1]);for(let i=1;i<=6;i++)await T('touchMove',a[0]+(z[0]-a[0])*i/6,a[1]+(z[1]-a[1])*i/6);await T('touchEnd')};if(process.env.BAD&&q.wr&&bad<2){bad++;await mv(q.wr,q.to);await p.waitForTimeout(600);if(bad===2)await p.screenshot({path:`/tmp/tk/${tag}-${id}-bad.png`})}else if(n%2)await mv(q.from,q.to);else{await p.touchscreen.tap(...q.from);await p.waitForTimeout(150);await p.touchscreen.tap(...q.to)}await p.waitForTimeout(300)}
else if(q.ch){if(q.done){await p.touchscreen.tap(...q.ch);await p.waitForTimeout(900);break}await p.touchscreen.tap(...q.ch)}}
console.log(id,'끝',await f.evaluate(()=>[window.__done,!!document.getElementById('hl-trek'),'소리 없음',window.__ms]),Math.round((Date.now()-t0)/1000)+'초',p.errs.slice(0,3))}
await b.close();process.exit()})()
