import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deviceInfo,installSteps,installState,watchShell} from '../public/install.mjs';
import {edgeModule,offlinePage} from '../delivery/build.mjs';
const asset=name=>readFileSync(new URL('../public/'+name,import.meta.url));
const text=name=>asset(name).toString();
const win=(standalone=false)=>{
 const ev={};
 return {navigator:{standalone},matchMedia:()=>({matches:false}),addEventListener:(key,fn)=>{ev[key]=fn},emit:(key,data)=>ev[key](data)};
};
test('iPhone, iPadOS desktop mode, Android webviews and PCs use matching install instructions',()=>{
 for(const [nav,device,term] of [
  [{userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_4 like Mac OS X) Safari/604.1'},'ios','Safari'],
  [{platform:'MacIntel',maxTouchPoints:5,userAgent:'Macintosh'},'ios','Safari'],
  [{userAgent:'Mozilla/5.0 (Linux; Android 16; wv) Chrome/140'},'android','Chrome'],
  [{userAgent:'Windows NT 10.0; Win64 Edge/145'},'desktop','Edge'],
  [{platform:'MacIntel',maxTouchPoints:0},'desktop','Dock']
 ]){
  const actual=deviceInfo(nav);
  assert.equal(actual.device,device);
  for(const lang of [0,1]){
   const lines=installSteps(device,(...pair)=>pair[lang],actual.mac);
   assert.equal(lines.length,3);assert.ok(lines[0].includes(term));
  }
 }
 assert.ok(deviceInfo({userAgent:'Android; wv)'}).embedded);
 assert.ok(deviceInfo({userAgent:'iPhone ChatGPT'}).embedded);
});
test('install prompt is user-driven, one use only, and cancellation leaves the manual flow',async()=>{
 const w=win();
 const controller=installState(w,()=>{});
 let calls=0,prevented=false;
 const offer=()=>w.emit('beforeinstallprompt',{preventDefault(){prevented=true},prompt(){calls++},userChoice:Promise.resolve({outcome:'dismissed'})});
 await controller.prompt();assert.equal(calls,0);
 offer();assert.equal(calls,0);assert.ok(prevented&&controller.state().available);
 await Promise.all([controller.prompt(),controller.prompt()]);
 assert.equal(calls,1);assert.equal(controller.state().available,false);assert.equal(controller.state().notice,'manual');
 w.emit('beforeinstallprompt',{preventDefault(){},prompt(){throw Error('declined')}});
 await controller.prompt();assert.equal(controller.state().busy,false);
 offer();await controller.prompt();assert.equal(calls,2);
});
test('accepting an offer is distinct from completed installation, and installed clients cannot reprompt',async()=>{
 const w=win();
 const controller=installState(w,()=>{});
 w.emit('beforeinstallprompt',{preventDefault(){},prompt:async()=>({outcome:'accepted'})});
 await controller.prompt();
 assert.equal(controller.state().notice,'accepted');
 assert.equal(controller.state().installed,false);
 w.emit('appinstalled');assert.equal(controller.state().installed,true);
 w.emit('beforeinstallprompt',{preventDefault(){assert.fail('unexpected prompt')},prompt(){}});
 assert.equal(controller.state().available,false);
 assert.equal(installState(win(true),()=>{}).state().installed,true);
 const desk=win();desk.matchMedia=()=>({matches:true});
 assert.equal(installState(desk,()=>{}).state().installed,true);
});
test('installer and workspace share a credentialed manifest, installed start, shortcuts and high-resolution icons',()=>{
 const m=JSON.parse(text('app.webmanifest'));
 assert.equal(m.id,'/');assert.equal(m.start_url,'/launch.html');assert.equal(m.scope,'/');
 assert.equal(m.display,'standalone');
 const sw=text('service.mjs');
 for(const file of ['index.html','install.html','launch.html']){
  const html=text(file);
  assert.match(html,/<link rel="manifest" href="\/app.webmanifest" crossorigin="use-credentials">/);
  assert.match(html,/apple-mobile-web-app-capable" content="yes"/);
  assert.match(html,/apple-touch-icon.png/);
  assert.ok(sw.includes("'/" + file+"'"));
 }
 for(const url of m.shortcuts.map(s=>s.url))assert.match(url,/^\/#(?:management|library|field|stage\/commissioning\/electrical\/lab|reports)$/);
 for(const [purpose,size] of [['any',192],['any',512],['maskable',512],['apple',180]]){
  const name=purpose==='apple'?'/apple-touch-icon.png':m.icons.find(i=>i.purpose===purpose&&i.sizes===size+'x'+size).src;
  const data=asset(name.slice(1));
  assert.equal(data.readUInt32BE(16),size);assert.equal(data.readUInt32BE(20),size);
  assert.ok(sw.includes("'"+name+"'"));
 }
 for(const name of ['install.mjs','install.css','install-qr.svg'])assert.ok(sw.includes("'/" +name+"'"));
 assert.doesNotMatch(offlinePage(),/<link rel="manifest"|<script[^>]*src=["']\/install/);
});
test('the alternate address serves every install asset from its own host and never caches account APIs',async()=>{
 const module=await import('data:text/javascript;base64,'+Buffer.from(edgeModule()).toString('base64'));
 const request=async name=>module.default.fetch(new Request('https://test.invalid/'+name));
 const sw=await (await request('service.mjs')).text();
 const names=JSON.parse(sw.match(/const assets=(\[.*\]);/)[1]);
 assert.ok(!names.some(n=>n.startsWith('/api/')));
 assert.match(sw,/credentials:'same-origin',redirect:'error'/);
 for(const name of ['install.mjs','install.html','install.css','app.webmanifest','install-qr.svg','apple-touch-icon.png','icon-maskable.png']){
  assert.ok(names.includes('/'+name));
  const r=await request(name);
  assert.equal(r.status,200);assert.deepEqual(Buffer.from(await r.arrayBuffer()),asset(name));
 }
 const html=text('install.html'),svg=text('install-qr.svg');
 assert.equal(html.match(/data-qr-origin="([^"]+)"/)[1],svg.match(/data-origin="([^"]+)"/)[1]);
});
test('no service worker means no claim of offline readiness',()=>{
 let ready=true;
 watchShell({navigator:{}},v=>{ready=v});
 assert.equal(ready,false);
});
test('the installed launcher is an accessible static light screen with recovery paths, no JS required',async()=>{
 const h=text('launch.html');
 assert.match(h,/color-scheme" content="light"/);
 assert.match(h,/href="\/\?launch=17#home"/);
 assert.match(h,/href="\/api\/health"/);
 assert.doesNotMatch(h,/<script|<iframe|#admin|لوحة المالك|Owner dashboard/);
 assert.match(text('index.html'),/id="start-fallback"/);
 assert.match(text('service.mjs'),/req.mode==='navigate'/);
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(edgeModule()).toString('base64'))).default;
 const r=await worker.fetch(new Request('https://example.test/launch.html?fresh=17'));
 assert.equal(r.status,200);assert.equal(await r.text(),h);
 assert.match(r.headers.get('content-security-policy'),/style-src 'self' 'unsafe-inline'/);
});
