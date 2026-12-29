import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {coreExplanation} from '../public/deep-lessons.mjs';
import {nodeLearning} from '../public/references.mjs';
test('all specialist nodes have unique expanded bilingual explanations and intact examples',()=>{
 for(const en of [false,true]){
  const a=curriculum(en),specialists=a.filter(m=>m.turbineStudy||m.pmsStudy||m.advanced);
  assert.equal(specialists.length,52);
  const nodes=specialists.flatMap(m=>m.steps);
  assert.equal(nodes.length,172);
  const explanations=nodes.map(s=>s.notes.split('\n\n')[1]);
  assert.equal(new Set(explanations).size,172);
  assert.ok(explanations.every(x=>x&&x.length>100));
  for(const m of specialists)for(const [i,s] of m.steps.entries()){
   assert.equal(nodeLearning(m,i).notes[+en],s.notes);
   assert.ok(s.hint&&s.body);
  }
 }
});
test('all 36 foundational engineering roadmaps expose extended topic explanations and practice',()=>{
 for(const en of [false,true]){
  const a=curriculum(en),core=a.filter(m=>m.group==='engineering'&&!m.advanced&&!m.pmsStudy&&!m.turbineStudy&&!m.constructionGuide&&!m.generatorStudy);
  assert.equal(core.length,36);
  const ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>({uid:'test',staff:'owner'}),link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
  const items=ui.knowledgeItems();
  for(const m of core){
   for(let i=0;i<m.steps.length;i++){
    const detail=coreExplanation(m.id.split('-').at(-1),i)[+en];
    assert.ok(detail.length>100&&items.find(x=>x.id===m.id&&x.index===i).text.includes(detail));
   }
   assert.ok(ui.detail(m.id).includes(coreExplanation(m.id.split('-').at(-1),0)[+en]));
  }
 }
});
