// Hangulandia asset service worker: unpacks asset packs into Cache Storage and serves /_blob/<id>
const V='ee9369de76';const APP='20261226.2232-4bb2bc1';const CACHE='hl-assets-'+V;const PAGES='hl-pages-'+V+'-'+APP;
const PACKS=["assets-1.bin", "assets-2.bin", "assets-3.bin", "assets-4.bin"];
const B=new URL(self.registration.scope).pathname;const SHELL=["", "Cafe.dc.html", "Carta.dc.html", "Main.dc.html", "Mapa.dc.html", "Nivel.dc.html", "Quiz.dc.html", "common.js", "data-questions.js", "data-voice.js", "data-words.js", "farm.js", "film.js", "grow.js", "hl-core.js", "icon-192.png", "icon-512.png", "index.html", "install.js", "keyboard.js", "lab.js", "manifest.webmanifest", "motion.js", "onb.js", "shell.js", "support.js", "tour.js", "vgrp.js", "voice.js", "water.js"].map(x=>B+x);
async function unpack(){const c=await caches.open(CACHE);/* pictures unchanged since last time: keep them, no re-download */if(await c.match('/_blob/__packs_ok__'))return;const idx=await (await fetch(B+'packs/index.json?v='+V,{cache:'no-store'})).json();
 /* reuse pictures already saved by an older version; download only the new ones */
 const olds=[];for(const k of await caches.keys()){if(k!==CACHE&&k.indexOf('hl-assets-')===0)olds.push(await caches.open(k));}
 const old=async(key)=>{for(const o of olds){const r=await o.match(key);if(r)return r;}return null;};
 let done=0;const total=idx.packs.length;
 const put=(e,body)=>c.put(B+'_blob/'+e.id,new Response(body,{headers:{'content-type':e.t,'content-length':String(e.n),'cache-control':'public, max-age=31536000'}}));
 await Promise.all(idx.packs.map(async(pk)=>{const miss=[];let missB=0,allB=0;
  for(const e of pk.items){allB+=e.n;const r=olds.length?await old(B+'_blob/'+e.id):null;if(r)await c.put(B+'_blob/'+e.id,r);else{miss.push(e);missB+=e.n;}}
  if(miss.length){const url=B+'packs/'+pk.file+'?v='+V;let full=null;
   if(missB<allB*0.6){for(const e of miss){if(full){await put(e,full.slice(e.o,e.o+e.n));continue;}
     const r=await fetch(url,{cache:'no-store',headers:{Range:'bytes='+e.o+'-'+(e.o+e.n-1)}});
     if(r.status===206){await put(e,await r.arrayBuffer());}else{full=await r.arrayBuffer();await put(e,full.slice(e.o,e.o+e.n));}}}
   else{full=await (await fetch(url,{cache:'no-store'})).arrayBuffer();for(const e of miss)await put(e,full.slice(e.o,e.o+e.n));}}
  done++;const cl=await self.clients.matchAll({includeUncontrolled:true});cl.forEach(x=>x.postMessage({hl:'progress',done,total}));}));await c.put('/_blob/__packs_ok__',new Response('1'));}
self.addEventListener('install',e=>{e.waitUntil((async()=>{await unpack();const p=await caches.open(PAGES);await p.addAll(SHELL.map(u=>new Request(u,{cache:'no-store'})));self.skipWaiting();})());});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE&&k!==PAGES)await caches.delete(k);await self.clients.claim();})());});
/* safety net (iPhone): if a picture is missing from the cache (storage cleared, unpack cut off), read it straight from its pack and save it */
let IDX=null;async function blobFallback(path){try{const id=path.slice((B+'_blob/').length);if(!id||id.indexOf('__')===0)return null;if(!IDX)IDX=await (await fetch(B+'packs/index.json?v='+V,{cache:'no-store'})).json();let hit=null,pk=null;for(const p of IDX.packs){for(const e of p.items){if(e.id===id){hit=e;pk=p;break;}}if(hit)break;}if(!hit)return null;const r=await fetch(B+'packs/'+pk.file+'?v='+V,{cache:'no-store',headers:{Range:'bytes='+hit.o+'-'+(hit.o+hit.n-1)}});let body;if(r.status===206)body=await r.arrayBuffer();else body=(await r.arrayBuffer()).slice(hit.o,hit.o+hit.n);const res=new Response(body,{headers:{'content-type':hit.t,'content-length':String(hit.n),'cache-control':'public, max-age=31536000'}});try{const c=await caches.open(CACHE);await c.put(B+'_blob/'+id,res.clone());}catch(x){}return res;}catch(x){return null;}}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 if(u.pathname.startsWith(B+'_blob/')){e.respondWith((async()=>{const c=await caches.open(CACHE);const r=await c.match(u.pathname);if(r){const rg=e.request.headers.get('range');if(rg&&/^video\//.test(r.headers.get('content-type')||'')){const b=await r.arrayBuffer();const m=/bytes=(\d+)-(\d*)/.exec(rg);const s=+m[1],en=m[2]?+m[2]:b.byteLength-1;return new Response(b.slice(s,en+1),{status:206,headers:{'content-type':r.headers.get('content-type'),'content-range':`bytes ${s}-${en}/${b.byteLength}`,'accept-ranges':'bytes','content-length':String(en-s+1)}});}return r;}const f=await blobFallback(u.pathname);return f||new Response('',{status:404});})());return;}
 if(/\/media\/[^/]+\.(webp|png|jpg|svg|mp3)$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(CACHE);const k=u.pathname+u.search;const hit=await c.match(k);if(hit)return hit;const r=await fetch(e.request);if(r.ok)c.put(k,r.clone());return r;})());return;}
 if(e.request.mode==='navigate'||/\.(dc\.html|js|webmanifest|png)$/.test(u.pathname)){e.respondWith((async()=>{const p=await caches.open(PAGES);const key=u.pathname;const hit=await p.match(key);
  if(hit)return hit;
  const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok&&!r.redirected){p.put(u.pathname,r.clone());}return r;}).catch(()=>null);
  
  const r=await net;return r||(await p.match(B+'Main.dc.html'))||new Response('',{status:504});})());}
});

self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(cs){for(var i=0;i<cs.length;i++){if('focus' in cs[i])return cs[i].focus();}if(self.clients.openWindow)return self.clients.openWindow('./');}));});
