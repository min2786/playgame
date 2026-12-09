/* V111: master arena artwork and animated character details. */
const CACHE = 'choi-arcade-v112';
const CORE = ['./','index.html','manifest.webmanifest','icons/icon.svg','playgames/seastars/index.html','playgames/seastars/assets/seastars-lobby.svg','playgames/seastars/assets/seastars-hero-atlas.webp','playgames/seastars/assets/art/seastars-arena-master.svg?v=111','playgames/seastars/assets/art/seastars-emote-atlas.svg?v=112'];
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE)
  .then(cache=>Promise.allSettled(CORE.map(path=>cache.add(path))))
  .then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys()
  .then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key))))
  .then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const req=e.request;if(req.method!=='GET')return;
 const url=new URL(req.url),isPage=req.mode==='navigate',sameOrigin=url.origin===location.origin;
 const isFont=/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
 if(!sameOrigin&&!isFont)return;
 if(sameOrigin&&url.pathname.startsWith('/api/'))return;
 if(isPage||(sameOrigin&&/\.js$/.test(url.pathname))){
  e.respondWith(fetch(req).then(response=>{
   if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}
   return response;
  }).catch(()=>caches.match(req).then(hit=>hit||caches.match('index.html'))));
  return;
 }
 e.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{
  if(response.ok||response.type==='opaque'){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy))}
  return response;
 })));
});
