import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {sourceLesson,sourceLessonText} from '../public/reference-lessons.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {tutorReply} from '../public/tutor-model.mjs';
const create=en=>roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>({uid:'test',staff:'owner'}),link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
test('reviewed scientific sources appear on all base learning nodes and readiness lessons in both languages',()=>{
 for(const en of [false,true]){
  const ui=create(en),items=ui.knowledgeItems();
  const maps=curriculum(en);
  let total=0;
  for(const m of maps){
   for(let i=0;i<m.steps.length;i++){
    total++;
    const cards=sourceLesson(m,i,en),item=items.find(x=>x.id===m.id&&x.index===i);
    assert.ok(cards.length,m.id+' '+i);
    for(const c of cards){
     assert.match(c.url,/^https:\/\//);
     assert.ok(['scope','excerpt','page'].includes(c.mode));
     assert.ok(c.body.length>=80,m.id+' '+i);
     assert.ok(item.text.includes(c.body),m.id+' '+i);
     assert.ok(item.sources.some(s=>s.url===c.url),m.id+' '+i);
    }
   }
   assert.ok(ui.detail(m.id).includes(sourceLesson(m,0,en)[0].body),m.id);
  }
  assert.equal(total,1080);
  const ready=items.filter(x=>x.id.startsWith('ready-'));
  assert.equal(ready.length,12);
  for(const item of ready){
   const c=sourceLesson({id:item.id},0,en)[0];
   assert.ok(c&&item.text.includes(c.body)&&ui.hub(item.id).includes(c.body),item.id);
  }
 }
});
test('DLN mode references follow the distinct flame regions for each node',()=>{
 const m=curriculum(true).find(x=>x.id.includes('study-dln-modes'));
 const cards=m.steps.map((_,i)=>sourceLesson(m,i,true)[0]);
 assert.equal(new Set(cards.map(c=>c.body)).size,4);
 assert.ok(cards.every(c=>c.url.includes('ger-3568g')));
 assert.match(cards[3].body,/both fuel circuits.*without a sustained flame/);
});
test('study tutor uses reviewed source content in explanations',()=>{
 const m=curriculum(true).find(x=>x.id==='operation-electrical-pms-study-power');
 assert.ok(tutorReply({question:'Explain active and reactive power',en:true,topic:m.id,intent:'explain',step:1}).text.includes(sourceLessonText(m,1,true)));
});
