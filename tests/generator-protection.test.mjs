import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {generatorGroups,generatorIds} from '../public/generator-protection.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {chooseTopic} from '../public/tutor-model.mjs';
import {referencesFor} from '../public/references.mjs';
test('single generator pathway groups 20 new and five existing topics with original links, exercises and references',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),ids=generatorGroups.flatMap(g=>g.ids);
  assert.equal(generatorGroups.length,7);assert.equal(ids.length,25);assert.equal(new Set(ids).size,25);assert.equal(generatorIds.length,20);
  const ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
  const list=ui.hub('generator-protection');assert.notEqual(list,'DENIED');
  assert.ok(ui.study('operation').includes('roadmaps/generator-protection'));
  for(const id of ids){
   const m=all.find(x=>x.id===id);assert.ok(m,id);
   assert.ok(list.includes('#roadmap/'+id),id);assert.ok(ui.detail(id).includes('roadmaps/generator-protection'),id);
   if(!m.generatorStudy)continue;
   assert.equal(m.steps.length,3);assert.ok(m.steps.every(s=>s.detail.every(x=>x.length>140)&&s.body&&s.hint));
   assert.ok(referencesFor(id).length>=2);
  }
 }
 for(const [question,key] of [['87G generator differential','87g'],['ANSI 40 loss of field','40'],['50BF breaker failure','50bf'],['64G','64g'],['51V','50-51']])assert.equal(chooseTopic(question),'operation-electrical-relay-gen-'+key);
});
import {circuitContent,circuitDiagram,circuitText} from '../public/protection-circuits.mjs';
import {tutorReply} from '../public/tutor-model.mjs';
test('all 25 pathway topics contain bilingual measurement, decision, feedback and test details and interactive components',()=>{
 for(const en of [false,true]){
  const ids=generatorGroups.flatMap(g=>g.ids);
  const ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
  const knowledge=ui.knowledgeItems();
  for(const id of ids){
   const h=ui.detail(id),markup=circuitDiagram(id,en,String);
   assert.match(markup,/class="pc-diagram"/,id);
   assert.equal((markup.match(/<details class="pc-node/g)||[]).length,5,id);
   assert.ok(markup.includes(en?'not wiring':'ليس رسم توصيل'),id);
   assert.ok(h.includes('pc-diagram')&&h.includes('pc-explanation'),id);
   for(let i=0;i<3;i++){
    const rows=circuitContent(id,i,en);
    assert.equal(rows.length,i===0?4:2,id);
    assert.ok(rows.every(pair=>pair.every(x=>x&&x.length>8)),id);
    assert.ok(knowledge.find(x=>x.id===id&&x.index===i).text.includes(circuitText(id,i,en)),id);
   }
  }
  const id='operation-electrical-relay-gen-87g';
  assert.match(circuitDiagram(id,en,String),/CT-N/);
  assert.match(circuitDiagram(id,en,String),/pc-characteristic/);
  assert.ok(tutorReply({question:'Explain 87G',en,topic:id,intent:'explain',step:0}).text.includes(circuitText(id,0,en)));
  assert.match(circuitDiagram('operation-electrical-relay-gen-25',en,String),/VT-B/);
 }
});
