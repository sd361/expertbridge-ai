import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {spec,analyze,tracks,recommend,sample,question} from '../public/fieldwise/model.mjs';
import {pack,unpack,normalize,blank,payload} from '../public/fieldwise/records.mjs';
import {fieldwise} from '../public/fieldwise/ui.mjs';
import {makeCase,parseCaseTag} from '../public/practice.mjs';
test('all six tools lead to a bilingual exercise and a data-free mentor prompt',()=>{
 assert.equal(tracks.length,6);
 for(const {id} of tracks){
  for (const en of [true,false]){
   const meta=spec(id,en),r=analyze(id,sample(id),en);
   assert.ok(recommend(meta.example).includes(id),meta.example);
   assert.equal(makeCase(id,r.v,en).id,id);
   assert.equal(r.lab,'lab/'+id+'/'+r.v);
   assert.deepEqual(parseCaseTag(question(id,r.v,en)),{id,v:r.v});
   assert.equal(r.question,meta.question);
   const secret=analyze('commission',['PRIVATE-JB','AI-3004','PRIVATE-JB','AI-3004']);
   assert.doesNotMatch(JSON.stringify(secret),/PRIVATE|3004/);
  }
 }
 assert.equal(recommend('القاطع ما يغلق من PMS')[0],'logic');
 assert.equal(recommend('VCB not closing')[0],'logic');
 assert.equal(recommend('ترانسمتر ٤–٢٠mA')[0],'loop');
 assert.deepEqual(recommend('???'),[]);
 assert.equal(question('constructor',0),'');
});
test('readings and limitations',()=>{
 const get=(id,data)=>analyze(id,data,true).metrics.map(a=>a[1]);
 assert.deepEqual(get('logic',['١',1,'1',0]),[1,1,0]);
 assert.equal(analyze('logic',[1,0,0,0]).v,0);
 assert.equal(analyze('logic',[1,1,1,0]).v,1);
 assert.deepEqual(get('protection',[400,5,3,260]),['80','240 A','20 A']);
 assert.deepEqual(get('loop',[20,100,12,55]),['50 %','60 bar','5 bar']);
 assert.deepEqual(get('pump',[2,8,'١٫٥',6]),['6 bar','4.5 bar','-1.5 bar']);
 assert.deepEqual(get('power',[20,1,40,3]),['20 MWh','140 MWh','35 MW']);
 assert.deepEqual(get('commission',['JB-1','AI-01','jb-1','AI-1']),['=','≠']);
 for(const [id,data] of [['protection',[1,0,1,1]],['loop',[20,10,10,2]],['loop',[0,10,21,1]],['power',[1,2,1,23]],['commission',['<>','AI-1','1','2']],['pump',['','',0,1]],['logic',[1,1,9,1]]])assert.ok(analyze(id,data).error);
 assert.equal(analyze('fake',[]),null);
});
test('legacy inspection roundtrip strips unknown fields and imported account IDs',()=>{
 const old={id:'R-AB',tag:'VCB-A',project:'Training',equipment:'VCB',location:'A',date:'2026-01-01',engineer:'demo',notes:'',values:['2','1','',''],statuses:['Recorded','Needs review','Not tested','Not tested'],status:'Completed',owner:'do-not-import'};
 const [obj]=unpack(JSON.stringify([old]));
 assert.equal(obj.track,'protection');assert.equal(obj.status,'Draft');
 assert.equal(obj.values[1],'1');assert.equal(obj.owner,undefined);assert.equal(obj.id,undefined);
 assert.deepEqual(unpack(pack([obj])),[obj]);
 assert.equal(normalize({...obj,date:'2026-02-30'}),null);
 assert.deepEqual(unpack('[null]'),[]);assert.deepEqual(unpack('{bad'),[]);
 const id=randomUUID(),report={...blank('logic'),tag:'SIM',readings:sample('logic')};
 const saved=payload({op:'save',id,body:report,revision:0,owner:'another'});
 assert.deepEqual(saved,{id,body:report,revision:0});
 assert.equal(payload({op:'save',id,revision:-1,body:report}),null);
 assert.equal(payload({op:'delete',id,revision:0}),null);
 assert.equal(payload({op:'delete',id:'not-a-uuid',revision:1}),null);
 assert.equal(payload({op:'admin'}),null);
});
test('Fieldwise browser views work in both languages without authentication and clear on a change of user',async()=>{
 let user=null;
 const noop=()=>'',btn=(act,txt)=>txt,link=(target,text)=>target+' '+text;
 for(const lang of [0,1]){
  const ctx=fieldwise({t:(a,b)=>lang?b:a,tr:p=>p[lang],esc:String,btn,link,head:noop,note:noop,viewer:()=>user,english:()=>!!lang,toast:noop,render:noop,go:noop});
  ctx.checkUser();
  for(const {id} of tracks){
    await ctx.act('demo',id);
    assert.ok(ctx.review(id).includes(spec(id,!!lang).model));
  }
  assert.match(await ctx.reports(),/data-fw-import/);
  assert.match(ctx.editor(),/fw-doc/);
  ctx.listen({form:{dataset:{form:'fw-doc'}},name:'tag',value:'PRIVATE-A'});
  assert.match(ctx.editor(),/PRIVATE-A/);
  user={uid:randomUUID(),trial:true};ctx.checkUser();
  assert.doesNotMatch(ctx.editor(),/PRIVATE-A/);
 }
});
test('offline manifest contains the whole public shell, no account endpoints',()=>{
 const sw=readFileSync(new URL('../public/service.mjs',import.meta.url),'utf8');
 const names=[...sw.matchAll(/'\/(.*?)'/g)].map(m=>m[1]);
 assert.ok(names.includes('fieldwise/ui.mjs')&&names.includes('app.mjs'));
 for(const path of names)assert.ok(!path.startsWith('api')&&!path.includes('..')&&readFileSync(new URL('../public/'+(path||'index.html'),import.meta.url)).length>1);
});

import {context,consultations} from '../public/consultations.mjs';
import {courses} from '../public/lessons.mjs';
import {areas} from '../public/practice.mjs';
test('mentor matching across every lesson, exercise, report and field section',async()=>{
 for(const en of [false,true]){
  for(const course of courses)for(const [v,u] of course.units.entries()){
   const c=context(course.id,v,'lesson',en);
   assert.equal(c.category,course.category);assert.equal(c.title,u.name[+en]);
   assert.equal(c.back,'lesson/'+course.id+'-'+v);
  }
  for(const a of areas)for(let i=0;i<4;i++)assert.equal(context(a.id,i,'lab',en).category,a.category);
  for(const a of tracks)for(const mode of ['field','report'])assert.equal(context(a.id,0,mode,en).category,a.category);
 }
 assert.equal(context('sql',3,'lesson'),null);assert.equal(context('sql',0,'report'),null);
 const mentors=[{user_id:randomUUID(),category:'logic',display_name:'ControlsTutor'},{user_id:randomUUID(),category:'power',display_name:'GeneratorTutor'}];
 const noop=()=>'',options={t:(a,b)=>b,tr:p=>p[1],api:async()=>mentors,viewer:()=>({uid:'demo'}),english:()=>true,btn:noop,link:noop,esc:String,note:String,head:noop};
 const desk=consultations(options);
 const x=await desk.ask('logic','0','field');
 assert.match(x,/ControlsTutor/);assert.doesNotMatch(x,/GeneratorTutor/);
 const empty=await desk.ask('loop','0','lesson');
 assert.match(empty,/No approved mentor/);
 assert.doesNotMatch(empty,/ControlsTutor|GeneratorTutor|name="mentor"/);
});

function makeDesk(overrides){
 const noop=()=>'';
 return consultations({t:(a,b)=>b,tr:p=>p[1],api:async()=>[],viewer:()=>null,
  english:()=>true,btn:noop,link:noop,esc:String,note:String,head:noop,...overrides});
}
test('editing a lesson question opens the right invitation without sharing the draft',async t=>{
 const opened=[],requests=[];
 let viewer=null;
 const desk=makeDesk({slotForm:key=>opened.push(key),viewer:()=>viewer,api:async op=>{requests.push(op);return []}});
 const form={dataset:{form:'ask',area:'loop',variant:'0',kind:'lesson',nonce:randomUUID()},
  elements:{question:{value:'  My private question  '}}};
 globalThis.document={querySelector:selector=>selector==='form[data-form="ask"]'?form:null};
 globalThis.location={hash:'#ask/loop/0/lesson'};
 t.after(()=>{delete globalThis.document;delete globalThis.location});
 desk.capture({form,name:'question'});
 assert.match(await desk.ask('loop',0,'lesson'),/My private question/);
 assert.doesNotMatch(await desk.ask('loop',0,'field'),/My private question/);
 await desk.action('ask-invite');
 assert.deepEqual(opened,['loop-0']);
 viewer={uid:randomUUID(),trial:true};desk.identity();
 desk.remember('slot','loop/0');
 assert.match(desk.room({host:true,slot:'slot'}),/My private question/);
 assert.doesNotMatch(desk.room({host:false,slot:'slot'}),/My private question/);
 assert.deepEqual(requests,['experts','experts']);
 viewer=null;desk.identity();
 assert.doesNotMatch(desk.room({host:true,slot:'slot'}),/My private question/);
 assert.doesNotMatch(await desk.ask('loop',0,'lesson'),/My private question/);
});

test('only an explicit submission sends a breaker question to the selected mentor',async t=>{
 const mentor=randomUUID(),uid=randomUUID(),thread=randomUUID(),sent=[],routes=[];
 const desk=makeDesk({viewer:()=>({uid}),go:route=>routes.push(route),
  api:async(op,data)=>{if(op==='experts')return [];sent.push({op,data});return {id:thread}}});
 const form={dataset:{form:'ask',area:'protection',variant:'0',kind:'test',nonce:randomUUID()},
  elements:{question:{value:'Explain this insulation test'}},isConnected:true};
 const NativeFormData=globalThis.FormData;
 globalThis.FormData=class {constructor(f){assert.equal(f,form)}get(name){assert.equal(name,'mentor');return mentor}};
 t.after(()=>{globalThis.FormData=NativeFormData});
 desk.capture({form,name:'question'});
 assert.match(await desk.ask('protection',0,'test'),/Explain this insulation test/);
 assert.doesNotMatch(await desk.ask('protection',0,'report'),/Explain this insulation test/);
 assert.deepEqual(sent,[]);
 await desk.submit(form);
 assert.deepEqual(sent,[{op:'discuss',data:{op:'start',viewer:uid,mentor,kind:'report',
  area:'protection',variant:0,text:'Explain this insulation test',nonce:form.dataset.nonce}}]);
 assert.deepEqual(routes,['discussion/'+thread]);
 assert.doesNotMatch(await desk.ask('protection',0,'test'),/Explain this insulation test/);
});
