// Standalone game cache, restricted to the /game/ directory.
const CACHE='sunborn-sagas-3020';
const CORE=[
  "./index.html",
  "./manifest.webmanifest",
  "./assets/app-icon-192.png",
  "./assets/app-icon-512.png",
  "./local-saves.js?v=3020",
  "./combat-balance.js?v=3020",
  "./game.js?v=3020",
  "./montu-rig.js?v=3020",
  "./montu-sprites.js?v=3020",
  "./journey.js?v=3020",
  "./update202.js?v=3020",
  "./encounters.js?v=3020",
  "./recovery.js?v=3020",
  "./graphics.js?v=3020",
  "./roster.js?v=3020",
  "./hero-powers.js?v=3020",
  "./combat-reactions.js?v=3020",
  "./oasis-versus.js?v=3020",
  "./mobile.js?v=3020",
  "./combat-motion.js?v=3020",
  "./fullscreen-stage.js?v=3020",
  "./lumen-recharge.js?v=3020",
  "./lumen-shield.js?v=3020",
  "./montu-staff-motion.js?v=3020",
  "./combat-footwork.js?v=3020",
  "./guardian-mastery.js?v=3020",
  "./sunborn-opening.js?v=3020",
  "./visual-performance.js?v=3020",
  "./touch-interface.js?v=3020",
  "./gebkha-expansion.js?v=3020",
  "./guardian-barrier.js?v=3020",
  "./xbox-controller.js?v=3020",
  "./release-render.js?v=3020",
  "./release-progression.js?v=3020",
  "./release-audio.js?v=3020",
  "./website-player.js?v=3020",
  "./fullscreen-stage.css?v=3020",
  "./standalone.css?v=3020"
];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('sunborn-sagas-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin||!url.pathname.startsWith(new URL(self.registration.scope).pathname)||request.headers.has('Range'))return;
 if(request.mode==='navigate'){
  // Always check for the latest game HTML. Existing caches are only a fallback.
  event.respondWith(fetch(request,{cache:'no-cache'}).then(response=>{
   return response;
  }).catch(()=>caches.match(request).then(cached=>cached||caches.match('./index.html'))));
  return;
 }
 const core=CORE.some(path=>new URL(path,self.registration.scope).href===url.href);
 if(!core&&request.destination!=='image')return; // Stream existing audio normally; no extra downloads.
 event.respondWith(caches.open(CACHE).then(async cache=>{
  const cached=await cache.match(request);
  if(cached)return cached;
  const response=await fetch(request);
  if(response.ok&&response.type==='basic')try{await cache.put(request,response.clone())}catch{}
  return response;
 }));
});
