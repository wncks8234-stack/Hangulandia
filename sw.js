// Hangulandia asset service worker: unpacks asset packs into Cache Storage and serves /_blob/<id>
const V='7207b94465';const APP='20261227.1052-0a550a0';const CACHE='hl-assets-'+V;const PAGES='hl-pages-'+V+'-'+APP;
const B=new URL(self.registration.scope).pathname;const SHELL=["", "Cafe.dc.html", "Carta.dc.html", "Main.dc.html", "Mapa.dc.html", "Nivel.dc.html", "Quiz.dc.html", "act.js", "common.js", "data-questions.js", "data-recall.js", "data-voice.js", "data-words.js", "farm.js", "film.js", "grow.js", "hl-core.js", "icon-192.png", "icon-512.png", "index.html", "install.js", "keyboard.js", "lab.js", "lap.js", "live.js", "manifest.webmanifest", "motion.js", "onb.js", "recall.js", "replant.js", "shelf.js", "shell.js", "support.js", "tour.js", "trek-es.js", "trek-ge.js", "trek-ss.js", "trek.js", "vgrp.js", "voice.js", "water.js"].map(x=>B+x);
/* 2026-12-27 packs come in small files, in groups (tools/build.py pack_images): g '0' = needed before the first screen, 'm' 's' 'g' = fetched quietly afterwards, 'x' = only when asked for.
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
async function unpack(){const c=await caches.open(CACHE),p=await caches.open(PAGES),W=110000;/* a page counts as about its compressed size */
 let done=0,total=0,last=0;const on=n=>{done+=n;const t=Date.now();if(total&&t-last>200){last=t;tell({hl:'progress',done:Math.round(done),total});}};
 const ok=await c.match(blob('__packs_ok__'));let base=[];if(!ok){const idx=await index(c);await carry(c,idx);base=idx.packs.filter(k=>k.g==='0');}
 total=base.reduce((a,k)=>a+k.n,0)+SHELL.length*W;
 const page=async u=>{if(!(await p.match(u)))for(let k=0;;k++){const ac=new AbortController(),t=setTimeout(()=>ac.abort(),90000);try{const r=await fetch(new Request(u,{cache:'no-store'}),{signal:ac.signal});if(!r.ok)throw new Error('http '+r.status);await p.put(u,r);break;}catch(x){if(k>=2)throw x;await wait(1500+k*2500);}finally{clearTimeout(t);}}on(W);};
 await Promise.all([pool(base,3,k=>piece(c,k,on)),pool(SHELL,2,page)]);
 if(!ok)await c.put(blob('__packs_ok__'),new Response('1'));}
/* the rest, one file per call: the page keeps asking while the app is open, so it does not matter when the worker is stopped in between */
async function more(lv){const c=await caches.open(CACHE);if(await c.match(blob('__more_ok__')))return 0;const idx=await index(c),ord=lv>=2?'0gsm':lv===1?'0smg':'0msg';
 const left=[];for(const g of ord)for(const k of idx.packs)if(k.g===g&&!(await c.match(blob('__p_'+k.file))))left.push(k);
 if(left.length)await piece(c,left[0]);if(left.length>1)return left.length-1;await c.put(blob('__more_ok__'),new Response('1'));return 0;}
let BUSY=null;
self.addEventListener('message',e=>{const d=e.data||{};if(d.hl==='claim'){e.waitUntil(self.clients.claim());return;}if(d.hl!=='more')return;
 e.waitUntil((async()=>{let left;try{BUSY=BUSY||more(d.lv|0).finally(()=>{BUSY=null;});left=await BUSY;}catch(x){left=-1;if(x&&x.name==='QuotaExceededError')left=0;else if(x&&x.gone)self.registration.update().catch(()=>{});}
  if(e.source)e.source.postMessage({hl:'more',left});})());});
self.addEventListener('install',e=>{e.waitUntil((async()=>{await unpack();self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{await carryMedia(await caches.open(CACHE),await olds());for(const k of await caches.keys())if(k!==CACHE&&k!==PAGES)await caches.delete(k);await self.clients.claim();})());});
/* a picture that is not saved yet (still to come, storage cleared): read just that one from its pack file and save it */
const FB=new Map();
async function blobFallback(path){const id=path.slice(blob('').length);if(!id||id.indexOf('__')===0)return null;let j=FB.get(id);if(!j){j=one(id).finally(()=>FB.delete(id));FB.set(id,j);}const r=await j;return r&&r.clone();}
async function one(id){const c=await caches.open(CACHE);let fresh=false;for(let k=0;k<3;k++){try{const idx=await index(c,fresh);let e=null,pk=null;for(const p of idx.packs){e=p.items.find(x=>x.id===id);if(e){pk=p;break;}}if(!e)return null;
  const r=await fetch(B+'packs/'+pk.file+'?v='+V,{cache:'no-store',headers:{Range:'bytes='+e.o+'-'+(e.o+e.n-1)}});if(r.status===404&&!fresh){fresh=true;continue;}if(!r.ok)return null;
  let b=await r.arrayBuffer();if(r.status!==206)b=b.slice(e.o,e.o+e.n);if(b.byteLength!==e.n)throw new Error('size');
  const res=new Response(b,{headers:{'content-type':e.t,'content-length':String(e.n),'cache-control':'public, max-age=31536000'}});try{await c.put(blob(id),res.clone());}catch(x){}return res;}catch(x){if(k<2)await wait(800);}}return null;}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 if(u.pathname.startsWith(B+'_blob/')){e.respondWith((async()=>{const c=await caches.open(CACHE);const r=await c.match(u.pathname);if(r){const rg=e.request.headers.get('range');if(rg&&/^video\//.test(r.headers.get('content-type')||'')){const b=await r.arrayBuffer();const m=/bytes=(\d+)-(\d*)/.exec(rg);const s=+m[1],en=m[2]?+m[2]:b.byteLength-1;return new Response(b.slice(s,en+1),{status:206,headers:{'content-type':r.headers.get('content-type'),'content-range':`bytes ${s}-${en}/${b.byteLength}`,'accept-ranges':'bytes','content-length':String(en-s+1)}});}return r;}const f=await blobFallback(u.pathname);return f||new Response('',{status:404});})());return;}
 if(/\/media\/[^/]+\.(webp|png|jpg|svg|mp3)$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);const k=u.pathname+u.search;const hit=await c.match(k);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(k,r.clone());return r;})());return;}
 if(e.request.mode==='navigate'||/\.(dc\.html|js|webmanifest|png)$/.test(u.pathname)){e.respondWith((async()=>{const p=await caches.open(PAGES);const key=u.pathname;const hit=await p.match(key);
  if(hit)return hit;
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected){p.put(u.pathname,r.clone());}return r;}).catch(()=>null);
  
  const r=await net;return r||(await p.match(B+'Main.dc.html'))||new Response('',{status:504});})());}
});

self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus();}if(self.clients.openWindow)return self.clients.openWindow('./');}));});
