import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPilot} from '../public/pilot.mjs';
import {learningSync,reconcile} from '../public/learning-sync.mjs';
import {casePack,simulate,scenarioLab} from '../public/scenario-lab.mjs';
import {progressBook} from '../public/roadmaps.mjs';
import {createShelf} from '../public/studio.mjs';
import {tutorCatalog} from '../public/tutor-model.mjs';
import {makeEntry} from '../delivery/entry.mjs';
const topic='operation-electrical-relay-gen-87g';
const memory=()=>{let m=new Map;return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}};
const deps={viewer:()=>({uid:'learner'}),t:(a,b)=>b,esc:x=>String(x).replaceAll('<','&lt;'),link:(x,y)=>x+' '+y,btn:(x,y)=>x+' '+y,missing:()=>'-',toast:()=>{},render:()=>{}};
const item={topic,rev:0,steps:1,studied:5,note:'first',pin:true,edited:4};
const meta={[topic]:{rev:1,steps:'1/5',note:'4/1/1'}};
test('independent changes merge, deletes propagate, stale conflict choices are rejected',()=>{
 const l={...item,steps:2,studied:10},r={...item,note:'remote',edited:7,rev:2};
 assert.deepEqual(reconcile([l],[r],meta).push,[{...r,steps:2,studied:10}]);
 assert.equal(reconcile([],[{...item,rev:1}],meta).push[0].note,'');
 const changed={...l,note:'local',edited:8};
 assert.equal(reconcile([changed],[r],meta).conflicts.length,1);
 const pick={[topic]:{local:changed,rev:2,side:'device'}};
 assert.equal(reconcile([changed],[r],meta,pick).push[0].note,'local');
 assert.equal(reconcile([changed],[{...r,rev:3}],meta,pick).conflicts.length,1);
 assert.equal(reconcile([{...changed,note:'newer'}],[r],meta,pick).conflicts.length,1);
});
test('two device clients and server fixtures sync progress and notes only after opt-in, guard delayed results after account switch',async()=>{
 global.document={querySelector:()=>null};global.location={hash:'#workspace'};
 let who='learner',calls=0,server=[],swap=false;
 const viewer=()=>who?{uid:who}:null;
 function client(){
  const data=memory(),storage=()=>data;
  const maps=progressBook(viewer,storage,()=>55),shelf=createShelf(viewer,storage);
  const mirror=learningSync({...deps,viewer,storage,maps,shelf,api:async(path,{op,payload,viewer})=>{
   calls++;assert.equal(viewer,'learner');assert.equal(path,'study');
   if(swap)who='other';
   if(op==='read')return {rows:server};
   server=payload.rows.map(r=>({...r,rev:r.rev+1}));return {rows:server};
  }});
  return {maps,shelf,mirror,enable:()=>data.setItem('eb-sync-v1:learner','{"enabled":true}')};
 }
 const first=client(),second=client(),m={id:topic,steps:[{},{}]};
 first.maps.advance(m,0);first.shelf.change(topic,{note:'A',pinned:true});
 await first.mirror.run();assert.equal(calls,0);
 first.enable();second.enable();
 await first.mirror.run();await second.mirror.run();
 assert.equal(second.maps.state(m).count,1);
 assert.equal(second.shelf.get(topic).note,'A');
 second.shelf.change(topic,{note:'B'});first.maps.advance(m,1);
 await second.mirror.run();await first.mirror.run();
 assert.equal(first.shelf.get(topic).note,'B');assert.equal(server[0].steps,2);
 swap=true;await second.mirror.run();
 assert.equal(second.shelf.get(topic).note,'');assert.equal(second.maps.state(m).count,0);
 who='';assert.equal(second.mirror.enabled(),false);
 delete global.document;delete global.location;
});
test('scenario calculations preserve units and distinguish transient loss, steady margin and trip criteria',()=>{
 assert.deepEqual(simulate('pms',18),{steady:2,loss:6,perUnit:9,deficit:0});
 assert.equal(simulate('pms',25).deficit,5);
 assert.deepEqual(simulate('protection',-8),{op:0,rest:8});
 assert.deepEqual(simulate('protection',-5),{op:3,rest:6.5});
 assert.equal(simulate('turbine',510).spread,4);
 assert.equal(simulate('turbine',470).spread,42);
 assert.throws(()=>simulate('pms',Infinity));assert.throws(()=>simulate('turbine',0));
});
test('all 132 construction exercises and all nine diagnostics have distinct bilingual questions and valid topics',()=>{
 for(const en of [true,false]){
  const maps=tutorCatalog(en),t=(a,b)=>en?b:a;
  const cases=casePack(t),lab=scenarioLab({...deps,t,maps:{topics:()=>maps.all},standalone:true,storage:memory});
  assert.equal(new Set(maps.all.filter(m=>m.constructionGuide).flatMap(m=>m.steps.map(s=>s.body))).size,132);
  const qs=Object.values(cases).flatMap(c=>c.questions);
  assert.equal(new Set(qs.map(q=>q.question)).size,9);
  for(const q of qs){assert.ok(maps.byId.has(q.id));assert.ok(q.opts[q.correct]);assert.ok(q.why.length>55)}
  for(const [k,c] of Object.entries(cases)){
   const page=lab.page(k);assert.ok(page.includes(c.title));assert.ok(page.includes('ex-signal'));assert.ok(!page.includes('pilot'));
  }
  assert.equal(lab.page('constructor'),'-');
 }
});
test('wrong answers lead to a scoped tutorial, best score survives retry, identities stay separate',()=>{
 let who='A',ask;const data=memory(),maps={topics:()=>tutorCatalog(true).all};
 const lab=scenarioLab({...deps,viewer:()=>({uid:who}),maps,storage:()=>data,coach:(...args)=>{ask=args}});
 const panel={focus(){},getBoundingClientRect:()=>({top:5})};
 global.document={querySelector:q=>q==='#ex-signal'?{dataset:{kind:'pms'}}:panel};
 lab.page('pms');
 [0,2,0].forEach((a,i)=>lab.act('case-answer','pms-'+i+'-'+a));
 assert.match(panel.innerHTML,/2 \/ 3/);assert.match(panel.innerHTML,/Your review plan/);
 lab.act('case-coach','pms-0');assert.equal(ask[0],'operation-electrical-pms-reserve');
 lab.act('case-retry','pms');[1,2,0].forEach((a,i)=>lab.act('case-answer','pms-'+i+'-'+a));
 assert.match(panel.innerHTML,/First 2 · Best 3/);
 who='B';assert.doesNotMatch(lab.page('pms'),/Your result/);
 delete global.document;
});
test('pilot hides owner controls and escapes submitted text, visitors do not call database',async()=>{
 let owner=false,user=null,requests=0;
 const a=createPilot({...deps,viewer:()=>user,ownerAccess:()=>owner,api:async(op,arg)=>{
  requests++;assert.equal(op,'study');
  if(arg.op==='pilot-summary')return {rows:[{score:4,feedback:'<script>',device:'ios',interest:'basic',experience:'install',pathway:'pms'}]};
  return {entry:null,seats:20,plans:[]};
 }});
 assert.match(await a.page(),/Sign in/);assert.equal(requests,0);
 user={uid:'A'};assert.equal(a.adminLink(),'');assert.equal(await a.report(),'-');
 const page=await a.page();assert.match(page,/pilot-join/);assert.doesNotMatch(page,/name="contact" checked/);
 owner=true;assert.match(a.adminLink(),/pilot-dashboard/);assert.match(await a.report(),/&lt;script>/);
});
test('private app accepts only same-origin study requests and forwards to existing deployment',async()=>{
 let calls=0;
 const edge=makeEntry({},async (url,m)=>{calls++;assert.equal(url,'https://expertbridge-sd361.onrender.com/api/study');assert.equal(m.method,'POST');return Response.json({rows:[]})});
 const post=(origin,body)=>edge.fetch(new Request('https://example.test/api/study',{method:'POST',headers:{origin,'x-bridge':'1','content-type':'application/json'},body}));
 assert.equal((await post('https://other.test','{}')).status,403);
 assert.equal((await post('https://example.test','a'.repeat(60000))).status,413);
 assert.equal((await post('https://example.test',JSON.stringify({op:'read',payload:{},viewer:'A'}))).status,200);
 assert.equal(calls,1);
});
