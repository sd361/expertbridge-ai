import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {constructionIds,constructionSupplement} from '../public/construction-curriculum.mjs';
import {referencesFor,nodeLearning} from '../public/references.mjs';
import {tutorReply} from '../public/tutor-model.mjs';
import {roadmaps,graphNodes} from '../public/roadmaps.mjs';
test('33 new construction equipment roadmaps cover every construction branch with four independent stages and a case',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),guides=all.filter(x=>x.constructionGuide),by=new Map(all.map(x=>[x.id,x]));
  assert.equal(guides.length,33);
  assert.deepEqual(new Set(guides.map(x=>x.id)),new Set(constructionIds));
  const parents=all.filter(m=>m.id.startsWith('construction-')&&!m.parent);
  assert.equal(parents.length,12);
  for(const p of parents)assert.ok(guides.some(x=>x.parent===p.id),p.id);
  const ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,standalone:true,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>''});
  const page=ui.study('construction');assert.match(page,/construction-index/);
  for(const m of guides){
   assert.ok(by.get(m.parent).related.includes(m.id));
   assert.equal(m.steps.length,4);assert.equal(graphNodes(m,{count:0},en).length,5);
   assert.ok(m.steps.every(x=>x.detail.every(y=>y.length>=140)&&x.body&&x.hint));
   assert.ok(m.steps[1].title.includes('MIR'));assert.ok(m.steps[3].title.includes('WIR'));
   assert.ok(m.check.options.includes(m.check.why));
   assert.ok(referencesFor(m.id).length>=2);
   assert.ok(nodeLearning(m,1).notes[+en].includes('MIR')||m.steps[1].title.includes('MIR'));
   if(m.parent==='construction-electrical-pms'){
    assert.ok(!page.includes('#roadmap/'+m.id));
    assert.ok(ui.hub('pms-study').includes('#roadmap/'+m.id));
   }else assert.ok(page.includes('#roadmap/'+m.id));
   assert.ok(ui.detail(m.id).includes('construction-topic-intro'));assert.ok(ui.detail(m.id).includes('construction-checklist'));
   assert.ok(constructionSupplement(m.id,en).question.includes('WIR'));
  }
 }
});

test('local AI tutor retrieves specific construction receipt requirements on selected topic',()=>{
 const id=constructionIds.find(x=>x.endsWith('-glands'));
 const reply=tutorReply({question:'explain MIR receiving',topic:id,en:true,intent:'explain'});
 assert.equal(reply.id,id);assert.match(reply.text,/OD range/);
});
