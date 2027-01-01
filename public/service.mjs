// Only the public, immutable-in-content shell belongs in this cache.
const VERSION='eb-shell-v53-0';
const assets=['/','/index.html','/launch.html','/install.html','/install.mjs','/install.css','/install-qr.svg','/apple-touch-icon.png','/icon-maskable.png','/app.mjs','/project-workshops.mjs','/learning-paths.mjs','/diagram-lab.mjs','/journey.css','/learning-sync.mjs','/scenario-lab.mjs','/pilot.mjs','/academy-plus.css','/studio.mjs','/mini-labs.mjs','/studio.css','/console.mjs','/release-model.mjs','/platform-console.mjs','/console.css','/mastery.mjs','/management-academy.mjs','/generator-protection.mjs','/protection-circuits.mjs','/advanced-curriculum.mjs','/expert-supplements.mjs','/construction-curriculum.mjs','/pms-curriculum.mjs','/turbine-curriculum.mjs','/deep-lessons.mjs','/lesson-depth-basics.mjs','/lesson-depth-construction.mjs','/lesson-depth-equipment.mjs','/lesson-depth-field.mjs','/lesson-depth-management.mjs','/lesson-depth-pairs.mjs','/lesson-depth-phases.mjs','/lesson-depth-pms.mjs','/lesson-depth-specialist.mjs','/lesson-depth-turbine.mjs','/lesson-depth.mjs','/reference-science.mjs','/reference-review-catalog.mjs','/reference-lessons.mjs','/learning-visuals.mjs','/learning-primers.mjs','/engineering-suite.mjs','/master-checks.mjs','/roadmaps.mjs','/editor-agent.mjs','/site-agent.mjs','/content-structure.mjs','/content-manager.mjs','/knowledge-agent.mjs','/context-chat.mjs','/expert-maps.mjs','/references.mjs','/tutor-model.mjs','/tutor-ui.mjs','/tutor.css','/roadmaps.css','/reader.css','/academy.mjs','/controls.mjs','/management.mjs','/project-course.mjs','/workspace.css','/plant.webp','/directory.mjs','/phases.mjs','/plant-art.mjs','/fieldwise/equipment.mjs','/project.css','/consultations.mjs','/art.mjs','/icons.mjs','/lessons.mjs','/practice.mjs','/workshop.mjs','/calendar.mjs','/room.mjs','/style.css','/practice.css','/Regular.woff','/Bold.woff','/mark.svg','/app.webmanifest','/icon-192.png','/icon-512.png','/fieldwise/ui.mjs','/fieldwise/model.mjs','/fieldwise/records.mjs','/fieldwise/ui.css'];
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
 const launchQuery=(u.pathname==='/'&&u.search==='?launch=17')||(['/launch.html','/install.html'].includes(u.pathname)&&u.search==='?fresh=17');
 if(req.method!=='GET'||u.origin!==self.location.origin||(u.search&&!launchQuery)||!assets.includes(u.pathname))return;
 // Fetch only the public shell from the installed release.
 event.respondWith(caches.open(VERSION).then(async cache=>{
  if(req.mode==='navigate'){try{const r=await fetch(req);if(r.ok||r.status<500)return r;return (await cache.match(u.pathname))||r}catch{const r=await cache.match(u.pathname);if(r)return r;throw Error('offline')}}
  return (await cache.match(u.pathname))||fetch(req);
 }));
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
