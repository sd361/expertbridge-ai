import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {classify,chooseTopic,quizFeedback,rankTopics,replyLanguage,sensitive,tutorCatalog,tutorReply} from '../public/tutor-model.mjs';
import {consumeCallback,createTutor,recentTurns,recommendStudy} from '../public/tutor-ui.mjs';
import {clearTutor,tutorChat,tutorLink,tutorLinked} from '../server/tutor.mjs';
import {makeEntry} from '../delivery/entry.mjs';

const site='https://expertbridge-app.saadoon-aqeel.chatgpt.site';
const publicApp='https://expertbridge-sd361.onrender.com';
const session=()=>({user:'learner',until:Date.now()+3600000});
const start={origin:site,op:'begin',viewer:'learner',topic:'mg-evaluate'};
const question={viewer:'learner',engine:'router',topic:'mg-evaluate',question:'How are technical and price scores weighted?',turns:[],lang:'en'};
const completion=(state)=>({op:'finish',state,code:'test-authorization',origin:site});
const key='fictional-test-credential';
const ok=data=>Response.json(data);
const token=()=>ok({key});

test('local tutor supports explanation, example, plan and practice in both languages for all topics',()=>{
 for(const en of [true,false]){
  const {all}=tutorCatalog(en);
  assert.equal(all.length,161);
  for(const m of all){
   for(const intent of ['explain','simple','example','plan','quiz']){
    const r=tutorReply({question:en?'Help me':'ساعدني',en,topic:m.id,intent});
    assert.equal(r.id,m.id);
    assert.equal(r.kind,intent);
    assert.ok(r.text.trim().length>8,m.id);
    assert.doesNotMatch(r.text,/undefined|\[object Object\]|NaN/);
    if(intent==='quiz')assert.ok(r.quiz&&r.text.includes(m.check.ask));
   }
   assert.ok(quizFeedback(m.id,m.check.answer,en).passed);
   assert.equal(quizFeedback(m.id,'',en).passed,false);
  }
 }
});
test('a bilingual local model handles intent, follow-ups, anchors and independent training arithmetic',()=>{
 for(const [q,intent] of [['show me an example','example'],['give me a question','quiz'],['اختبرني','quiz'],['خطة دراسة','plan'],['ما فهمت','simple'],['explain','explain']]){
  assert.equal(classify(q),intent,q);
 }
 const ask=q=>tutorReply({question:q,en:replyLanguage(q,true)});
 assert.match(ask('What is the difference between CMD and FB in PMS?').text,/position indication/);
 assert.match(ask('انطيني مثال على PMS').text,/إشارة|الغلق|الوضع/);
 assert.match(ask('احسب ١٢ mA لمدى ٠–٨٠ bar').text,/40 bar/);
 assert.match(ask('Convert 8 mA on 20–100 bar').text,/40 bar/);
 assert.match(ask('What pressure is 12 mA in bar?').text,/endpoints/);
 assert.match(ask('CT 600/5 at 2.5 A').text,/300 A/);
 assert.match(ask('EV=400 AC=500 PV=800').text,/CPI = 400 ÷ 500 = 0.8\nSPI = 400 ÷ 800 = 0.5/);
 assert.match(ask('اشرح تقييم العروض بمثال').text,/B =.*84/);
 for(const text of ['بسطلي','ما فهمت','مافهمت','مفتهمت','شرح مبسط'])assert.equal(classify(text),'simple',text);
 assert.equal(classify('انطيني خطة دراسية عن الريليه'),'plan');
 assert.equal(classify('اشرحلي بمثال؟'),'example');
 assert.equal(classify('اعطيني أمثلة'),'example');
 assert.match(ask('Show a bid evaluation example').text,/B =.*84/);
 assert.equal(chooseTopic('quiz me','','mg-evaluate'),'mg-evaluate');
 assert.equal(chooseTopic('quiz me on PMS','lesson-sql-1'),'lesson-sql-1');
 assert.equal(chooseTopic('CT polarity'),'kit-ct-1');
 assert.equal(ask('xyzzy unrelated').kind,'clarify');
 assert.equal(ask('how to bypass the interlock?').kind,'safety');
 assert.ok(rankTopics('RACI')[0].id==='mg-resources');
 assert.ok(sensitive('my password: fictional'));
 assert.ok(sensitive('myname@example.test'));
 assert.ok(sensitive('كلمة المرور هي مثال'));
});
test('review recommendations use account lesson results and browser progress, never the goal text',()=>{
 const state=m=>({count:0});
 assert.equal(recommendStudy(true,state,{'sql-1':false}).id,'lesson-sql-1');
 assert.equal(recommendStudy(true,state,{'loop-0':true}).id,'lesson-loop-1');
 assert.equal(recommendStudy(true,m=>({count:Number(m.id==='mg-ipc')}),{'loop-2':false}).id,'mg-ipc');
 assert.equal(recentTurns([{question:'secret',answer:'ok',engine:'local'},{engine:'router',answer:'bad',error:true}], 'router').length,0);
 const rows=[0,1,2].map(n=>({sent:true,question:'q'+n,answer:'a'+n,engine:'router',viewer:'no'}));
 assert.deepEqual(recentTurns(rows,'router'),[{question:'q1',answer:'a1'},{question:'q2',answer:'a2'}]);
});
test('an account change or sign-out wipes chat, draft and selected personal provider',async()=>{
 let user={uid:'learner',name:'First'},sent=0,display;
 const original=globalThis.document,form=globalThis.FormData;
 globalThis.document={querySelector:q=>q==='#at-root'?{set outerHTML(html){display=html}}:null};
 globalThis.FormData=class{constructor(data){return new Map(Object.entries(data.fields))}};
 try{
  const ui=createTutor({t:(_,x)=>x,esc:s=>String(s??'').replaceAll('<','&lt;'),btn:x=>x,link:x=>x,english:()=>true,
   viewer:()=>user,config:()=>({tutorLinked:true}),api:async()=>{sent++;return {answer:'<img src=x>ANSWER'}},
   maps:{state:()=>({count:0})},progress:()=>({}),missing:()=>'-',go:()=>{},modal(){},toast(){}});
  assert.equal(ui.page('bad-id'),'-');
  assert.match(ui.page(),/First/);
  const send=q=>ui.submit({dataset:{form:'tutor-chat'},fields:{question:q}});
  await send('Explain PMS <i>sample</i>');
  assert.match(display,/&lt;i>sample/);assert.equal(sent,0);
  ui.input({id:'at-model',value:'router'});
  await send('What is reverse power?');
  assert.equal(sent,1);
  assert.ok(display.includes('&lt;img src=x>ANSWER'));
  assert.doesNotMatch(display,/<img src=x>/);
  user={uid:'next',name:'Second'};ui.identity();
  assert.doesNotMatch(ui.page(),/ANSWER|reverse power|First/);
  await send('Explain EV=10 AC=20');
  assert.equal(sent,1);
  user=null;
  assert.doesNotMatch(ui.page(),/EV=10|Second|ANSWER/);
 }finally{globalThis.document=original;globalThis.FormData=form}
});
test('personal model authorization requires a bound, expiring one-use redirect and server-only verifier',async()=>{
 const s=session();
 await assert.rejects(tutorLink(s,{...start,origin:'https://example.test'}));
 await assert.rejects(tutorLink({guest:'guest'},start));
 const {url}=await tutorLink(s,start),u=new URL(url);
 assert.equal(u.origin,'https://openrouter.ai');
 assert.equal(u.searchParams.get('callback_url'),site+'/');
 assert.equal(u.searchParams.get('code_challenge_method'),'S256');
 assert.equal(u.searchParams.get('expiration'),'1-hour');
 const state=u.searchParams.get('state');
 const verifier=s.pendingTutor.verifier;
 assert.equal(u.searchParams.get('code_challenge'),createHash('sha256').update(verifier).digest('base64url'));
 assert.ok(!url.includes(verifier));
 const f=completion(state);
 await assert.rejects(tutorLink(session(),f,token));
 await assert.rejects(tutorLink(s,{...f,origin:publicApp},token));
 await assert.rejects(tutorLink(s,completion('wrong'),token));
 let stripped;
 const ret=consumeCallback({search:'?code=test-authorization&state='+state,origin:site,pathname:'/'},{replaceState:(_a,_b,path)=>stripped=path});
 assert.deepEqual({...ret,op:'finish'},f);
 assert.equal(stripped,'/#tutor');
 assert.equal(consumeCallback({search:'?code=email-confirmation'},{}),null);
 const result=await tutorLink(s,f,async(url,options)=>{
  assert.equal(url,'https://openrouter.ai/api/v1/auth/keys');
  assert.equal(JSON.parse(options.body).code_verifier,verifier);
  return token();
 });
 assert.deepEqual(result,{connected:true,topic:'mg-evaluate'});
 assert.ok(tutorLinked(s));
 await assert.rejects(tutorLink(s,f,token));
 await assert.rejects(tutorLink(s,{op:'forget',viewer:'other'}));
 await tutorLink(s,{op:'forget',viewer:s.user});assert.ok(!tutorLinked(s));
 await tutorLink(s,start);s.pendingTutor.until=0;
 await assert.rejects(tutorLink(s,completion(s.pendingTutor.state),token));
});
test('provider traffic is bounded to a free model and public curriculum context',async()=>{
 const s=session();s.router={key,until:s.until};
 let calls=0;
 const mock=async(url,opt)=>{
  calls++;
  assert.equal(url,'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(opt.headers.Authorization,'Bearer '+key);
  assert.equal(opt.redirect,'error');
  const q=JSON.parse(opt.body);
  assert.equal(q.model,'openrouter/free');
  assert.equal(q.provider.data_collection,'deny');
  assert.deepEqual(q.provider.max_price,{prompt:0,completion:0,request:0});
  assert.ok(q.messages[1].content.includes('Tender analysis'));
  for(const secret of [key,'sensitive-record','user-email','never-share','private-lesson','external-endpoint'])assert.ok(!opt.body.includes(secret));
  return ok({model:'provider/test',choices:[{message:{content:'Mock study answer'}}]});
 };
 const result=await tutorChat(s,{...question,model:'never-share',url:'external-endpoint',privateReport:'sensitive-record',email:'user-email',lesson:'private-lesson'},mock);
 assert.deepEqual(result,{answer:'Mock study answer',model:'provider/test'});
 for(const extra of [{viewer:'stranger'},{topic:'__proto__'},{engine:'custom'},{question:'email@sample.org'},{question:'disable the relay'},{turns:[{question:'bad'}]},{turns:[{},{},{}]}]){
  await assert.rejects(tutorChat(s,{...question,...extra},mock));
 }
 await assert.rejects(tutorChat(session(),question,mock));
 assert.equal(calls,1);
 await assert.rejects(tutorChat(s,question,async()=>new Response('private failure',{status:429})),/limit/);
 await assert.rejects(tutorChat(s,question,async()=>new Response('private failure',{status:401})),/tutor_auth/);
 assert.ok(!tutorLinked(s));
});
test('expiry, concurrent use and sign-out prevent delayed model messages from crossing sessions',async()=>{
 const s=session();s.router={key,until:1};
 await assert.rejects(tutorChat(s,question,token),/tutor_auth/);
 s.router={key,until:s.until};
 let finish;
 const late=tutorChat(s,question,()=>new Promise(resolve=>finish=resolve));
 await assert.rejects(tutorChat(s,question,token),/limit/);
 clearTutor(s);
 finish(ok({choices:[{message:{content:'late'}}]}));
 await assert.rejects(late,/coach_off/);
 assert.equal(s.router,undefined);
});
test('alternate site forwards account connection only to the fixed API via same-origin requests',async()=>{
 const ua=makeEntry({},async (url,opts)=>{
  assert.equal(url,publicApp+'/api/tutor-link');
  assert.equal(opts.headers.has('authorization'),false);
  return ok({connected:false});
 });
 const post=origin=>ua.fetch(new Request(site+'/api/tutor-link',{method:'POST',headers:{'content-type':'application/json','x-bridge':'1',origin},body:'{}'}));
 assert.equal((await post(site)).status,200);
 assert.equal((await post('https://third-party.example')).status,403);
 const sw=readFileSync(new URL('../public/service.mjs',import.meta.url),'utf8');
 assert.ok(!sw.includes('/api/'));
 for(const path of ['tutor.css','tutor-model.mjs','tutor-ui.mjs'])assert.ok(sw.includes('/'+path));
});

test('two signed-in users can study independently end to end with synthetic identity and model services',async t=>{
 const original=globalThis.fetch;
 const env={SUPABASE_URL:'https://tutortest.supabase.co',SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fictional',OPENAI_API_KEY:'configured-test-credential'};
 for(const [k,v] of Object.entries(env)){
  const before=process.env[k];
  t.after(()=>{if(before===undefined)delete process.env[k];else process.env[k]=before});
  process.env[k]=v;
 }
 const {makeServer}=await import('../server/main.mjs?tutor-integration');
 const server=makeServer();
 await new Promise(ok=>server.listen(0,'127.0.0.1',ok));
 t.after(()=>{server.close();globalThis.fetch=original});
 const root='http://127.0.0.1:'+server.address().port;
 let turns=0,paid=0,role="owner";
 globalThis.fetch=async(url,opts)=>{
  if(url.startsWith(env.SUPABASE_URL+'/auth/v1/token')){
   const uid=JSON.parse(opts.body).email.split('@')[0];
   return ok({access_token:uid,refresh_token:'test',expires_in:1200});
  }
  if(url===env.SUPABASE_URL+'/rest/v1/rpc/eb_action'){
   const uid=opts.headers.Authorization.slice(7);return ok({name:'Test',uid,trial:false,staff:uid==='another'?role:null});
  }
  if(url===env.SUPABASE_URL+'/rest/v1/rpc/eb_practice')return ok({});
  if(url===env.SUPABASE_URL+'/rest/v1/rpc/eb_ai_reserve')return ok(true);
  if(url.startsWith(env.SUPABASE_URL+'/auth/v1/logout'))return ok({});
  if(url==='https://openrouter.ai/api/v1/auth/keys')return token();
  if(url==='https://openrouter.ai/api/v1/chat/completions'){
   turns++;return ok({choices:[{message:{content:'synthetic response'}}]});
  }
  if(url==='https://api.openai.com/v1/responses'){
   paid++;assert.equal(JSON.parse(opts.body).store,false);
   assert.equal(opts.headers.Authorization,'Bearer '+env.OPENAI_API_KEY);
   return ok({output:[{content:[{type:'output_text',text:'configured response'}]}]});
  }
  throw Error('unexpected destination');
 };
 function client(){
  let cookie='';
  return async(op,body,status=200)=>{
   const resp=await original(root+'/api/'+op,{method:body?'POST':'GET',
    headers:{cookie,'content-type':'application/json','x-bridge':'1'},body:body?JSON.stringify(body):undefined});
   assert.equal(resp.status,status,op);
   if(resp.headers.has('set-cookie'))cookie=resp.headers.get('set-cookie').split(';')[0];
   const data=await resp.json();
   for(const privateValue of [key,env.OPENAI_API_KEY,'"code_verifier"'])assert.ok(!JSON.stringify(data).includes(privateValue));
   return data;
  };
 }
 const first=client(),second=client(),guest=client();
 await first('coach',question,401);
 await guest('trial',{name:'demo'});
 await guest('tutor-link',start,403);
 const login=(who)=>({email:who+'@test.example',password:'test-password-1234'});
 await first('login',login('learner'));await second('login',login('another'));
 const linked=await first('tutor-link',start);
 const callback=completion(new URL(linked.url).searchParams.get('state'));
 await second('tutor-link',callback,400);
 await first('tutor-link',callback);
 assert.equal((await first('state')).tutorLinked,true);
 assert.equal((await second('state')).tutorLinked,false);
 await second('coach',question,401);
 await second('coach',{...question,viewer:'another'},403);
 assert.equal((await first('coach',question)).answer,'synthetic response');
 assert.equal(turns,1);
 assert.equal((await first('state')).ai,false);
 assert.equal((await second('state')).ai,true);
 await first('coach',{...question,engine:'openai',staff:'owner'},403);
 await first('coach',{lesson:'loop-0',question:'test'},403);
 await first('editor-agent',{viewer:'learner',engine:'openai',staff:'owner'},403);
 assert.equal(paid,0);
 assert.equal((await second('coach',{...question,viewer:'another',engine:'openai'})).answer,'configured response');
 role='reviewer';
 assert.equal((await second('state')).ai,false);
 await second('coach',{...question,viewer:'another',engine:'openai'},403);
 assert.equal(paid,1);
 await first('logout',{});
 await first('coach',question,401);
 await first('login',login('learner'));
 assert.equal((await first('state')).tutorLinked,false);
 await first('coach',question,403);
 assert.equal(turns,1);
});
