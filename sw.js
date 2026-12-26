self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())await caches.delete(k);
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  await self.registration.unregister();
  for(const c of cs){try{await c.navigate(c.url)}catch(_){}}
})()));
