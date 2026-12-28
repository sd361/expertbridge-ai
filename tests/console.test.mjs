import test from 'node:test';
import assert from 'node:assert/strict';
import {operatorRequest,requireOwner} from '../server/console.mjs';
import {operatorConsole,isOwnerAccount} from '../public/console.mjs';
import {makeEntry} from '../delivery/entry.mjs';
import {bundle,edgeModule,offlinePage} from '../delivery/build.mjs';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const target='00000000-0000-4000-8000-000000000012';
const uid='00000000-0000-4000-8000-000000000011';
const view={op:'members',viewer:uid};
const approval={op:'approve',viewer:uid,id:target,expected:'reviewing',display:'Name',en:'Instructor',ar:'خبير',consent:true};
test('request parser bounds pages, rejects unknown operations and strips administrative claims',()=>{
 const parse=a=>operatorRequest(a,uid);
 assert.deepEqual(parse({...view,staff:'owner',otherUid:target}).args,{viewer:uid,page:0,filter:'all',query:''});
 for(const a of [{...view,viewer:target},{...view,op:'bootstrap'},{...view,op:'constructor'},{...view,page:-1},
  {...view,filter:'pending'},{...view,query:'q'.repeat(81)},{...approval,expected:'submitted'},
  {...approval,display:'<test>'},{...approval,consent:false},{...approval,id:'none'},{...approval,op:'suspend'}])assert.throws(()=>parse(a));
 assert.ok(parse(approval).args.consent);
});
const userUI=(member,request)=>{
 const t=(_,en)=>en,esc=a=>String(a??'').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const ui=operatorConsole({t,viewer:member,esc,api:request,cat:x=>x,missing:()=>'404',link:(href,title)=>title,btn:(a,b)=>a+' '+b,modal:()=>{},toast:()=>{},render:()=>{}});
 return ui;
};
test('signed-out, ordinary, suspended and guest users cannot load staff data or a privileged route',async()=>{
 let read=0;
 for(const viewer of [null,{uid},{uid,staff:'suspended'},{uid,staff:'owner',trial:true}]){
  const ui=userUI(()=>viewer,async()=>read++);
  assert.equal(await ui.route('members'),'404');
  assert.equal(ui.staff(),false);
 }
 const review=userUI(()=>({uid,staff:'reviewer'}),async()=>read++);
 assert.equal(await review.route('members'),'404');
 assert.equal(await review.route('bookings'),'404');
 assert.equal(await review.route('applications'),'404');
 assert.equal(review.staff(),false);
 assert.equal(read,0);
});
test('the console escapes untrusted text, rejects stale viewer responses, and drops cached rows on exit',async()=>{
 let member={uid,staff:'owner'},resolve;
 const ui=userUI(()=>member,async()=>({rows:[{name:'<img onerror>',email:'<script>',verified:true,id:target,role:'member',created:new Date()}]}));
 const content=await ui.route('members');
 assert.ok(content.includes('&lt;img')&&content.includes('adm-suspend')&&!content.includes('<script>'));
 ui.forget();
 await assert.rejects(ui.act('adm-suspend',target),/staff_only/);
 const stale=userUI(()=>member,()=>new Promise(r=>resolve=r));
 const request=stale.route('members');member={uid:target};resolve({rows:[{email:'private info'}]});
 assert.equal(await request,'');
});
test('admin gateway retains the same-origin and viewer boundary, denies non-staff and expires suspended sessions',async t=>{
 const original=globalThis.fetch;
 process.env.SUPABASE_URL='https://opstest.supabase.co';
 process.env.SUPABASE_PUBLISHABLE_KEY='sb_publishable_synthetic';
 const {makeServer}=await import('../server/main.mjs?admins');
 const server=makeServer();
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 t.after(()=>{server.close();globalThis.fetch=original});
 const root='http://127.0.0.1:'+server.address().port;
 const good=body=>Response.json(body);
 const reviewer='00000000-0000-4000-8000-000000000013';
 let calls=0, allowed=true;
 globalThis.fetch=async (url,opts)=>{
  if(url.includes('/auth/v1/token?')){
   const who=JSON.parse(opts.body).email.split('@')[0];
   return good({access_token:who,refresh_token:'synthetic',expires_in:3800});
  }
  const bearer=opts.headers.Authorization.slice(7);
  if(url.endsWith('/eb_action'))return good({uid:bearer,staff:bearer===uid?'owner':bearer===reviewer?'reviewer':null,name:'Demo'});
  if(url.endsWith('/eb_practice'))return good({});
  if(url.endsWith('/eb_accept_owner'))return good(bearer===uid&&JSON.parse(opts.body).ticket==='c'.repeat(64));
  if(url.endsWith('/eb_console')){
   calls++;
   if(!allowed||bearer!==uid)return Response.json({message:'staff_only'},{status:400});
   const {op,args}=JSON.parse(opts.body);
   assert.equal(args.viewer,uid);assert.equal(args.staff,undefined);
   return good(op==='suspend'?{ok:true}:{rows:[],more:false});
  }
  throw Error('unknown endpoint');
 };
 function client(){
  let cookie='';
  return async(op,body,status=200,headers={})=>{
   const resp=await original(root+'/api/'+op,{method:body?'POST':'GET',headers:{cookie,'x-bridge':'1','content-type':'application/json',...headers},body:body?JSON.stringify(body):undefined});
   if(resp.headers.has('set-cookie'))cookie=resp.headers.get('set-cookie').split(';')[0];
   const result=await resp.json();
   assert.equal(resp.status,status,op+' '+JSON.stringify(result).slice(0,90));
   assert.match(resp.headers.get('cache-control'),/no-store/);
   return result;
  };
 }
 const a=client(),b=client(),guest=client(),review=client(),login=id=>({email:id+'@example.invalid',password:'synthetic-test'});
 await a('admin',view,401);await guest('trial',{name:'demo'});await guest('admin',view,403);
 await a('login',login(uid));await b('login',login(target));await review('login',login(reviewer));
 await review('admin',{op:'applications',viewer:reviewer,staff:'owner'},403);
 const invite={viewer:uid,ticket:'c'.repeat(64)};
 await guest('owner-claim',invite,403);
 await b('owner-claim',invite,403);
 await a('owner-claim',{...invite,ticket:'invalid'},403);
 await a('owner-claim',{...invite,ticket:'d'.repeat(64)},403);
 assert.deepEqual(await a('owner-claim',invite),{ok:true});
 await a('admin',view,403,{origin:'https://example.invalid'});
 await a('admin',{...view,viewer:target},403);
 await a('admin',{...view,op:'appoint',id:target,expected:'owner'},400);
 assert.equal(calls,0);
 await b('admin',{...view,viewer:target,staff:'owner'},403);
 assert.deepEqual(await a('admin',{...view,staff:'owner'}),{rows:[],more:false});
 await a('admin',{...view,op:'suspend',expected:'member',id:target});
 assert.equal((await b('state')).user,null);
 allowed=false;await a('admin',view,403);assert.equal(calls,3);
});
test('the alternate site forwards staff calls only through its existing protected POST gateway',async()=>{
 let n=0;
 const worker=makeEntry({},async (url,opts)=>{
  n++;assert.ok(url.endsWith('/api/admin'));assert.equal(opts.headers.get('cookie'),'__Host-eb='+'f'.repeat(64));
  return Response.json({rows:[]});
 });
 const request=origin=>new Request('https://alternate.test/api/admin',{method:'POST',body:JSON.stringify(view),
  headers:{'x-bridge':'1',origin,'content-type':'application/json',cookie:'__Host-eb='+'f'.repeat(64)+'; unrelated=yes'}});
 assert.equal((await worker.fetch(request('https://unrelated.test'))).status,403);
 assert.equal((await worker.fetch(request('https://alternate.test'))).status,200);
 assert.equal(n,1);
});
test('private walkthrough has no network access or persistent storage and exercises the same controls',async()=>{
 const code=bundle('admin-preview.mjs');
 assert.doesNotMatch(code,/\bfetch\(|localStorage|sessionStorage|document\.cookie/);
 assert.doesNotMatch(offlinePage(),/sample-0|demo-visit-/);
 const worker=(await import('data:text/javascript;base64,'+Buffer.from(edgeModule()).toString('base64'))).default;
 const cfg={EB_OWNER_EMAIL:'owner@example.invalid',EB_OWNER_TICKET:'a'.repeat(64)};
 const headers={'oai-authenticated-user-id':'verified','oai-authenticated-user-email':cfg.EB_OWNER_EMAIL};
 for(const asset of ['admin-preview.html','admin-preview.mjs']){
  assert.equal((await worker.fetch(new Request('https://example.test/'+asset),cfg)).status,404);
  assert.equal((await worker.fetch(new Request('https://example.test/'+asset,{headers:{...headers,'oai-authenticated-user-email':'other@example.invalid'}}),cfg)).status,404);
 }
 const res=await worker.fetch(new Request('https://example.test/admin-preview.html',{headers}),cfg);
 assert.equal(res.status,200);assert.match(res.headers.get('content-security-policy'),/connect-src 'none'/);
 assert.ok((await res.text()).includes('admin-preview.mjs'));
 const nodes=new Map();
 const $=k=>{if(!nodes.has(k))nodes.set(k,{innerHTML:'',close(){},showModal(){}});return nodes.get(k)};
 const location={hash:'#admin'},ctx={location,document:{documentElement:{},querySelector:$,addEventListener(){}},
  window:{addEventListener(){}},setTimeout(){},clearTimeout(){},FormData:class{constructor(f){return new Map(Object.entries(f.values||{}))}}};
 const demo=await runInNewContext('(async()=>{\n'+code+'\nreturn {ops,render,store,lang:()=>en=true}})()',ctx);
 assert.match($('#main').innerHTML,/إدارة المنصة/);
 demo.lang();
 for(const page of ['members','applications','bookings','events','overview']){
  location.hash='#admin/'+page;await demo.render();assert.match($('#main').innerHTML,/Platform administration/);
 }
 location.hash='#admin/members';await demo.render();
 await demo.ops.act('adm-suspend','sample-1');assert.match($('dialog').innerHTML,/Suspend account/);
 await demo.ops.submit({dataset:{form:'adm-confirm'}});
 assert.equal(demo.store.members[1].role,'suspended');
 assert.equal(demo.store.events[0].operation,'suspend');
});
test('the SQL upgrade contains no browser-grantable owner path and uses non-exposed staff data',()=>{
 const sql=readFileSync(new URL('../db/008_operator_console.sql',import.meta.url),'utf8');
 assert.match(sql,/revoke all on function eb_private\.activate_first_owner\(uuid\) from public,anon,authenticated/);
 assert.match(sql,/create function public.eb_console[^;]+security invoker/);
 assert.match(sql,/join auth.sessions/);
 assert.doesNotMatch(sql,/raw_user_meta_data|service_role|secret_key/);
});

test('only the verified single owner role can expose or request the owner console',()=>{
 const verified={uid,staff:'owner',trial:false};
 assert.equal(isOwnerAccount(verified),true);assert.doesNotThrow(()=>requireOwner(verified,uid));
 for(const u of [null,{uid,name:'Saadoon'},{uid,staff:'reviewer'},{uid,staff:'owner',trial:true},{uid,staff:'suspended'}]){assert.equal(isOwnerAccount(u),false);assert.throws(()=>requireOwner(u,uid),/staff_only/)}
 assert.throws(()=>requireOwner(verified,target),/staff_only/);
});
