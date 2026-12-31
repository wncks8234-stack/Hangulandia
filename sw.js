// Hangulandia asset service worker: unpacks asset packs into Cache Storage and serves /_blob/<id>
const V='d41dd66462';const MV='95822e72eb';const MC='hl-media';const APP='20261231.1712-c259d17';const CACHE='hl-assets-'+V;const PAGES='hl-pages-'+V+'-'+APP;
const B=new URL(self.registration.scope).pathname;const SUM={"": "447d7b3a543e254843ad", "Cafe.dc.html": "a96d314c0043da7ef2f7", "Carta.dc.html": "fb896397dfc7593c87ab", "Main.dc.html": "f7f0faae564e5a8ce6ef", "Mapa.dc.html": "dce84ecc154cf02a790d", "Nivel.dc.html": "22791512f172c4c9501b", "Quiz.dc.html": "50e6843801aa7394b718", "act.js": "e2dfcaab060c0f031676", "balance.js": "d43bd1f6f9c47cfbcacc", "common.js": "dc8ddb709738316c4636", "data-questions.js": "a902734286bed3ffebe3", "data-recall.js": "a17b1be69267732b80d3", "data-voice.js": "7909c96baea2e6a5bf95", "data-words.js": "7d57a4206a6c599de549", "daydone.js": "60df5f9fab133f93ecd8", "farm.js": "1f21f657516a33cd8017", "film.js": "5e2d9512f90933977879", "grow.js": "cd1cc3d722c75b51132b", "heroes.js": "531cf466ed8237443209", "hl-core.js": "7aea2ae31df85ff019c3", "icon-192.png": "519574d5333f798ff747", "icon-512.png": "e5ec6d3a1661815c5eec", "icon-mask-512.png": "1646fc6d745778785f01", "index.html": "447d7b3a543e254843ad", "install.js": "2b8056b6637892f6d0c7", "keyboard.js": "cb3669e3bbc99e757c66", "lab.js": "f1e18d1b217d9f8e191f", "lap.js": "e30a199453756e97fdb6", "levelup.js": "6f2047f40591247694b8", "live.js": "ba36d782393cf8ed7c12", "manifest.webmanifest": "19d71e6e7dd1563a380e", "mission.js": "0f87836d1204d6c01a78", "motion.js": "0ab9b4997fdd18b41523", "nudge.js": "c955229cbc5ff55eeda7", "onb.js": "dc43a0d49e8727161cdb", "plan.js": "2ca46ab089da932b853d", "recall.js": "7c8e59f5e6e48a82b4fb", "replant.js": "127a59cead6ab4eb257c", "shelf.js": "d3a2ec9705b902cf4a4d", "shell.js": "991adaa0de070ed1b6a9", "support.js": "3f160299989dc595cf43", "tour.js": "c72ab9308ea52e213999", "trek-es.js": "e5d1cb595d61201f96ba", "trek-ge.js": "8b751765acf70cdc6552", "trek-ss.js": "dc9cfb001c6101b3c2cd", "trek.js": "33d2eb9947e8e10f1206", "vgrp.js": "5d509993555067adfe69", "voice.js": "8f18661ed9908c514f09", "water.js": "7314d9e42c118c977b49", "write.js": "f1108c50c45a03dbfb57"};/* file -> sum of its content without the version */const SHELL=Object.keys(SUM).map(x=>B+x);
/* 2026-12-27 packs come in small files, in groups (tools/build.py pack_images): g '0' = needed before the first screen, 'm' (everyone) 's' (sprout) 'g' (petal) = fetched on the start screen after sign-in, only the student's own level ('get'), 'x' = only when asked for.
   A file is saved picture by picture and then marked done, so a download that was cut off goes on where it stopped. */
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const blob=id=>B+'_blob/'+id;
const put=(c,e,body)=>c.put(blob(e.id),new Response(body,{headers:{'content-type':e.t,'content-length':String(e.n),'cache-control':'public, max-age=31536000'}}));
const tell=async m=>{for(const x of await self.clients.matchAll({includeUncontrolled:true}))x.postMessage(m);};
/* whole answer as bytes; gives up when nothing arrives for 20 s, tries three times */
async function grab(url,opt,on){for(let k=0;;k++){const ac=new AbortController();let t=0,got=0;const arm=()=>{clearTimeout(t);t=setTimeout(()=>ac.abort(),20000);};arm();
 try{const r=await fetch(url,Object.assign({cache:'no-store',signal:ac.signal},opt));if(!r.ok){const er=new Error('http '+r.status);er.gone=r.status===404;throw er;}
  let b;if(on&&r.body&&r.body.getReader){const rd=r.body.getReader(),ps=[];for(;;){const x=await rd.read();if(x.done)break;arm();ps.push(x.value);got+=x.value.byteLength;on(x.value.byteLength);}b=new Uint8Array(got);let o=0;for(const p of ps){b.set(p,o);o+=p.byteLength;}b=b.buffer;}else{b=await r.arrayBuffer();got=b.byteLength;if(on)on(got);}
  return {st:r.status,b};}
 catch(x){if(on&&got)on(-got);if(x.gone||k>=2)throw x;await wait(1500+k*2500);}finally{clearTimeout(t);}}}
let IDX=null;
async function index(c,fresh){if(IDX&&!fresh)return IDX;const k=blob('__index__');if(!fresh){const r=await c.match(k);if(r)return IDX=await r.json();}
 const g=await grab(B+'packs/index.json?v='+V+(fresh?'&t='+Date.now():''));IDX=JSON.parse(new TextDecoder().decode(g.b));if(!fresh)await c.put(k,new Response(g.b));return IDX;}
/* one pack file -> its pictures (the ones already saved are not fetched again) */
async function piece(c,pk,on){on=on||(()=>{});const mark=blob('__p_'+pk.file);if(await c.match(mark)){on(pk.n);return;}
 const miss=[];let mb=0;for(const e of pk.items){if(!(await c.match(blob(e.id)))){miss.push(e);mb+=e.n;}}on(pk.n-mb);
 if(miss.length){const url=B+'packs/'+pk.file+'?v='+V;let full=null;
  if(miss.length<=6&&mb<pk.n*0.6){for(const e of miss){if(!full){const r=await grab(url,{headers:{Range:'bytes='+e.o+'-'+(e.o+e.n-1)}});if(r.st===206){if(r.b.byteLength!==e.n)throw new Error('size');await put(c,e,r.b);on(e.n);continue;}full=r.b;if(full.byteLength!==pk.n)throw new Error('size');}await put(c,e,full.slice(e.o,e.o+e.n));on(e.n);}}
  else{const k=mb/pk.n;full=(await grab(url,{priority:pk.g==='0'?'auto':'low'},n=>on(n*k))).b;if(full.byteLength!==pk.n)throw new Error('size');for(const e of miss)await put(c,e,full.slice(e.o,e.o+e.n));}}
 await c.put(mark,new Response('1'));}
async function pool(list,n,fn){let i=0;await Promise.all(Array.from({length:n},async()=>{while(i<list.length)await fn(list[i++]);}));}
/* update: take over what an older version already saved (packed pictures by id; media/ files, newest ?v= of each name) */
async function olds(){const o=[];for(const k of await caches.keys())if(k!==CACHE&&k.indexOf('hl-assets-')===0)o.push(await caches.open(k));return o;}
async function carryMedia(c,os){try{if(!os.length)return;const best=new Map(),have=new Map(),M=B+'media/';
 for(const o of os)for(const q of await o.keys()){const u=new URL(q.url);if(u.pathname.startsWith(M))best.set(u.pathname,[o,u.pathname+u.search]);}
 for(const q of await c.keys()){const u=new URL(q.url);if(u.pathname.startsWith(M))have.set(u.pathname,u.pathname+u.search);}
 await pool([...best],4,async([n,[o,key]])=>{const h=have.get(n);if(h===key)return;const r=await o.match(key);if(!r)return;await c.put(key,r);if(h)await c.delete(h);});}catch(x){}}
async function carry(c,idx){const os=(await olds()).reverse();if(!os.length)return;
 try{await pool(idx.packs.filter(p=>p.g!=='x'),4,async pk=>{for(const e of pk.items){const k=blob(e.id);if(await c.match(k))continue;for(const o of os){const r=await o.match(k);if(r){await c.put(k,r);break;}}}});}catch(x){}
 await carryMedia(c,os.reverse());}
/* 2026-12-31 an update fetches only the pages and scripts that changed. Each saved file keeps the sum of its content (x-hl-h, only when it really is what this build expects) and the version written in it (x-hl-v).
   The same sum in an older cache: take that copy and write the new version in. No label or anything odd: fetch it as before */
const isText=u=>/\.(html|js|webmanifest)$|\/$/.test(u);
const label=(r,body,h)=>{const d=new Headers(r.headers);d.delete('content-encoding');d.delete('content-length');d.delete('x-hl-h');if(h){d.set('x-hl-h',h);d.set('x-hl-v',APP);}return new Response(body,{headers:d});};
async function stamp(u,r){const b=await r.arrayBuffer();let h='';try{const n=isText(u)?new TextEncoder().encode(new TextDecoder().decode(b).split(APP).join('__HL_'+'VER__')):b;
  h=[...new Uint8Array(await crypto.subtle.digest('SHA-256',n))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,20);}catch(x){}return label(r,b,h===SUM[u.slice(B.length)]?h:'');}
async function keep(p,u,os){try{const h=SUM[u.slice(B.length)];for(const [o,k] of [...os.map(o=>[o,u]),...(u===B+'index.html'?[[p,B]]:[])]){const r=await o.match(k);if(!r||r.headers.get('x-hl-h')!==h)continue;const v=r.headers.get('x-hl-v');if(!v)continue;
  await p.put(u,label(r,isText(u)?(await r.text()).split(v).join(APP):await r.blob(),h));return true;}}catch(x){}return false;}
async function unpack(){const c=await caches.open(CACHE),p=await caches.open(PAGES),W=110000;/* a page counts as about its compressed size */
 let done=0,total=0,last=0;const on=n=>{done+=n;const t=Date.now();if(total&&t-last>200){last=t;tell({hl:'progress',done:Math.round(done),total});}};
 const ok=await c.match(blob('__packs_ok__'));let base=[];if(!ok){const idx=await index(c);await carry(c,idx);base=idx.packs.filter(k=>k.g==='0');}
 total=base.reduce((a,k)=>a+k.n,0)+SHELL.length*W;
 const os=[];for(const k of (await caches.keys()).reverse())if(k!==PAGES&&k.indexOf('hl-pages-')===0)os.push(await caches.open(k));
 const page=async u=>{if(!(await p.match(u))&&!(await keep(p,u,os)))for(let k=0;;k++){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),90000);try{const r=await fetch(new Request(u,{cache:'no-store'}),{signal:ac.signal});if(!r.ok)throw new Error('http '+r.status);await p.put(u,await stamp(u,r));break;}catch(x){if(k>=2)throw x;await wait(1500+k*2500);}finally{clearTimeout(t);}}on(W);};
 await Promise.all([pool(base,3,k=>piece(c,k,on)),pool(SHELL,2,page)]);
 if(!ok)await c.put(blob('__packs_ok__'),new Response('1'));}
/* 2026-12-27 media/ (sounds, cafe, adventures, music, film) in big packs too (tools/media_packs.py). A pack is kept whole under its content name in MC and files are cut out of it when asked, so thousands of small sounds do not need thousands of saves; an update fetches only the packs that changed. */
let MIX=null,MAP=null;const mkey=f=>B+'packs/'+f;
async function mix(net){if(MIX)return MIX;const c=await caches.open(MC),k=B+'packs/__mx_'+MV;let r=await c.match(k);if(!r){if(!net)return null;const g=await grab(B+'packs/media.json?v='+MV);r=new Response(g.b);await c.put(k,r.clone());}
 const x=await r.json(),m=new Map();for(const p of x.packs){let o=0;for(let i=0;i<p.i.length;i+=2){m.set(p.i[i],[p.f,o,p.i[i+1]]);o+=p.i[i+1];}}MAP=m;return MIX=x.packs;}
const MT={webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',mp3:'audio/mpeg',m4a:'audio/mp4',mp4:'video/mp4',woff:'font/woff',woff2:'font/woff2'};
async function cut(name,rg){try{if(!await mix(false))return null;const e=MAP.get(name);if(!e)return null;const r=await(await caches.open(MC)).match(mkey(e[0]));if(!r)return null;const type=MT[name.split('.').pop()],b=(await r.blob()).slice(e[1],e[1]+e[2],type),h={'content-type':type,'accept-ranges':'bytes'};
 const m=rg&&/bytes=(\d*)-(\d*)/.exec(rg);if(!m||!(m[1]||m[2]))return new Response(b,{headers:Object.assign(h,{'content-length':String(e[2])})});
 let a=m[1]?+m[1]:Math.max(0,e[2]-m[2]),z=m[1]&&m[2]?Math.min(+m[2],e[2]-1):e[2]-1;if(a>z)return new Response('',{status:416,headers:{'content-range':'bytes */'+e[2]}});return new Response(b.slice(a,z+1,type),{status:206,headers:Object.assign(h,{'content-length':String(z-a+1),'content-range':'bytes '+a+'-'+z+'/'+e[2]})});}catch(x){return null;}}
/* everything a level needs (0 seed, 1 sprout, 2 petal): pictures + media packs, in the order students go. A lower level's own packs are not included: they still come one by one when used */
async function jobs(lv){const c=await caches.open(CACHE),mc=await caches.open(MC),own=['','s','g'][lv]||'',idx=await index(c),ms=await mix(true),have=new Set((await mc.keys()).map(q=>new URL(q.url).pathname)),L=[];let total=0;
 const pic=async(gs,o)=>{for(const k of idx.packs)if(k.g&&gs.includes(k.g)){total+=k.n;if(!(await c.match(blob('__p_'+k.file))))L.push({o,n:k.n,run:on=>piece(c,k,on)});}};
 await pic('0',-1);await pic(own?'m'+own:'m',1.5);
 for(const p of ms)if(p.g==='c'||p.g===own){total+=p.n;const u=mkey(p.f);if(!have.has(u))L.push({o:p.o,n:p.n,run:async on=>{const g=await grab(u,{priority:'low'},on);if(g.b.byteLength!==p.n)throw new Error('size');await mc.put(u,new Response(g.b,{headers:{'content-type':'application/octet-stream','content-length':String(p.n)}}));}});}
 L.sort((a,b)=>a.o-b.o);return{L,total,left:L.reduce((a,k)=>a+k.n,0)};}
async function tidy(){if(!MIX)return;const mc=await caches.open(MC),ok=new Set(MIX.map(p=>mkey(p.f)));ok.add(B+'packs/__mx_'+MV);for(const q of await mc.keys()){const u=new URL(q.url).pathname;if(u.startsWith(B+'packs/')&&!ok.has(u))await mc.delete(q);}/* 시험 앱과 학생용 앱이 같은 주소 밑에 있어 서로의 것을 지우지 않게 */}
/* a few files per call: the page keeps asking, so it does not matter when the worker is stopped in between. n = 0 only counts */
async function get(lv,n){const j=await jobs(lv);let got=0,last=0;const on=k=>{got+=k;const t=Date.now();if(t-last>200){last=t;tell({hl:'gp',lv,done:Math.round(j.total-j.left+got),total:j.total});}};
 const now=j.L.slice(0,n);let bad=null;await pool(now,3,async k=>{try{await k.run(on);j.left-=k.n;got-=k.n;}catch(x){bad=x;}});if(bad)throw bad;if(n&&!j.left)await tidy().catch(()=>{});return{left:j.left,total:j.total};}
let BUSY=null;
self.addEventListener('message',e=>{const d=e.data||{};if(d.hl==='claim'){e.waitUntil(self.clients.claim());return;}if(d.hl!=='get')return;const lv=d.lv|0;
 e.waitUntil((async()=>{let a;try{const q=d.n?BUSY||(BUSY=get(lv,d.n).finally(()=>{BUSY=null;})):get(lv,0);a=await q;}catch(x){a={left:-1,full:!!x&&x.name==='QuotaExceededError'};if(x&&x.gone)self.registration.update().catch(()=>{});}
  if(e.source)e.source.postMessage(Object.assign({hl:'get',lv,n:d.n|0},a));})());});
self.addEventListener('install',e=>{e.waitUntil((async()=>{await unpack();self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{await carryMedia(await caches.open(CACHE),await olds());for(const k of await caches.keys())if(k!==CACHE&&k!==PAGES&&k!==MC&&k!=='hl-film'/* 이야기 영상: shell.js가 다 보면 지움 */)await caches.delete(k);await self.clients.claim();})());});
/* a picture that is not saved yet (still to come, storage cleared): read just that one from its pack file and save it */
const FB=new Map();
async function blobFallback(path){const id=path.slice(blob('').length);if(!id||id.indexOf('__')===0)return null;let j=FB.get(id);if(!j){j=one(id).finally(()=>FB.delete(id));FB.set(id,j);}const r=await j;return r&&r.clone();}
async function one(id){const c=await caches.open(CACHE);let fresh=false;for(let k=0;k<3;k++){try{const idx=await index(c,fresh);let e=null,pk=null;for(const p of idx.packs){e=p.items.find(x=>x.id===id);if(e){pk=p;break;}}if(!e)return null;
  const r=await fetch(B+'packs/'+pk.file+'?v='+V,{cache:'no-store',headers:{Range:'bytes='+e.o+'-'+(e.o+e.n-1)}});if(r.status===404&&!fresh){fresh=true;continue;}if(!r.ok)return null;
  let b=await r.arrayBuffer();if(r.status!==206)b=b.slice(e.o,e.o+e.n);if(b.byteLength!==e.n)throw new Error('size');
  const res=new Response(b,{headers:{'content-type':e.t,'content-length':String(e.n),'cache-control':'public, max-age=31536000'}});try{await c.put(blob(id),res.clone());}catch(x){}return res;}catch(x){if(k<2)await wait(800);}}return null;}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;if(u.pathname.startsWith(B+'app/')||u.pathname.startsWith(B+'ops/'))return;/* 시험 앱이 학생용 앱(/app/) 파일을 저장해 옛 판을 보여 주지 않게 */
 if(u.pathname.startsWith(B+'_blob/')){e.respondWith((async()=>{const c=await caches.open(CACHE);const r=await c.match(u.pathname);if(r){const rg=e.request.headers.get('range');if(rg&&/^video\//.test(r.headers.get('content-type')||'')){const b=await r.arrayBuffer();const m=/bytes=(\d+)-(\d*)/.exec(rg);const s=+m[1],en=m[2]?+m[2]:b.byteLength-1;return new Response(b.slice(s,en+1),{status:206,headers:{'content-type':r.headers.get('content-type'),'content-range':`bytes ${s}-${en}/${b.byteLength}`,'accept-ranges':'bytes','content-length':String(en-s+1)}});}return r;}const f=await blobFallback(u.pathname);return f||new Response('',{status:404});})());return;}
 const md=/\/media\/([^/]+\.(webp|png|jpg|svg|mp3|m4a|mp4|woff2?))$/.exec(u.pathname);if(md){e.respondWith((async()=>{const pk=await cut(md[1],e.request.headers.get('range'));if(pk)return pk;if(/^(m4a|mp4|woff2?)$/.test(md[2]))return fetch(e.request);const c=await caches.open(CACHE);const k=u.pathname+u.search;const hit=await c.match(k);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(k,r.clone());return r;})());return;}
 if(e.request.mode==='navigate'||/\.(dc\.html|js|webmanifest|png)$/.test(u.pathname)){e.respondWith((async()=>{const p=await caches.open(PAGES);const key=u.pathname;const hit=await p.match(key);
  if(hit)return hit;
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected){p.put(u.pathname,r.clone());}return r;}).catch(()=>null);
  
  const r=await net;return r||(await p.match(B+'Main.dc.html'))||new Response('',{status:504});})());}
});

self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus();}if(self.clients.openWindow)return self.clients.openWindow('./');}));});
