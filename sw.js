const C='weer-v4';
const SHELL=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png'];
const LIB='https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const bewaar=(c,req,r)=>{if(r&&(r.ok||r.type==='opaque'))c.put(req,r.clone());return r};
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
 // MapLibre staat vast op een versie: uit de cache als hij er is
 if(u.href.startsWith(LIB)){e.respondWith(caches.open(C).then(async c=>await c.match(req)||fetch(req).then(r=>bewaar(c,req,r))));return}
 // kaartstijl, lettertypes en iconen van OpenFreeMap: snel uit de cache, op de achtergrond verversen
 if(u.host==='tiles.openfreemap.org'&&/^\/(styles|fonts|sprites)\//.test(u.pathname)){e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(req);const net=fetch(req).then(r=>bewaar(c,req,r)).catch(()=>hit);return hit||net}));return}
 if(u.origin!==location.origin)return;
 // de app zelf: eerst het netwerk, zodat een update direct zichtbaar is; offline uit de cache
 if(req.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('index.html')){e.respondWith(caches.open(C).then(c=>fetch(u.origin+u.pathname,{cache:'no-cache'}).then(r=>bewaar(c,'index.html',r)).catch(async()=>await c.match('index.html')||c.match('./'))));return}
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(req,{ignoreSearch:true});const net=fetch(req).then(r=>bewaar(c,req,r)).catch(()=>hit);return hit||net}))});
