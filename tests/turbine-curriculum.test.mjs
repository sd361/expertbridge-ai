import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {turbineIds,turbineSupplement} from '../public/turbine-curriculum.mjs';
import {referencesFor,nodeLearning} from '../public/references.mjs';
import {chooseTopic,tutorReply} from '../public/tutor-model.mjs';
import {roadmaps,graphLabels} from '../public/roadmaps.mjs';
test('gas turbine roadmap provides 64 bilingual Q&A exercises and 16 checks with public references',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),items=all.filter(x=>x.turbineStudy);
  assert.equal(items.length,16);assert.equal(items.flatMap(m=>m.steps).length,64);
  assert.deepEqual(items.map(m=>m.id),turbineIds);
  for(const [i,m] of items.entries()){
   assert.ok(all.find(p=>p.id===m.parent).related.includes(m.id));
   if(i<items.length-1)assert.equal(m.next,items[i+1].id);
   assert.ok(turbineSupplement(m.id,en).question);
   assert.ok(referencesFor(m.id).length>=2);
   assert.deepEqual(graphLabels(m,en),m.steps.map(x=>x.title));
   for(const [n,s] of m.steps.entries()){
    assert.equal(s.detail.length,2);assert.ok(s.detail.every(x=>x.length>100));
    assert.equal(nodeLearning(m,n).notes[+en],s.notes);assert.ok(s.body&&s.hint);
   }
   assert.ok(tutorReply({question:'Explain this topic',en,topic:m.id,intent:'explain'}).text.includes(m.steps[0].title));
  }
  const ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>({uid:'test',staff:'owner'}),link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
  for(const m of items){assert.ok(ui.hub('turbine-study').includes(m.title));assert.ok(ui.detail(m.id).includes('roadmaps/turbine-study'));}
 }
});
test('specialist questions route to gas turbine knowledge',()=>{
 for(const [q,key] of [['SRV GCV P2','gas-fuel'],['3000 rpm torque','governor-physics'],['DLN fuel split','fuel-split']])assert.ok(chooseTopic(q).includes('study-')&&chooseTopic(q).includes('turbines'),q);
});
