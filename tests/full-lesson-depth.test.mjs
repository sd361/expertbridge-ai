import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {lessonDepth} from '../public/lesson-depth.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {tutorReply} from '../public/tutor-model.mjs';
const ready=['roles','induction','permit','drawings','revision','units','materials','quality','planning','report','interface','handover'];
const create=en=>roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>({uid:'test',staff:'owner'}),link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
test('all 1116 learning nodes and 12 readiness lessons have distinct bilingual expanded material and knowledge indexing',()=>{
 for(const en of [false,true]){
  const ui=create(en),items=ui.knowledgeItems(),all=curriculum(en),allNotes=[];
  assert.equal(all.length,351);
  for(const m of all){
   for(let i=0;i<m.steps.length;i++){
    const depth=lessonDepth(m,i,en);
    assert.ok(depth.length>=50,m.id+' '+i);
    assert.doesNotMatch(depth,/\[object Object\]|\bundefined\b|\bNaN\b/);
    assert.ok(items.find(x=>x.id===m.id&&x.index===i).text.includes(depth),m.id+' '+i);
    allNotes.push(depth);
   }
   assert.equal(lessonDepth(m,m.steps.length,en),'');
   assert.ok(ui.detail(m.id).includes(lessonDepth(m,0,en).split('\n\n')[0]),m.id);
  }
  assert.equal(allNotes.length,1116);
  assert.equal(new Set(allNotes).size,1116);
  for(const key of ready){
   const id='ready-'+key,d=lessonDepth({id},0,en);
   assert.ok(d.length>100&&items.find(x=>x.id===id).text.includes(d),id);
   assert.ok(ui.hub(id).includes(d),id);
  }
 }
});
test('tutor includes new worked context without disclosing quiz answers',()=>{
 const id='operation-electrical-pms-study-power',m=curriculum(true).find(x=>x.id===id);
 assert.ok(tutorReply({question:'Explain active and reactive power',en:true,topic:id,intent:'explain',step:1}).text.includes(lessonDepth(m,1,true)));
 const q=tutorReply({question:'Quiz me',en:true,topic:id,intent:'quiz',step:1});
 assert.equal(q.quiz,true);assert.ok(!q.text.includes(lessonDepth(m,1,true)));
});
