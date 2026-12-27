// Only the public, immutable-in-content shell belongs in this cache.
const VERSION='eb-shell-v16-0';
const assets=['/','/index.html','/install.html','/install.mjs','/install.css','/install-qr.svg','/apple-touch-icon.png','/icon-maskable.png','/app.mjs','/console.mjs','/release-model.mjs','/platform-console.mjs','/console.css','/mastery.mjs','/master-checks.mjs','/roadmaps.mjs','/tutor-model.mjs','/tutor-ui.mjs','/tutor.css','/roadmaps.css','/academy.mjs','/controls.mjs','/management.mjs','/project-course.mjs','/workspace.css','/plant.webp','/directory.mjs','/phases.mjs','/plant-art.mjs','/fieldwise/equipment.mjs','/project.css','/consultations.mjs','/art.mjs','/icons.mjs','/lessons.mjs','/practice.mjs','/workshop.mjs','/calendar.mjs','/room.mjs','/style.css','/practice.css','/Regular.woff','/Bold.woff','/mark.svg','/app.webmanifest','/icon-192.png','/icon-512.png','/fieldwise/ui.mjs','/fieldwise/model.mjs','/fieldwise/records.mjs','/fieldwise/ui.css'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(VERSION);
 await cache.addAll(assets.map(url=>new Request(url,{credentials:'omit',cache:'reload'})));
 // Activate a complete public release only. Retire all earlier offline assets.
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const old=(await caches.keys()).filter(key=>key.startsWith('eb-shell-')&&key!==VERSION);
 await Promise.all(old.map(key=>caches.delete(key)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||u.search||!assets.includes(u.pathname))return;
 // Fetch only the public shell from the installed release.
 event.respondWith(caches.open(VERSION).then(async cache=>(await cache.match(u.pathname))||fetch(req)));
});
// A bundled build has a different asset list. Check this worker’s actual release.
self.addEventListener('message',event=>{
 const port=event.ports[0];
 if(!['check-public-shell','check-install-shell'].includes(event.data)||!port)return;
 event.waitUntil((async()=>{
  try{
   const cache=await caches.open(VERSION);
   const saved=new Set((await cache.keys()).map(req=>new URL(req.url).pathname));
   port.postMessage(assets.every(path=>saved.has(path)));
  }catch{port.postMessage(false)}
 })());
});
