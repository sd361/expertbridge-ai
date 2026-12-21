import test from 'node:test';
import assert from 'node:assert/strict';
import {makeEntry} from '../delivery/entry.mjs';
import {edgeModule,offlinePage} from '../delivery/build.mjs';
const host='https://example.test';
const post=(data={},params={})=>({method:'POST',headers:{'x-bridge':'1',origin:host,'content-type':'application/json','sec-fetch-site':'same-origin',...params},body:JSON.stringify(data)});
test('edge and offline clients contain the public engineering and contracts UI',async()=>{
 const page=offlinePage();
 assert.match(page,/data-mode="offline"/);
 assert.match(page,/connect-src 'none'/);
 assert.doesNotMatch(page,/<script [^>]*src=|<link [^>]*rel="stylesheet"|^import .* from /m);
 assert.match(page,/data:image\/webp;base64,/);
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(edgeModule()).toString('base64'))).default;
 const get=async path=>worker.fetch(new Request(host+path));
 const shell=await (await get('/service.mjs')).text();
 const paths=JSON.parse(shell.match(/const assets=(\[.*\]);/)[1]);
 assert.ok(paths.includes('/app.mjs')&&paths.includes('/plant.webp'));
 for(const path of paths){
  assert.doesNotMatch(path,/\/api\/|\.env|server\/|\.git/);
  const r=await get(path);
  assert.equal(r.status,200);
  assert.ok((await r.arrayBuffer()).byteLength>0);
 }
 assert.equal((await get('/server/main.mjs')).status,404);
 assert.equal((await get('/app.mjs')).headers.get('content-type'),'text/javascript; charset=utf-8');
 assert.equal((await get('/plant.webp')).headers.get('content-type'),'image/webp');
});
test('fixed API origin, method and size limits, no foreign cookies or identity headers',async()=>{
 let calls=0;
 const sid='d'.repeat(64);
 const worker=makeEntry({},async (url,m)=>{
  calls++;
  assert.equal(url,'https://expertbridge-sd361.onrender.com/api/trial');
  assert.equal(m.redirect,'manual');
  assert.equal(m.headers.get('cookie'),'__Host-eb='+sid);
  for(const h of ['authorization','oai-authenticated-user-email','oai-authenticated-user-id','referer','x-forwarded-for'])assert.equal(m.headers.has(h),false);
  return Response.json({ok:true},{headers:{'set-cookie':'__Host-eb='+sid+'; Path=/; Secure; HttpOnly; SameSite=Lax','access-control-allow-origin':'*'}});
 });
 const send=(path,o)=>worker.fetch(new Request(host+'/api/'+path,o));
 for(const [path,opts,status] of [
  ['trial',{},404],['state',post(),404],['unlisted',post(),404],['state?x=1',{},404],
  ['trial',post({},{origin:'https://thirdparty.test'}),403],
  ['trial',post({},{'x-bridge':'0'}),403],['trial',post({},{'sec-fetch-site':'cross-site'}),403],
  ['trial',post({},{'content-type':'text/plain'}),415],['trial',post({name:'x'.repeat(6010)}),413]
 ])assert.equal((await send(path,opts)).status,status);
 assert.equal(calls,0);
 const response=await send('trial',post({name:'demo'},{'oai-authenticated-user-email':'do-not-forward',cookie:'unrelated=123; __Host-eb='+sid+'; private=456',authorization:'dummy'}));
 assert.equal(calls,1);
 assert.equal(response.headers.has('access-control-allow-origin'),false);
 assert.match(response.headers.get('set-cookie'),/Secure; HttpOnly; SameSite=Lax/);
 assert.match(response.headers.get('cache-control'),/no-store/);
});
test('guest session and logout work against the Node handler through the second origin',async t=>{
 // Run a local server with the same cookie policy as the hosted service.
 const saved=process.env.SECURE_COOKIES;
 process.env.SECURE_COOKIES='1';
 const {makeServer:makeSecure}=await import('../server/main.mjs?secure-edge');
 if(saved===undefined)delete process.env.SECURE_COOKIES;else process.env.SECURE_COOKIES=saved;
 const s=makeSecure();
 await new Promise(ok=>s.listen(0,'127.0.0.1',ok));
 t.after(()=>s.close());
 const port=s.address().port;
 const worker=makeEntry({},(url,options)=>{
  if(options.method==='POST')options.headers.set('origin','https://127.0.0.1:'+port);
  return fetch('http://127.0.0.1:'+port+new URL(url).pathname,options);
 });
 const call=(p,opts)=>worker.fetch(new Request(host+'/api/'+p,opts));
 const a=await call('trial',post({name:'Local QA'}));
 assert.equal(a.status,200);
 const cookie=a.headers.get('set-cookie').split(';')[0];
 const state=async()=>await (await call('state',{headers:{cookie}})).json();
 assert.equal((await state()).user.trial,true);
 const logout=await call('logout',post({},{cookie}));
 assert.match(logout.headers.get('set-cookie'),/Max-Age=0/);
 assert.equal((await state()).user,null);
});
test('a waking server or redirect never returns unexpected HTML to clients',async()=>{
 for(const stub of [()=>new Response('Loading'),()=>Response.redirect('https://example.test/'),()=>{throw Error('timeout')}]){
  const r=await makeEntry({},stub).fetch(new Request(host+'/api/state'));
  assert.equal(r.status,503);
  assert.deepEqual(await r.json(),{error:'offline'});
 }
});

test('offline readiness requires every asset in the installed release, including the bundled client',async()=>{
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(edgeModule()).toString('base64'))).default;
 const bundled=await (await worker.fetch(new Request(host+'/service.mjs'))).text();
 for(const source of [bundled,readFileSync(new URL('../public/service.mjs',import.meta.url),'utf8')]){
  const handlers={};
  let keys=[],pending,result;
  const cache={addAll:async list=>{keys=list},keys:async()=>keys};
  const self={addEventListener:(k,fn)=>{handlers[k]=fn},skipWaiting:async()=>{}};
  runInNewContext(source,{self,URL,Request:class{constructor(path){this.url=host+path}},caches:{open:async()=>cache}});
  const waitUntil=p=>{pending=p};
  handlers.install({waitUntil});await pending;
  assert.ok(keys.length>6);
  assert.ok(keys.every(req=>!req.url.includes('/api/')));
  const query=async()=>{
   result=null;
   handlers.message({data:'check-public-shell',ports:[{postMessage:data=>{result=data}}],waitUntil});
   await pending;return result;
  };
  assert.equal(await query(),true);
  keys=keys.filter(r=>!r.url.endsWith('/workspace.css'));
  assert.equal(await query(),false);
 }
});
