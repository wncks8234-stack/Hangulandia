// 긴 언어(스페인어) 글자 넘침 검사 — 2026-12-13 사장님 규칙: "스페인어로 해도 디자인이 이상하지 않게, 항상".
// 쓰는 법: python3 tools/build.py --channel test && L=es W=360 node tools/qa/es-fit.js 'Main,Mapa,Quiz,Quiz#words,Nivel,Carta,Cafe?tab=1'
// 화면 상태를 바꾸려면 ACT='js 식'(그 화면 iframe 안에서 실행). 결과: CUT(말줄임) SPILL(칸 밖으로 넘침) OUTBOX(테두리 밖) OVERLAP(글자끼리 겹침). 스크린샷은 SHOTS 폴더(기본 /tmp).
// 2026-12-27 고양이: 처음 AI 고르기(새벽 들판)가 모든 화면을 덮어서 기본 기록에 AI를 이미 고른 상태(주황 별빛)를 넣었어요. Carta는 첫 화면으로 두면 안 열릴 때가 있어 'Nivel,Carta?c=to,Carta?c=so' 순서로 찍어요.
// 가려진 배경 글자끼리의 OVERLAP처럼 실제로는 문제가 아닌 것도 나오니 스크린샷으로 꼭 확인해요.
// in-page overflow detector: returns issues list
const det=function(){
 const vis=(e)=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.3)return false;let o=e;while(o&&o!==document.documentElement){const s=getComputedStyle(o);if(+s.opacity<0.3||s.visibility==='hidden')return false;o=o.parentElement;}const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth;};
 const own=(e)=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
 const out=[];const leaves=[];
 document.querySelectorAll('body *').forEach(e=>{if(/^(SCRIPT|STYLE|svg|SVG)$/i.test(e.tagName)||e.closest('svg'))return;const t=own(e);if(!t||t.length<2)return;if(!vis(e))return;
  const cs=getComputedStyle(e);const lab=(e.tagName+' "'+t.slice(0,40)+'"');
  if(e.scrollWidth>e.clientWidth+1&&cs.display!=='inline'){out.push(((cs.textOverflow==='ellipsis'||/hidden|clip/.test(cs.overflow+cs.overflowX))?'CUT ':'SPILL ')+lab+' '+e.scrollWidth+'>'+e.clientWidth);}
  // text rect vs box ancestor
  const rg=document.createRange();rg.selectNodeContents(e);const rr=[...rg.getClientRects()];if(!rr.length)return;
  const tb={l:Math.min(...rr.map(r=>r.left)),r:Math.max(...rr.map(r=>r.right)),t:Math.min(...rr.map(r=>r.top)),b:Math.max(...rr.map(r=>r.bottom))};
  leaves.push({e,lab,tb});
  let o=e;while(o&&o!==document.body){const s=getComputedStyle(o);const boxed=(s.backgroundColor!=='rgba(0, 0, 0, 0)'&&o!==e)||parseFloat(s.borderLeftWidth)>0||parseFloat(s.borderTopWidth)>0;if(boxed){const b=o.getBoundingClientRect();if(b.width<innerWidth-4){const d=Math.max(b.left-tb.l,tb.r-b.right);if(d>2&&!/hidden|clip/.test(s.overflow))out.push('OUTBOX '+lab+' by '+Math.round(d)+'px of <'+o.tagName+' '+String(o.className).slice(0,20)+'>');}break;}o=o.parentElement;}
 });
 for(let i=0;i<leaves.length;i++)for(let j=i+1;j<leaves.length;j++){const a=leaves[i],b=leaves[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const w=Math.min(a.tb.r,b.tb.r)-Math.max(a.tb.l,b.tb.l),h=Math.min(a.tb.b,b.tb.b)-Math.max(a.tb.t,b.tb.t);if(w>3&&h>3)out.push('OVERLAP '+a.lab+' x '+b.lab+' '+Math.round(w)+'x'+Math.round(h));}
 return [...new Set(out)];
};

const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const OUT=process.env.APP||require('path').join(__dirname,'..','..','.build','out'); /* APP=<폴더>: 학생용 앱(app-live 의 public/)처럼 다른 판을 찍을 때 */const PORT=+process.env.PORT||8861;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(!u.startsWith('/Hangulandia/')){r.writeHead(404);return r.end();}u=u.slice(13)||'index.html';const f=path.join(OUT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json'};r.writeHead(200,{'content-type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(PORT);
const SEED=process.env.SEED?JSON.parse(fs.readFileSync(process.env.SEED,'utf8')):{"hl-reset-ep": "20261111a", "yoolmi-data-v": "6", "yoolmi-lang-set": "1", "yoolmi-intro": "seen", "yoolmi-story": "done", "yoolmi-onb": "done", "yoolmi-nick": "Ana", "yoolmi-auth": "{\"prov\":\"google\",\"done\":true}", "yoolmi-tour": "done", "yoolmi-tour-main": "done", "yoolmi-tour-map": "done", "hl-inst-hide": "9999999999999", "yoolmi-beta1": "1", "yoolmi-free1": "1", "yoolmi-level": "{\"level\":0}", "yoolmi-paid": "1", "yoolmi-dia-words": "[[\"\ubb3c\",\"agua\",\"n\",\"LH\"],[\"\ube75\",\"pan\",\"n\",\"LH\"],[\"\uc6b0\uc720\",\"leche\",\"n\",\"LH\"]]", "yoolmi-tut-vocab": "1", "yoolmi-tut-w": "1", "yoolmi-tut-r": "1", "yoolmi-tut-q": "1", "yoolmi-tut-words": "1", "yoolmi-tut-pz": "1", "yoolmi-v3g-LH": "[0, 2, 3]", "yoolmi-v3g-SS": "[0, 2]", "yoolmi-v4bag": "[\"LH:1\"]", "yoolmi-vw-zone": "SS", "yoolmi-ai-pick": "1", "yoolmi-ai-from": "app", "hl-met": "1", "yoolmi-app-onb": "done", "yoolmi-owned": "[\"ai_star\"]", "yoolmi-equip": "{\"ai\":\"ai_star\"}"};
const W=+process.env.W||360,H=+process.env.H||760,L=process.env.L||'es';
const pages=(process.argv[2]||'Main,Mapa,Quiz,Quiz#words,Nivel,Carta,Cafe').split(',');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true});await c.route(/fonts\.googleapis|fonts\.gstatic|jsdelivr|supabase/,(rt)=>rt.abort());
 await c.addInitScript((o)=>{if(sessionStorage.getItem('qa'))return;sessionStorage.setItem('qa','1');localStorage.clear();for(const k in o)localStorage.setItem(k,o[k]);},Object.assign({},SEED,{'yoolmi-lang':L}));
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('http://localhost:'+PORT+'/Hangulandia/?next=Main.dc.html');await p.waitForTimeout(9000);await p.evaluate(()=>{const s=document.getElementById('hl-sp');if(s)s.remove();});
 for(const pg of pages){
  const [f1,h]=pg.split('#');const [f0,qs]=f1.split('?');const file=f0+'.dc.html'+(qs?'?'+qs:'')+(h?'#'+h:'');
  await p.evaluate((u)=>{window.__hlGo(u);},file);await p.waitForTimeout(4500);
  const fr=p.frames().find(x=>{try{return x.url().includes(f0+'.dc.html')&&(!h||x.url().includes('#'+h))}catch(e){return false}});
  if(!fr){console.log('== '+pg+' no frame');continue;}
  await p.evaluate((fu)=>{[...document.querySelectorAll('iframe')].forEach(i=>{let ok=false;try{ok=i.contentWindow.location.href===fu}catch(e){}if(ok)i.style.cssText+=';position:fixed!important;inset:0!important;width:100vw!important;height:100vh!important;z-index:2147483646!important;display:block!important;visibility:visible!important;opacity:1!important';});},fr.url());
  if(process.env.ACT){console.log('act',await fr.evaluate(process.env.ACT).catch(e=>'act err '+e.message));await p.waitForTimeout(2500);}
  const r=await fr.evaluate('('+det.toString()+')()');
  const nm=pg.replace(/[#?=]/g,'_')+(process.env.TAG||'');await p.screenshot({path:(process.env.SHOTS||'/tmp')+'/'+nm+'_'+L+W+'.png'});
  console.log('== '+pg+' '+(errs.length?'ERR '+errs.join('|').slice(0,200):''));errs.length=0;r.forEach(x=>console.log('  '+x));}
await b.close();srv.close();})();
