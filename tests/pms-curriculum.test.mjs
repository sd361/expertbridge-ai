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
test('capability curve is a single bilingual topic with an original P-Q diagram and reciprocal engineering cross-links',()=>{
 const id='operation-electrical-pms-study-capability';
 const peers=['operation-electrical-pms-study-power','operation-electrical-power','operation-electrical-pms-study-excitation','operation-electrical-pms-study-underexcitation','operation-electrical-relay-generator-suite','operation-mechanical-turbines-study-governor-physics','commissioning-mechanical-turbines-study-generator-interface'];
 for(const en of [false,true]){
  const all=curriculum(en),m=all.find(x=>x.id===id);
  assert.equal(all.filter(x=>x.id===id).length,1);
  assert.equal(m.steps.length,3);assert.ok(m.steps.every(s=>s.notes.length>650));
  assert.ok(referencesFor(id).some(x=>x.provider==='NERC'));
  const ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
  const h=ui.detail(id);
  assert.ok(h.includes('curve-graphic')&&h.includes('A (+30)')&&h.includes('B (−30)'));
  for(const peer of peers){
   assert.ok(m.related.includes(peer),peer);
   assert.ok(all.find(x=>x.id===peer).related.includes(id),peer);
   assert.match(ui.detail(peer),/class="reader-crosslink"/,peer);
  }
 }
});
