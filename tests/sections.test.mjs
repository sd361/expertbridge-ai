import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {phases,departments,branches,pathList,fromPath,stageAsk,searchSections} from '../public/phases.mjs';
import {directory} from '../public/directory.mjs';
import {context} from '../public/consultations.mjs';
import {blank,normalize,pack,unpack,payload} from '../public/fieldwise/records.mjs';
import {equipment,reportAsk,testsFor,matchingKit} from '../public/fieldwise/equipment.mjs';
import {fieldwise} from '../public/fieldwise/ui.mjs';
import {findArea} from '../public/practice.mjs';
const language=en=>({
 t:(ar,eng)=>en?eng:ar,tr:a=>a[+en],english:()=>en,esc:String,
 link:(to,text)=>`<a href="#${to}">${text}</a>`,
 btn:(id,text,icon,css,v)=>`<button data-act="${id}" data-id="${v||''}">${text}</button>`
});
const ask=(path,en=false)=>context(...path.split('/').slice(1),en);
test('stage, discipline and branch IDs produce 36 distinct bilingual views',()=>{
 assert.deepEqual(phases.map(p=>p.id),['construction','commissioning','operation']);
 assert.deepEqual(departments.map(d=>d.id),['electrical','instrumentation','mechanical']);
 assert.deepEqual(branches.electrical.map(b=>b.id),['relay','pms','lab','power']);
 assert.equal(new Set(pathList.map(x=>x.path)).size,36);
 assert.equal(new Set(pathList.map(x=>x.record)).size,36);
 for(const en of [true,false]){
  const gui=directory(language(en));
  assert.match(gui.landing(),/href="#stage\/construction\/electrical" class="phase-tile" aria-current="page"/);
  for(const entry of pathList){
   const {path,area,phase,branch,dept}=entry;
   assert.equal(fromPath(path).path,path);
   assert.ok(gui.landing(phase.id,dept.id).includes('#stage/'+path));
   const html=gui.detail(...path.split('/'));
   assert.doesNotMatch(html,/undefined|NaN/);
   assert.ok(html.includes(entry.question[+en])&&html.includes(entry.yes[+en])&&html.includes(entry.no[+en]));
   for(const next of phases)assert.ok(html.includes('#stage/'+next.id+'/'+dept.id+'/'+branch.id));
   const q=ask(stageAsk(entry),en);
   assert.equal(q.category,findArea(area).category);
   assert.equal(q.kind,'topic');
   assert.ok(q.text.includes(phase.name[+en])&&q.text.includes(branch.name[+en]));
   assert.equal(q.back,'stage/'+path);
   let feedback={innerHTML:''};
   const fake={closest:()=>({querySelectorAll:()=>[],querySelector:()=>feedback})};
   gui.answer(path+':'+entry.correctIndex,fake);
   assert.ok(feedback.innerHTML.includes(entry.why[+en])&&feedback.innerHTML.includes('correct'));
   gui.answer(path+':'+(1-entry.correctIndex),fake);
   assert.ok(!feedback.innerHTML.includes('class="explain correct"'));
  }
 }
});
test('Arabic and English phase search, invalid links and cross-category input',()=>{
 assert.deepEqual(searchSections('pMs').map(s=>s.branch.id),['pms','pms','pms']);
 assert.equal(searchSections('الإنشاء كهرباء ريلي')[0].path,'construction/electrical/relay');
 assert.ok(searchSections('commissioning transformer').some(s=>s.path==='commissioning/electrical/lab'));
 assert.equal(searchSections('commissioning compressor')[0].path,'commissioning/mechanical/compressors');
 assert.deepEqual(searchSections('   '),[]);
 assert.ok(searchSections('CT').length<12);
 for(const [q,id] of [['محولة تيار','ct'],['الكيبل','cable'],['VCB','breaker'],['المحرك','motor'],['power transformer','transformer']]){
  assert.equal(matchingKit(q).id,id);
  assert.equal(searchSections(q).filter(s=>s.branch.id==='lab').length,3);
 }
 for(const s of ['construction/__proto__/relay','bad/electrical/lab','operation/electrical/lab/extra','operation/mechanical/pms'])assert.equal(fromPath(s),null);
 assert.equal(context('logic',0,'stage-operation-electrical-pms'),null);
 assert.equal(context('pump',2,'stage-operation-electrical-relay'),null);
 assert.equal(context('logic',1,'asset-motor-operation'),null);
 assert.equal(context('logic',2,'stage-operation-electrical-pms-equipment-motor'),null);
});
test('every phase-specific form survives local export and server validation without exposing readings in mentor links',async()=>{
 for(const s of pathList){
  for(const k of s.branch.id==='lab'?equipment:[null]){
   const doc={...blank(s.area),section:s.path,tag:'LOCAL_TAG',notes:'PRIVATE_TEXT',...(k?{kit:k.id,values:['A1','A2','A3','A4']}:{})};
   assert.deepEqual(unpack(pack([doc])),[doc]);
   assert.deepEqual(payload({op:'save',body:doc,id:randomUUID(),revision:0}).body,doc);
   const question=ask(reportAsk(doc));
   assert.equal(question.kind,'report');assert.equal(question.back,'inspection');
   assert.doesNotMatch(JSON.stringify(question),/PRIVATE_TEXT|LOCAL_TAG|A1/);
   const routes=[];
   const ui=fieldwise({...language(false),head:()=>'',note:()=>'',viewer:()=>null,go:to=>routes.push(to)});
   await ui.act('template',s.path+(k?':'+k.id:''));
   assert.deepEqual(routes,['inspection']);
   const rendered=ui.editor();
   assert.ok(rendered.includes('#stage/'+s.path));
   if(!k){assert.doesNotMatch(rendered,/name="v0"/);continue}
   const preset=ask(stageAsk(s)+'-equipment-'+k.id);
   assert.equal(preset.back,'stage/'+s.path+'/'+k.id);
   assert.ok(preset.text.includes(k.name[0]));
   for(const [i,field] of testsFor(doc).entries()){
    const q=ask(reportAsk(doc,i));
    assert.ok(q.title.includes(field[0])&&q.text.includes(k.name[0]));
    assert.equal(q.back,'inspection');
    assert.doesNotMatch(q.text,/LOCAL_TAG|PRIVATE_TEXT|A1/);
    assert.ok(rendered.includes(field[0])&&rendered.includes(reportAsk(doc,i)));
   }
  }
 }
 const legacy={...blank('protection'),tag:'M'};
 assert.equal(testsFor(legacy)[0][2],'GΩ');
 assert.deepEqual(unpack(pack([legacy])),[legacy]);
 assert.equal(normalize({...legacy,section:'construction/electrical/lab',kit:'bad'}),null);
 assert.equal(normalize({...legacy,section:'operation/electrical/pms'}),null);
 assert.equal(normalize({...legacy,section:'operation/electrical/relay',kit:'motor'}),null);
});
test('the installable shell includes every relative module and the new stylesheet',()=>{
 const files=new Set(),worker=readFileSync(new URL('../public/service.mjs',import.meta.url),'utf8');
 function visit(url){
  if(files.has(url.href))return;
  files.add(url.href);
  assert.ok(worker.includes("'"+url.pathname.split('/public')[1]+"'"));
  const src=readFileSync(url,'utf8');
  for(const m of src.matchAll(/from ['"](\.[^'"]+\.mjs)['"]/g))visit(new URL(m[1],url));
 }
 visit(new URL('../public/app.mjs',import.meta.url));
 assert.match(worker,/project\.css/);
});
