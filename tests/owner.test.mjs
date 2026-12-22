import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {makeEntry} from '../delivery/entry.mjs';
import {edgeModule,offlinePage} from '../delivery/build.mjs';

const site='https://site.example.invalid',uid='10000000-0000-4000-8000-000000000111';
const ticket='d'.repeat(64),email='member@example.invalid';
const env={EB_OWNER_EMAIL:email,EB_OWNER_TICKET:ticket};
const person={'oai-authenticated-user-id':'tester','oai-authenticated-user-email':email};
const session='__Host-eb='+'3'.repeat(64);
const authHeaders={...person,cookie:session,origin:site,'x-bridge':'1','content-type':'application/json'};
test('private contact requires a matching signed-in visitor and does not expose a credential',async()=>{
 const hook=makeEntry({},()=>{throw Error('no upstream')});
 const get=(headers,cfg=env)=>hook.fetch(new Request(site+'/api/owner-contact',{headers}),cfg);
 for(const h of [{},{...person,'oai-authenticated-user-email':'another@example.invalid'},{'oai-authenticated-user-email':email}]){
  const result=await get(h);
  assert.equal(result.status,403);
  assert.equal((await result.text()).includes(email),false);
 }
 assert.equal((await get(person,{})).status,403);
 const r=await get(person);
 assert.match(r.headers.get('cache-control'),/no-store/);
 assert.deepEqual(await r.json(),{email});
});
test('private activation only forwards the expected identity-bound request after origin and cookie checks',async()=>{
 let service;
 const w=makeEntry({},async (url,opt)=>{service=[url,opt];return Response.json({ok:true})});
 const post=headers=>w.fetch(new Request(site+'/api/owner-claim',{method:'POST',headers,
   body:JSON.stringify({viewer:uid,ticket:'ignore',other:'strip'})}),env);
 for(const h of [{origin:'https://evil.invalid'},{'x-bridge':''},{'oai-authenticated-user-id':''},{cookie:''}]){
  assert.ok([401,403].includes((await post({...authHeaders,...h})).status));
  assert.equal(service,undefined);
 }
 const res=await post(authHeaders);
 assert.deepEqual(await res.json(),{ok:true});
 const [url,opt]=service;
 assert.ok(url.endsWith('/api/owner-claim'));
 assert.equal(opt.headers.get('oai-authenticated-user-id'),null);
 assert.equal(opt.headers.get('oai-authenticated-user-email'),null);
 assert.equal(opt.headers.get('cookie'),session);
 assert.deepEqual(JSON.parse(opt.body),{viewer:uid,ticket});
});
test('private setup stays out of offline packs and no personal address or secret enters its source',async()=>{
 const mod=edgeModule(),off=offlinePage();
 assert.ok(!off.includes('owner-contact')&&!off.includes('EB_OWNER_TICKET'));
 const worker=await import('data:text/javascript;base64,'+Buffer.from(mod).toString('base64'));
 const asset=path=>worker.default.fetch(new Request(site+'/'+path),env);
 const html=await asset('owner.html');
 assert.equal(html.status,200);assert.match(html.headers.get('cache-control'),/no-store/);
 assert.match(await html.text(),/new-password/);
 assert.doesNotMatch(await (await asset('service.mjs')).text(),/owner\.(html|mjs)/);
 const source=await (await asset('owner.mjs')).text();
 assert.ok(![ticket,email,'EB_OWNER_TICKET','localStorage'].some(key=>source.includes(key)));
});
test('the private page registers, waits for email verification, then claims the current account and checks its role',async()=>{
 const nodes={},steps=[],get=id=>nodes[id]??={id,hidden:true,disabled:false,value:'',reset(){},addEventListener(name,fn){this[name]=fn}};
 const document={getElementById:get,querySelectorAll:()=>[]};
 const window={addEventListener(){}};
 const sessionStorage={setItem(){},getItem(){},removeItem(){}};
 let active=false,signedIn=false,verified=false;
 const fetch=async(url,opts)=>{
  const path=url.slice(5);steps.push(path);
  if(path==='owner-contact')return Response.json({email});
  if(path==='state')return Response.json({cloud:true,user:signedIn?{uid,staff:active?'owner':null}:null});
  const data=JSON.parse(opts.body);
  if(path==='signup')return Response.json({verify:true});
  if(path==='login'){
   if(!verified)return Response.json({error:'verify_email'},{status:400});
   signedIn=true;return Response.json({ok:true});
  }
  if(path==='owner-claim'){active=verified&&signedIn&&data.viewer===uid;return Response.json({ok:true})}
  throw Error('unexpected path');
 };
 runInNewContext(readFileSync('delivery/owner.mjs','utf8'),{document,window,sessionStorage,fetch,AbortSignal});
 const wait=()=>new Promise(resolve=>setImmediate(resolve));
 const submit=async()=>{get('pw').value=get('repeat').value='demo-only-123';get('credentials').submit({preventDefault(){}});await wait()};
 await wait();
 assert.equal(get('contact').textContent,email);assert.equal(get('credentials').hidden,false);
 await submit();
 assert.equal(get('pw').value,'');assert.equal(get('repeat').disabled,true);
 await submit();
 assert.equal(active,false);assert.equal(get('alert').hidden,false);
 verified=true;await submit();
 assert.equal(active,true);assert.equal(get('open').hidden,false);
 assert.deepEqual(steps,['owner-contact','state','signup','login','login','state','owner-claim','state']);
});
