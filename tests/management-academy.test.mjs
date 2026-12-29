import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum,correct} from '../public/mastery.mjs';
import {managementGroups,managementIds} from '../public/management-academy.mjs';
import {referencesFor} from '../public/references.mjs';
import {lessonDepth} from '../public/lesson-depth.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {academyTools,calculate} from '../public/controls.mjs';
import {tutorReply} from '../public/tutor-model.mjs';
const ui=en=>roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,standalone:true,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'MISSING'});
test('137 management courses across 12 ordered tracks and 108 distinct new EPC cases',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),maps=ui(en),mg=all.filter(x=>x.group==='management');
  assert.equal(managementGroups.length,12);assert.equal(managementIds.length,108);assert.equal(mg.length,137);
  assert.deepEqual(new Set(managementGroups.flatMap(g=>g.ids)),new Set(mg.map(m=>m.id)));
  const home=maps.hub('management-academy');assert.match(home,/137/);
  for(const g of managementGroups){assert.ok(home.includes('management-academy-'+g.id));const page=maps.hub('management-academy-'+g.id);for(const id of g.ids)assert.ok(page.includes('#roadmap/'+id),id);}
  for(const m of mg.filter(x=>x.managementStudy)){
   assert.equal(m.steps.length,3);assert.ok(m.steps.every(s=>s.notes.length>100));
   assert.ok(correct(m.check,m.check.answer));assert.ok(!correct(m.check,1-m.check.answer));
   assert.ok(referencesFor(m.id).length);
   const html=maps.detail(m.id);assert.ok(html.includes('download="'+m.id+'.csv"'));assert.ok(html.includes(lessonDepth(m,0,en).split('\n\n')[0]));
   assert.ok(tutorReply({question:'example',topic:m.id,en,intent:'example'}).text.includes(m.check.why));
  }
 }
});
test('eight practice-only calculators validate inputs and return transparent results',()=>{
 const expected=[[ -30000,20000],[16000,10000],[1150000,-150000],[11,0,3],[40],[20000]];
 for(const [i,t] of academyTools.slice(0,6).entries()){
  const inputs=t.fields.map(f=>f.initial);assert.deepEqual(calculate(t.id,inputs).map(x=>x.value),expected[i]);
  assert.equal(calculate(t.id,[-1,...inputs.slice(1)]),null);
 }
 assert.equal(calculate('progress-curve',[20,100,40,50,30,0]),null);
 assert.equal(calculate('risk-emv',[101,100]),null);
});
