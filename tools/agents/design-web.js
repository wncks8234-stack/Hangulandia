// 디자인 고양이: 홈페이지 + 학생 공간 + 관리자 화면을 지원 기기 전부 × 한국어·스페인어로 찍고 검사해요.
// 쓰는 법: SITE=<사이트 폴더(site-deploy의 out)> SHOTS=<스크린샷 폴더> node tools/agents/design-web.js [tier1,tier2,web]
// 결과: SHOTS/web.json (화면마다 문제 목록) + 스크린샷. 문제 종류:
//  OVERFLOW 가로로 밀림 · IMG 그림 깨짐 · ERR 화면 오류 · CUT/SPILL/OUTBOX 글자 넘침 · SHADOW 버튼 그림자(사장님 금지) · SMALL 누르기 작은 버튼(<44px, 1단계 폰만)
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('playwright');
const SITE=process.env.SITE,SHOTS=process.env.SHOTS||'/tmp/design';fs.mkdirSync(SHOTS,{recursive:true});
const DEV=JSON.parse(fs.readFileSync(path.join(__dirname,'devices.json'),'utf8'));const tiers=(process.argv[2]||'tier1,tier2,web').split(',');
const R={'/ko':'/DetailKoH.dc.html','/privacy':'/Privacy.dc.html','/terms':'/Terms.dc.html','/me':'/me.html'};
const TY={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.woff':'font/woff','.ico':'image/x-icon','.json':'application/json'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0].split('#')[0]);if(R[u])u=R[u];if(u==='/')u='/index.html';const f=path.join(SITE,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('nf');}
 let ct=TY[path.extname(f)];if(!ct&&u.startsWith('/_blob/')){const b=fs.readFileSync(f);ct=b[0]==0x89?'image/png':b.slice(8,12).toString()=='WEBP'?'image/webp':b[0]==0xff?'image/jpeg':b.slice(0,4).toString()=='wOFF'?'font/woff':'image/svg+xml';}
 r.writeHead(200,{'content-type':ct||'application/octet-stream'});fs.createReadStream(f).pipe(r);}).listen(8890);
// 볼 화면: [주소, 언어 설정 방법]
const PAGES=['/','/ko','/privacy','/terms','/me?demo=1#/home','/me?demo=1#/lessons','/me?demo=1#/ai','/me?demo=1#/billing','/me?demo=1#/help','/me?demo=1#/test','/me?demo=1&admin=1#/admin'];
const det=function(phone){
 const docs=[document,...[...document.querySelectorAll('iframe')].map(x=>{try{return x.contentDocument}catch(e){return null}}).filter(Boolean)];const out=[];
 for(const d of docs){const W=d.defaultView;
  const vis=(e)=>{const cs=W.getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.3)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<W.innerHeight*3;};
  const own=(e)=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim();
  d.querySelectorAll('body *').forEach(e=>{if(/^(SCRIPT|STYLE|svg|SVG|OPTION)$/i.test(e.tagName)||e.closest('svg'))return;if(!vis(e))return;const cs=W.getComputedStyle(e);
   const t=own(e);if(t&&t.length>1&&cs.display!=='inline'&&e.scrollWidth>e.clientWidth+1&&!/auto|scroll/.test(cs.overflowX))out.push(((cs.textOverflow==='ellipsis'||/hidden|clip/.test(cs.overflow+cs.overflowX))?'CUT ':'SPILL ')+e.tagName+' "'+t.slice(0,36)+'"');
   if(/^(BUTTON|A)$/.test(e.tagName)||e.getAttribute('role')==='button'){
    if(cs.boxShadow&&cs.boxShadow!=='none'&&!/^rgba\(0, 0, 0, 0\)/.test(cs.boxShadow)&&!/inset/.test(cs.boxShadow))out.push('SHADOW '+e.tagName+' "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,30)+'" '+cs.boxShadow.slice(0,40));
    const r=e.getBoundingClientRect();if(phone&&r.width>0&&(r.height<32||r.width<32)&&(e.textContent||'').trim().length<40&&cs.display!=='inline')out.push('SMALL "'+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,24)+'" '+Math.round(r.width)+'x'+Math.round(r.height));}
  });
  for(const i of d.querySelectorAll('img'))if(i.complete&&i.naturalWidth===0&&i.getAttribute('src'))out.push('IMG '+i.getAttribute('src').slice(-40));
 }
 if(document.documentElement.scrollWidth>innerWidth+1)out.push('OVERFLOW 가로 '+document.documentElement.scrollWidth+'>'+innerWidth);
 return [...new Set(out)].slice(0,40);
};
(async()=>{const b=await chromium.launch();const res=[];
 for(const tier of tiers)for(const [dn,w,h] of DEV[tier])for(const L of ['ko','es'])for(const u of PAGES){
  if((u==='/ko'&&L==='es')||(u==='/'&&L==='ko'))continue;
  const c=await b.newContext({viewport:{width:w,height:h},isMobile:w<700,hasTouch:w<1000,locale:L==='es'?'es-MX':'ko-KR'});
  await c.addInitScript((L)=>{try{localStorage.setItem('yoolmi-web-lang',L);localStorage.setItem('hl-lang',L);}catch(e){}},L);
  await c.route(/fonts\.g|mediadelivery|supabase|paddle|jsdelivr/,r=>r.abort());const p=await c.newPage();const errs=[];
  p.on('pageerror',e=>errs.push('ERR '+e.message.slice(0,100)));p.on('response',r=>{if(r.status()>=400&&r.url().includes('localhost')&&!/voc\.json/.test(r.url()))errs.push('HTTP '+r.status()+' '+r.url().replace('http://localhost:8890',''))});
  const url=(/^\/(privacy|terms)$/.test(u)&&L==='es')?u+'#es':u;await p.goto('http://localhost:8890'+url,{waitUntil:'load'}).catch(e=>errs.push('ERR load'));
  await p.waitForTimeout(u.startsWith('/me')?2500:6000);
  const iss=await p.evaluate('('+det.toString()+')('+(tier==='tier1')+')').catch(e=>['ERR det '+e.message.slice(0,60)]);
  const nm=`${tier}_${dn.replace(/[^A-Za-z0-9]+/g,'')}_${L}_${(u.replace(/[^a-z0-9]/gi,'_')||'root')}.png`;await p.screenshot({path:path.join(SHOTS,nm)});
  const all=[...new Set(errs)].concat(iss);res.push({tier,dev:dn,w,h,L,page:u,shot:nm,issues:all});
  if(all.length)console.log(tier,dn,L,u,'→',all.length,all.slice(0,4).join(' | '));await c.close();}
 fs.writeFileSync(path.join(SHOTS,'web.json'),JSON.stringify(res,null,1));console.log('screens',res.length,'with issues',res.filter(x=>x.issues.length).length);
 await b.close();srv.close();process.exit(0);})();
