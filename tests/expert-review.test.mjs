import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {reviewedTopicIds,expertSupplement} from '../public/expert-supplements.mjs';
const make=(en,staff='owner')=>roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>({uid:'test',staff}),link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'DENIED'});
test('every published baseline topic has a distinct bilingual review and optional challenge',()=>{
 for(const en of [false,true]){
  const ui=make(en),items=ui.knowledgeItems(),ids=[...new Set(items.map(x=>x.id))];
  assert.equal(items.length,1128);assert.equal(ids.length,363);
  assert.deepEqual(new Set(reviewedTopicIds),new Set(ids));
  assert.equal(new Set(ids.map(id=>expertSupplement(id,en).question)).size,363);
  for(const id of ids){
   const r=expertSupplement(id,en);
   assert.ok(r.note.length>20&&r.question.length>10&&r.answer.length>10,id);
   assert.ok(items.find(x=>x.id===id&&x.index===0).text.includes(r.question),id);
   const page=id.startsWith('ready-')?ui.hub(id):ui.detail(id);
   assert.ok(page.includes(r.note)&&page.includes(r.question)&&page.includes(r.answer),id);
  }
  assert.equal(curriculum(en).length,351);
  assert.equal((ui.reviewPage().match(/class="rm-review-row"/g)||[]).length,363);
 }
});
test('review dashboard is owner-only, hides archived topic and flags owner-edited content',()=>{
 assert.equal(make(false,'reviewer').reviewPage(),'DENIED');
 const ui=make(true);
 const m=curriculum(true)[0];
 ui.install([{id:m.id,lang:'en',state:'hidden'}]);
 assert.equal((ui.reviewPage().match(/class="rm-review-row"/g)||[]).length,362);
 assert.ok(!ui.knowledgeItems().some(x=>x.id===m.id));
});
