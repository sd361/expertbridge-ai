import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {courses,scaled,nextLesson} from '../public/lessons.mjs';
import {trialStore} from '../server/trial.mjs';

delete process.env.RENDER;
delete process.env.SECURE_COOKIES;
delete process.env.SUPABASE_URL;
delete process.env.SUPABASE_PUBLISHABLE_KEY;
delete process.env.OPENAI_API_KEY;
const {makeServer}=await import('../server/main.mjs');
const server=makeServer();
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
after(()=>server.close());
const base=`http://127.0.0.1:${server.address().port}`;
function client(){
 let cookie='';
 return async(op,data,code=200,extra={})=>{
  const res=await fetch(base+'/api/'+op,{method:data?'POST':'GET',headers:{Cookie:cookie,'Content-Type':'application/json','X-Bridge':'1',...extra},body:data?JSON.stringify(data):undefined});
  assert.equal(res.status,code,`${op} returned ${res.status}`);
  if(res.headers.has('Set-Cookie')){
   const v=res.headers.get('Set-Cookie');
   assert.match(v,/HttpOnly; SameSite=Lax/);cookie=v.split(';')[0];
  }
  return res.headers.get('content-type').includes('json')?res.json():res;
 };
}
test('bilingual material, scaling and individual revision order',()=>{
 assert.equal(courses.length,4);assert.equal(courses.flatMap(c=>c.units).length,12);
 for(const c of courses)for(const u of c.units){
  for(const pair of [u.body,u.question,u.name,u.why,u.task,...u.options])assert.ok(pair.length===2&&pair.every(Boolean));
  assert.ok(u.options[u.answer]);
 }
 assert.deepEqual([4,8,12,16,20].map(n=>scaled(n)),[0,2.5,5,7.5,10]);
 assert.equal(scaled(8,20,100),40);
 assert.equal(nextLesson({'loop-0':true,'sql-2':false},'english'),'sql-2');
});
test('only the public app is served and cross-origin writes are rejected',async()=>{
 for(const p of ['/','/style.css','/mark.svg','/app.mjs','/art.mjs','/room.mjs','/icons.mjs','/lessons.mjs','/Regular.woff','/Bold.woff','/healthz']){
  const r=await fetch(base+p);assert.equal(r.status,200);assert.ok((await r.arrayBuffer()).byteLength>0);assert.match(r.headers.get('content-security-policy'),/frame-ancestors 'none'/);
 }
 for(const p of ['/db/beta.sql','/server/main.mjs','/.env','/media/current-ar.mp4','/..%2Fpackage.json'])assert.equal((await fetch(base+p)).status,404);
 const a=client();
 await a('trial',{name:'Test'},403,{Origin:'https://elsewhere.invalid'});
 await a('trial',{name:'Test'},403,{'X-Bridge':'0'});
 await a('slot',{},401);
});
test('single booking winner, no outsider, room lifecycle and rebooking',async()=>{
 const host=client(),a=client(),b=client(),unknown=client();
 for(const [c,name] of [[host,'Host'],[a,'Ali'],[b,'Basim'],[unknown,'Third']])await c('trial',{name});
 const start=Date.now()+5*60000, span={start:new Date(start),end:new Date(start+1800000)};
 const slot=(await host('slot',span)).slots[0].id;
 await host('slot',span,409);
 assert.equal((await a('availability',{invite:slot}))[0].name,'Host');
 const book=c=>c('book',{id:slot,topic:'Review'});
 const [one,two]=await Promise.allSettled([book(a),book(b)]);
 assert.equal([one,two].filter(r=>r.status==='fulfilled').length,1);
 const [learner,second]=one.value?[a,b]:[b,a];
 const id=(await host('state')).user.bookings[0].id;
 assert.equal((await second('book',{id:slot,topic:'Review'},409)).error,'unavailable');
 assert.deepEqual((await unknown('state')).user.bookings,[]);
 await learner('confirm',{id},409);
 await host('signal',{id},403);
 await host('roomtext',{id},403);
 await host('confirm',{id});
 await unknown('roomtext',{id},403);
 const nonce=crypto.randomUUID();
 const msg={id,nonce,text:'Can you clarify this?'};
 assert.equal((await host('roomtext',msg)).messages.length,1);
 assert.equal((await host('roomtext',msg)).messages.length,1);
 const received=(await learner('roomtext',{id})).messages[0];
 assert.equal(received.mine,false);assert.equal(received.text,msg.text);assert.equal(received.nonce,undefined);
 await learner('roomtext',{id,text:'Yes',nonce:crypto.randomUUID()});
 assert.equal((await host('roomtext',{id})).messages[1].text,'Yes');
 await learner('discuss',{op:'list'},403);
 await unknown('signal',{id},403);
 await learner('signal',{id,kind:'hello'});
 assert.equal((await host('signal',{id,kind:'hello'})).messages[0].kind,'hello');
 await learner('signal',{id,kind:'offer',sdp:'v=0'},403);
 await host('signal',{id,kind:'offer',sdp:'v=0'});
 assert.equal((await learner('signal',{id})).messages.at(-1).kind,'offer');
 await learner('signal',{id,kind:'answer',sdp:'v=0'});
 assert.equal((await host('signal',{id})).messages.at(-1).kind,'answer');
 await learner('cancel',{id});await host('signal',{id},403);await host('roomtext',{id},403);
 await book(second);
 await host('logout',{});assert.equal((await host('state')).user,null);
 assert.deepEqual((await second('state')).user.bookings,[]);
});
test('answers are scored on server and video requires enrollment',async()=>{
 const a=client();await a('film/ar',null,401);await a('trial',{name:'Study'});
 await a('film/ar',null,403);
 await a('enroll',{course:'loop'});
 assert.deepEqual((await a('enroll',{course:'loop'})).enrolled,['loop']);
 assert.equal((await a('answer',{course:'loop',lesson:'loop-0',option:0,passed:true})).progress['loop-0'],false);
 assert.equal((await a('answer',{course:'loop',lesson:'loop-0',option:1})).progress['loop-0'],true);
 for(const lang of ['ar','en']){
  const film=await a('film/'+lang,null,206,{Range:'bytes=0-31'});
  assert.match(film.headers.get('content-range'),/^bytes 0-31\//);
  assert.equal(Buffer.from(await film.arrayBuffer()).subarray(4,8).toString(),'ftyp');
 }
 await a('coach',{},403);
});
test('temporary identities and invitation links expire',()=>{
 let now=0;const store=trialStore(()=>now),uid=store.create('Test');
 assert.throws(()=>store.action(uid,'slot',{start:new Date(14400000),end:new Date(16200000)}),/invalid_time/);
 now=14400001;
 assert.throws(()=>store.action(uid,'dashboard'),/sign_in/);
});




test('practice scores recomputed, isolated, idempotent and purged on guest exit',async()=>{
 const a=client(),b=client();
 const sample={track:'protection',variant:0,answers:['٨٠','٢٤٠',0],marks:7,run:crypto.randomUUID()};
 await a('practice',sample,401);
 await a('trial',{name:'Lab A'});await b('trial',{name:'Lab B'});
 const scores=await a('practice',sample);
 assert.deepEqual(scores.protection,{first:2,marks:3,best:2,variant:0,attempts:1});
 assert.deepEqual(await a('practice',sample),scores);
 await a('practice',{...sample,answers:[1,2,9]},400);
 assert.deepEqual((await b('state')).practice,{});
 assert.deepEqual((await a('state')).practice,scores);
 const better=await a('practice',{...sample,answers:[80,240,1],run:crypto.randomUUID()});
 assert.deepEqual(better.protection,{first:2,marks:7,best:3,variant:0,attempts:2});
 await a('logout',{});
 assert.equal((await a('state')).practice,null);
});


test('Fieldwise routes and migrations are private, guests cannot sync', async()=>{
 const visitor=client();
 for(const path of ['/fieldwise/ui.mjs','/fieldwise/model.mjs','/fieldwise/records.mjs','/fieldwise/ui.css','/service.mjs','/icon-192.png','/app.webmanifest']){
  const r=await fetch(base+path);assert.equal(r.status,200,path);
 }
 for(const path of ['/fieldwise/standalone/server.py','/db/006_fieldwise.sql','/server/cloud.mjs'])assert.equal((await fetch(base+path)).status,404);
 await visitor('fieldwise',{op:'list'},401);
 await visitor('trial',{name:'FwTest'});
 await visitor('fieldwise',{op:'save',viewer:'somebody'},403);
 await visitor('fieldwise',{op:'list'},403);
 await visitor('logout',{});
});
test('private expert map API rejects anonymous and trial sessions',async()=>{
 const anon=client();await anon('expert-maps',{op:'list',viewer:'other'},401);
 const guest=client();await guest('trial',{name:'Guest tester'});await guest('expert-maps',{op:'list',viewer:'other'},403);
});
test('learning records and pilot require a permanent account',async()=>{
 const c=client();const read={viewer:'visitor',op:'read',payload:{}};
 await c('study',read,401);await c('trial',{name:'Study guest'});
 await c('study',read,403);await c('study',{...read,op:'pilot-summary'},403);
});
