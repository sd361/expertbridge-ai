import test from 'node:test';
import assert from 'node:assert/strict';
import {chatEvidence,createContextChat} from '../public/context-chat.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
const rows=[
 {id:'construction-electrical-relay',title:'Protection relay',step:'CT basics',index:0,text:'Current transformer and ratio',explanation:'CT explanation'},
 {id:'construction-electrical-relay',title:'Protection relay',step:'Differential',index:1,text:'Differential relay and restraint',explanation:'Differential explanation'},
 {id:'commissioning-electrical-pms',title:'PMS',step:'Feedback',index:0,text:'Power management command and feedback'}];
test('contextual chat searches relay knowledge, respects open topic and prioritizes selected node',()=>{
 assert.equal(chatEvidence(rows,'شنو عندك عن الريلي')[0].id,'construction-electrical-relay');
 assert.equal(chatEvidence(rows,'اشرح','construction-electrical-relay',1)[0].index,1);
 assert.ok(chatEvidence(rows,'relay','construction-electrical-relay').every(x=>x.id==='construction-electrical-relay'));
 assert.equal(chatEvidence(rows,'more','',-1,'commissioning-electrical-pms')[0].id,'commissioning-electrical-pms');
 assert.deepEqual(chatEvidence(rows,'zebra nonsense'),[]);
 assert.deepEqual(chatEvidence(rows,'password: example','construction-electrical-relay'),[]);
 assert.deepEqual(chatEvidence(rows,'disable protection','construction-electrical-relay'),[]);
});
test('roadmap route derives context and excludes hidden content',()=>{
 const maps=roadmaps({viewer:()=>({uid:'x',staff:'owner'}),t:a=>a,english:()=>false,link:()=>'',btn:()=>'',esc:String,missing:()=>'-',api:async()=>[]});
 assert.equal(maps.chatContext(['roadmap','construction-electrical-relay']).id,'construction-electrical-relay');
 assert.equal(maps.chatContext(['stage','commissioning','electrical','pms']).id,'commissioning-electrical-pms');
 assert.ok(chatEvidence(maps.knowledgeItems(),'الريلي').length);
 maps.install([{id:'construction-electrical-relay',state:'hidden',lang:'ar'}]);
 assert.deepEqual(chatEvidence(maps.knowledgeItems(),'relay','construction-electrical-relay'),[]);
});
test('local chat opens as in-app modal with current topic and no network request',()=>{
 let html='',calls=0;
 const chat=createContextChat({t:a=>a,esc:String,link:()=>'',btn:()=>'',api:()=>{calls++;throw Error('unexpected')},maps:{chatContext:()=>({id:rows[0].id,step:1}),knowledgeItems:()=>rows},viewer:()=>null,config:()=>({}),english:()=>false,parts:()=>[],modal:(_,body)=>{html=body},dialog:{querySelector:()=>null}});
 chat.open();
 assert.match(html,/context-chat/);assert.match(html,/Differential/);assert.doesNotMatch(html,/OpenRouter<\/option>/);assert.equal(calls,0);chat.close();
});
