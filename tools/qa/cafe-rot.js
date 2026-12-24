// 카페 가로 고정(세로 폰에서 카페 화면 돌리기) 점검: node tools/qa/cafe-rot.js <lang> <w> <h>
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const OUT=path.join(__dirname,'..','..','.build','out');const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.png':'image/png','.mp4':'video/mp4','.m4a':'audio/mp4','.mp3':'audio/mpeg','.jpg':'image/jpeg','.svg':'image/svg+xml','.webmanifest':'application/manifest+json','.woff2':'font/woff2'};
const PORT=8793+Math.floor(Math.random()*50);
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(!u.startsWith('/Hangulandia/')){r.writeHead(404);return r.end();}u=u.slice(13)||'index.html';const f=path.join(OUT,u);if(!f.startsWith(OUT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const STUB=`window.__calls=[];window.supabase={createClient:function(){var sess={user:{id:'u-new',email:'ana@test.com',app_metadata:{provider:'google'},user_metadata:{full_name:'Ana Lopez',name:'Ana Lopez'}}};return {auth:{getSession:function(){return Promise.resolve({data:{session:sess}})},getUser:function(){return Promise.resolve({data:{user:sess.user}})},refreshSession:function(){return Promise.resolve({data:{session:sess}})},startAutoRefresh:function(){},stopAutoRefresh:function(){},onAuthStateChange:function(){return {data:{subscription:{unsubscribe:function(){}}}}},signOut:function(){return Promise.resolve()},signInWithOAuth:function(){return Promise.resolve({})}},rpc:function(n,a){window.__calls.push(n);try{var F=window.__rpcFake||(window.top&&window.top.__rpcFake);if(F){var v=F(n,a);if(v!==undefined)return new Promise(function(r){setTimeout(function(){r({data:v})},250)})}}catch(e){}if(n==='get_my_state')return Promise.resolve({data:{state:null,state_ts:'',carrots:0,cafe_coins:0,paid:true,enrollments:[]}});if(n==='save_state_v4')return Promise.resolve({data:{state_at:'t'+Date.now()}});return Promise.resolve({data:null})},from:function(){var q={select:function(){return q},eq:function(){return q},order:function(){return q},limit:function(){return q},maybeSingle:function(){return q},single:function(){return q},upsert:function(){return q},insert:function(){return q},then:function(r,j){return Promise.resolve({data:[]}).then(r,j)}};return q}}}};`;
const [lang,W,H,stepsF]=process.argv.slice(2);
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:+W,height:+H},hasTouch:true,isMobile:true,deviceScaleFactor:1});
 await c.addInitScript(([l,pre])=>{if(sessionStorage.getItem('qa'))return;sessionStorage.setItem('qa','1');localStorage.clear();if(l)localStorage.setItem('yoolmi-lang',l);for(const k in pre)localStorage.setItem(k,pre[k]);},[lang==='none'?'':lang,JSON.parse(process.env.PRE||'{}')]);
 if(process.env.RPCJS)await c.addInitScript({content:fs.readFileSync(process.env.RPCJS,'utf8')});
 await c.route(/cdn\.jsdelivr\.net\/npm\/@supabase/,rt=>rt.fulfill({status:200,contentType:'text/javascript',body:STUB}));await c.route(/supabase\.co/,rt=>rt.fulfill({status:200,contentType:'application/json',body:'[]'}));await c.route(/fonts\.googleapis|fonts\.gstatic/,rt=>rt.abort());
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message.slice(0,140)));p.on('framenavigated',f=>{if(f===p.mainFrame())console.log('  nav',f.url().split('/').pop())});
 await p.goto(`http://localhost:${PORT}/Hangulandia/`,{waitUntil:'commit'});
 const fr=()=>p.frame({name:'hl-f'})||p.frames().find(f=>f!==p.mainFrame()&&/\.dc\.html/.test(f.url()))||p.mainFrame();
 let n=0;
 
 const q=(js)=>p.evaluate(js);
 const map=(sel)=>q(`(()=>{const fe=document.getElementById('hl-f');const d=fe.contentDocument;const e=d.querySelector(${JSON.stringify(sel)});if(!e)return null;const r=e.getBoundingClientRect();const x=r.left+r.width/2,y=r.top+r.height/2;const fr=fe.getBoundingClientRect();const rot=!!fe.__hlRot;if(!rot)return [fr.left+x,fr.top+y,0];const t=parseFloat(fe.style.top)||0;return [innerWidth-y,t+x,1]})()`);
 const tapSel=async(sel)=>{const m=await map(sel);if(!m){console.log('  !! no',sel);return false}await p.touchscreen.tap(m[0],m[1]);return true};
 const shot=async(nm)=>{await p.screenshot({path:`/tmp/rot/${W}x${H}-${nm}.png`})};
 fs.mkdirSync('/tmp/rot',{recursive:true});
 await p.waitForTimeout(4000);await p.touchscreen.tap(+W/2,+H*0.88);await p.waitForTimeout(4000);await q(`(()=>{const s=document.getElementById('hl-sp');if(s)s.remove()})()`);
 await q(`window.__hlGo('Cafe.dc.html')`);for(let k=0;k<40&&!await q(`!!document.getElementById('hl-rothint')`);k++)await p.waitForTimeout(100);console.log('hint',await q(`!!document.getElementById('hl-rothint')`));await p.waitForTimeout(900);await shot('0hint');await p.waitForTimeout(8000);console.log('hint gone',await q(`!document.getElementById('hl-rothint')`));
 console.log('frame',await q(`(()=>{const f=document.getElementById('hl-f');return {rot:f.__hlRot||null,tr:f.style.transform,w:f.style.width,h:f.style.height,inner:[f.contentWindow.innerWidth,f.contentWindow.innerHeight],path:f.contentWindow.location.pathname.split('/').pop()}})()`));
 await shot('1cafe');
 console.log('tap shop',await tapSel('.dock [data-a=shop]'));await p.waitForTimeout(1200);
 console.log('sheet on',await q(`!!document.getElementById('hl-f').contentDocument.querySelector('.sheet.on')`));await shot('2shop');
 console.log('tap close',await tapSel('.sheet.on .x'));await p.waitForTimeout(900);
 console.log('sheet closed',await q(`!document.getElementById('hl-f').contentDocument.querySelector('.sheet.on')`));
 // 드래그(스크롤) 확인: 상점 열고 목록 스와이프
 await tapSel('.dock [data-a=shop]');await p.waitForTimeout(1000);
 await q(`(()=>{const d=document.getElementById('hl-f').contentDocument;const t=[...d.querySelectorAll('.sheet.on *')].find(e=>e.children.length<=1&&(e.innerText||'').trim()==='직원');t&&t.click()})()`);await p.waitForTimeout(900);
 await q(`(()=>{const d=document.getElementById('hl-f').contentDocument;const e=[...d.querySelectorAll('.sheet.on *')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY));if(e)e.setAttribute('data-qs','1')})()`);
 const sc0=await q(`(()=>{const d=document.getElementById('hl-f').contentDocument;const e=[...d.querySelectorAll('.sheet.on *')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY));return e?[e.className,e.scrollTop]:null})()`);
 const m=await map('[data-qs]');
 if(m){const cdp=await c.newCDPSession(p);
   // 내용 기준 위로 밀기 = 화면에서는 (돌렸으면) 가로로 밀기
   const rot=m[2];const pts=[];for(let k=0;k<=8;k++){const dy=-160*k/8;pts.push(rot?[m[0]-dy,m[1]]:[m[0],m[1]+dy])}
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pts[0][0],y:pts[0][1]}]});for(const pt of pts.slice(1)){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:pt[0],y:pt[1]}]});await p.waitForTimeout(25)}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
 await p.waitForTimeout(800);
 const sc1=await q(`(()=>{const d=document.getElementById('hl-f').contentDocument;const e=[...d.querySelectorAll('.sheet.on *')].find(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY));return e?[e.className,e.scrollTop]:null})()`);
 console.log('scroll',sc0,'->',sc1);await shot('3scrolled');
 await tapSel('.sheet.on .x');await p.waitForTimeout(800);
 // 진짜로 폰 돌리기
 await p.setViewportSize({width:+H,height:+W});await p.waitForTimeout(2500);
 console.log('after real rotate',await q(`(()=>{const f=document.getElementById('hl-f');return {rot:f.__hlRot||null,inner:[f.contentWindow.innerWidth,f.contentWindow.innerHeight]}})()`));await shot('4real');
 await p.setViewportSize({width:+W,height:+H});await p.waitForTimeout(2500);
 console.log('back',await q(`(()=>{const f=document.getElementById('hl-f');return {rot:f.__hlRot||null,inner:[f.contentWindow.innerWidth,f.contentWindow.innerHeight]}})()`));await shot('5back');
 await q(`window.__hlGo('Cafe.dc.html?lab=1&from=cafe')`);await p.waitForTimeout(6000);console.log('lab',await q(`(()=>{const f=document.getElementById('hl-f');return {rot:f.__hlRot||null,path:f.contentWindow.location.search}})()`));await shot('5lab');
 await q(`window.__hlGo('Cafe.dc.html?lab=1&from=app')`);await p.waitForTimeout(6000);console.log('lab app',await q(`(()=>{const f=document.getElementById('hl-f');return {rot:f.__hlRot||null,path:f.contentWindow.location.search}})()`));await shot('5labapp');
 // 홈으로 나가면 원래대로
 await q(`window.__hlGo('Main.dc.html')`);await p.waitForTimeout(3000);
 console.log('home',await q(`(()=>{const f=document.getElementById('hl-f');return {rot:f.__hlRot||null,tr:f.style.transform,path:f.contentWindow.location.pathname.split('/').pop()}})()`));await shot('6home');
 console.log('errors',errs.slice(0,5));await b.close();srv.close();
})();
