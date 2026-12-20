import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {management} from '../public/management.mjs';
import {tracks,topics,matchTopics,findTopic} from '../public/project-course.mjs';
import {notes,noteAsk,searchNotes} from '../public/academy.mjs';
import {tools,calculate,validTask,csv,restore,backup,getTool} from '../public/controls.mjs';
import {context} from '../public/consultations.mjs';
const ui=(en=false,viewer=()=>null)=>management({
 t:(ar,eng)=>en?eng:ar,tr:pair=>pair[+en],viewer,missing:()=>'missing',render(){},
 esc:x=>String(x??'').replaceAll('<','&lt;').replaceAll('"','&quot;'),
 link:(url,label)=>`<a href="#${url}">${label}</a>`,btn:(id,label)=>`<button data-act="${id}">${label}</button>`,go(){},toast(){}
});
test('26 contract topics, bilingual templates, calculator links and private mentor prompts',()=>{
 assert.equal(tracks.length,8);
 assert.equal(new Set(topics.map(t=>t.id)).size,26);
 for(const en of [0,1]){
  const desk=ui(en);
  const home=desk.route();
  for(const x of topics){
   const html=desk.route(x.id),ask=context('bids',0,'management-'+x.id,en);
   assert.ok(home.includes('#management/'+x.id));
   assert.equal(x.columns[0].length,x.columns[1].length);
   assert.equal(x.steps[en].length,3);
   for(const str of [x.name[en],x.story[en],...x.columns[en],...x.steps[en],'#ask/bids/0/management-'+x.id])assert.ok(html.includes(str),str);
   assert.ok(desk.route('register',x.id).includes(`value="${x.id}" selected`));
   if(x.tool)assert.ok(getTool(x.tool)&&html.includes('#management/tools/'+x.tool));
   assert.equal(ask.category,'contracts');assert.equal(ask.kind,'topic');
   assert.equal(ask.back,'management/'+x.id);assert.ok(ask.text.includes(x.name[en]));
   assert.doesNotMatch(html,/undefined|NaN/);
  }
  for(const t of tools)assert.ok(desk.route('tools',t.id).includes('calc-result'));
  assert.equal(desk.route('register','constructor'),'missing');
  assert.equal(desk.route('tools','bad'),'missing');
  assert.equal(desk.route('unknown'),'missing');
  assert.equal(context('logic',0,'management-scope'),null);
  assert.equal(context('bids',1,'management-scope'),null);
  assert.equal(context('bids',0,'management-missing'),null);
 }
 assert.ok(matchTopics('EVm').includes(findTopic('earned')));
 assert.ok(matchTopics('الاستقطاع').includes(findTopic('ipc')));
 assert.ok(matchTopics('تغيير').includes(findTopic('change')));
});
test('synthetic math exercises reach a relevant engineering branch, management topic and mentor',()=>{
 assert.equal(notes.length,18);
 assert.equal(new Set(notes.map(x=>x.branch)).size,12);
 for(const en of [0,1]){
  const desk=ui(en);
  for(const n of notes){
   const html=desk.library(n.id),c=context(...noteAsk(n).split('/').slice(1),en);
   assert.ok(desk.library(n.route.dept.id).includes('#library/'+n.id));
   assert.ok(findTopic(n.related));
   assert.ok(html.includes(n.answer[en])&&html.includes('#stage/'+n.route.path)&&html.includes('#management/'+n.related));
   assert.ok(html.includes('#'+noteAsk(n))&&c.text.includes(n.question[en]));
   assert.equal(c.back,'library/'+n.id);
   assert.doesNotMatch(html,/undefined|NaN/);
  }
 }
 assert.equal(context('bids',0,'note-repeat'),null);
 assert.equal(context('logic',0,'note-unknown'),null);
 assert.ok(searchNotes('pms').length>=2);assert.ok(searchNotes('ضاغط').length>=1);
});
test('price baseline excludes ineligible bids and handles none, zero and tied bids',()=>{
 const score=n=>calculate('bids',n)?.map(v=>v.value);
 assert.deepEqual(score([70,50,80,100,90,200,65,50]),[90,70,['دون الحد الفني','Below threshold']]);
 assert.deepEqual(score([50,50,55,100,55,100,55,100]),[77.5,77.5,77.5]);
 assert.ok(score([95,30,60,60,70,70,80,80]).every(x=>Array.isArray(x)));
 assert.equal(calculate('bids',[70,100,80,0,70,20,40,20]),null);
 assert.equal(calculate('bids',[70,101,80,1,70,20,40,20]),null);
});
test('cumulative valuation, cost and schedule variances, Arabic digits and pending changes',()=>{
 const calc=(key,n)=>calculate(key,n)?.map(v=>v.value);
 assert.deepEqual(calc('earned',[200,100,80,100]),[.8,.8,-20,-20]);
 assert.deepEqual(calc('earned',[200,0,0,0]),[null,null,0,0]);
 assert.deepEqual(calc('payment',['١٠٠٠',0,'٧٫٥',25,200]),[75,900,700]);
 assert.deepEqual(calc('change',[100,20,30,75]),[-10,90,75]);
 assert.equal(calculate('change',[100,20,190,3]),null);
 assert.equal(calculate('payment',[200,0,101,0,0]),null);
 assert.equal(calculate('earned',[800,100,801,0]),null);
 for(const t of tools){
  const n=t.fields.map(x=>x.initial);
  assert.ok(calculate(t.id,n));
  for(const v of [-10,'','abc','1,000',Infinity])assert.equal(calculate(t.id,[v,...n.slice(1)]),null);
 }
});
test('register only imports expected data and escapes spreadsheet formulas',()=>{
 const record={task:'Inspect',owner:'QA',ref:'test',due:'2028-02-29',closed:false,topic:'quality'};
 assert.deepEqual(restore(backup([{...record,uid:42}])),[record]);
 for(const data of [{due:'2027-02-29'},{closed:'no'},{topic:'toString'},{task:' '},{owner:123},{ref:'a'.repeat(81)}])assert.equal(validTask({...record,...data}),null);
 for(const v of [backup(Array(501).fill(record)),backup([null]),'{}','[]','invalid'])assert.equal(restore(v),null);
 assert.equal(csv([['=2+2','abc"1','\t@cmd','-1','+2']]),'\ufeff"\'=2+2","abc""1","\' @cmd","\'-1","\'+2"\r\n');
});
test('private fields stay out of links, clear on account changes and never become active HTML',async()=>{
 let uid='a';
 const desk=ui(0,()=>({uid}));
 desk.check();
 desk.input({dataset:{template:'scope',col:'0'},value:'"><private>'});
 await desk.upload({files:[{size:10,text:async()=>backup([{task:'<img src=x>',owner:'ROLE',ref:'PRIVATE',due:'2027-02-01',closed:false,topic:'rfq'}])}]});
 const topic=desk.route('scope');
 assert.match(topic,/&lt;private>/);assert.doesNotMatch(topic,/href="[^"]*private/i);
 assert.match(desk.route('register'),/&lt;img src=x>/);
 desk.act('mg-toggle','0');desk.act('mg-filter','done');
 assert.match(desk.route('register'),/PRIVATE/);
 uid='b';desk.check();
 assert.doesNotMatch(desk.route('register'),/PRIVATE/);assert.doesNotMatch(desk.route('scope'),/private/);
 for(const file of ['management','project-course','controls','academy']){
  const src=readFileSync(new URL('../public/'+file+'.mjs',import.meta.url),'utf8');
  assert.doesNotMatch(src,/localStorage|sessionStorage|fetch\(|indexedDB|libfile_|file_000000|\/mnt\/data|workspace\/scratch|\.pdf\b|\.docx\b/i);
 }
});

test('the current shell serves only the standalone course and synthetic exercise modules',()=>{
 const worker=readFileSync(new URL('../public/service.mjs',import.meta.url),'utf8');
 assert.ok(worker.includes("'/project-course.mjs'")&&worker.includes("'/academy.mjs'"));
 assert.match(worker,/caches\.delete\(/);
 assert.ok(topics.every(x=>x.story.length===2&&x.columns[0].length>=5));
 assert.ok(notes.every(n=>n.source[1]==='Synthetic numerical exercise'&&n.answer[1].includes('<bdi')));
});
