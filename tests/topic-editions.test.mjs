import test from 'node:test';
import assert from 'node:assert/strict';
import {roadmaps} from '../public/roadmaps.mjs';
import {curriculum} from '../public/mastery.mjs';
const create=(staff,en=false)=>roadmaps({t:(a,b)=>en?b:a,esc:v=>String(v??'').replaceAll('<','&lt;'),btn:(a,b)=>b,link:(a,b)=>a+b,english:()=>en,viewer:()=>({staff,uid:'qa'}),missing:()=>'-',api:async(op,a)=>op==='experts'||a?.op==='list'?[]:{history:[]}});
test('only owners see editor controls and can open the 255 topic forms in either language',async()=>{
 for(const en of [true,false]){
 const owner=create('owner',en),other=create('reviewer',en);
 const list=await owner.editor();assert.equal((list.match(/class="te-row"/g)||[]).length,255);
 assert.equal(await other.editor(),'-');
 for(const m of curriculum(en)){
 assert.match(await owner.editor(m.id),/topic-save/);
 assert.ok(owner.detail(m.id).includes('edit-topic/'));assert.ok(!other.detail(m.id).includes('edit-topic/'));
 }
 assert.match(await owner.editor('ready-roles'),/topic-save/);
 assert.match(await owner.editor('new'),/topic-save/);
 }
});
test('learner sees published override, ordering, safe URLs, archive and restore',()=>{
 const ui=create('member'),m=curriculum()[0],x={id:m.id,lang:'ar',state:'published',doc:{base:m.id,title:'Revised',goal:'Goal',check:m.check,price:'1000',replace:true,sources:'https://example.org/ Guide\njavascript:alert(1)',nodes:[{title:'New heading',notes:'<img>',body:'Task',links:'https://example.org/video'}]}};
 ui.install([x]);let h=ui.detail(m.id);assert.match(h,/New heading/);assert.match(h,/1000 IQD/);assert.match(h,/example.org\/video/);assert.doesNotMatch(h,/javascript:|<img>/);
 ui.install([{...x,state:'archived',doc:null}]);assert.equal(ui.detail(m.id),'-');ui.install([]);assert.ok(ui.detail(m.id).includes(m.title));
 ui.install([{...x,id:'custom-test'}]);assert.match(ui.study('construction'),/custom-test/);assert.match(ui.detail('custom-test'),/New heading/);
});
