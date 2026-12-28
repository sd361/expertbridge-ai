import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {pmsIds,pmsSupplement} from '../public/pms-curriculum.mjs';
import {referencesFor,nodeLearning} from '../public/references.mjs';
import {tutorReply,chooseTopic} from '../public/tutor-model.mjs';
import {roadmaps,graphLabels} from '../public/roadmaps.mjs';
test('PMS course has 13 bilingual topics, 39 original reading nodes, assessments, parent routes and direct references',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),items=all.filter(x=>x.pmsStudy);
  assert.equal(items.length,13);assert.equal(items.flatMap(m=>m.steps).length,39);
  assert.deepEqual(items.map(m=>m.id),pmsIds);
  for(const [i,m] of items.entries()){
   assert.ok(all.find(p=>p.id===m.parent).related.includes(m.id));
   if(i<items.length-1)assert.equal(m.next,items[i+1].id);
   assert.ok(pmsSupplement(m.id,en).question);
   assert.ok(referencesFor(m.id).length>=2);
   assert.deepEqual(graphLabels(m,en),m.steps.map(x=>x.title));
   for(const [n,s] of m.steps.entries()){
    assert.equal(s.detail.length,2);assert.ok(s.detail.every(x=>x.length>100));
    assert.equal(nodeLearning(m,n).notes[+en],s.notes);
   }
   assert.match(tutorReply({question:'Explain this topic',en,topic:m.id,intent:'explain'}).text,new RegExp(m.steps[0].title.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  }
 }
});
test('PMS specialist questions route to the new study material and the UI renders it',()=>{
 for(const [q,key] of [['Explain MW and MVAr','power'],['How does PSS damp oscillations?','fault-support'],['Underexcitation and UEL','underexcitation'],['Overexcitation OEL','excitation'],['generator capability curve','capability'],['load shedding','load-shed']])assert.ok(chooseTopic(q).endsWith('study-'+key),q);
 const ui=roadmaps({t:(a,b)=>a,english:()=>false,viewer:()=>({uid:'test',staff:'owner'}),link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
 for(const id of pmsIds){assert.ok(ui.detail(id).includes(pmsSupplement(id).question));assert.ok(ui.knowledgeItems().some(x=>x.id===id));}
});
