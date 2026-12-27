import test from 'node:test';
import assert from 'node:assert/strict';
import {knowledgeSearch,knowledgeMemory,KNOWLEDGE_ID} from '../public/knowledge-agent.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {ownerProposal} from '../server/tutor.mjs';
const row=(id,title,text)=>({id,title,text});
test('technical aliases and Arabic normalization rank matching topics, unrelated query returns none',()=>{
 const index=[row('a','Protection relay','Generator relay'),row('b','PMS','Power management'),row('c','Instruments','Calibration')];
 assert.equal(knowledgeSearch(index,'اشرح الريليه')[0].id,'a');
 assert.equal(knowledgeSearch(index,'إدارة الطاقة')[0].id,'b');
 assert.deepEqual(knowledgeSearch(index,'zebra nonsense'),[]);
 assert.deepEqual(knowledgeSearch(index,'ما هو'),[]);
 assert.deepEqual(knowledgeMemory({memory:['valid',null,'x'.repeat(601)]}),['valid']);
});
function ui(staff,rows=[]){
 return roadmaps({viewer:()=>({uid:'x',staff}),t:a=>a,english:()=>false,link:()=>'',btn:()=>'',esc:String,missing:()=>'-',api:async op=>op==='topic-feed'?rows:{history:[]}});
}
test('owner only knowledge page, index generated from entire curriculum and refresh excludes hidden maps',async()=>{
 assert.equal(await ui('reviewer').knowledge.page(),'-');
 const m=ui('owner');const original=m.knowledgeItems();
 assert.ok(original.length>300);
 assert.ok(original.every(x=>x.id&&x.text&&x.route&&x.sources.every(s=>s.url.startsWith('https:'))));
 const sample=original.find(x=>!x.id.startsWith('ready-'));
 m.install([{id:sample.id,lang:'ar',state:'hidden'}]);
 assert.ok(!m.knowledgeItems().some(x=>x.id===sample.id));
 assert.match(await m.knowledge.page(),/ka-query/);
 assert.equal(await m.editor(KNOWLEDGE_ID),'-');
 console.log('Knowledge curriculum units:',original.length,'topics:',new Set(original.map(x=>x.id)).size);
});
test('owner AI retrieval is bounded and contains no memory, unauthorized requests rejected',async()=>{
 const viewer={uid:'a',staff:'owner'},session={user:'a',router:{key:'fake',until:Date.now()+30000}};
 const req={scope:'knowledge',viewer:'a',engine:'router',lang:'en',command:'Explain CT',evidence:[{id:'power-ct',title:'CT',step:'Basics',text:'Published training excerpt.'}],memory:['private note']};
 const send=async(url,opt)=>{assert.doesNotMatch(opt.body,/private note/);assert.match(opt.body,/Published training excerpt/);return Response.json({choices:[{message:{content:'Refer to [power-ct].'}}]})};
 assert.equal((await ownerProposal(session,req,viewer,send,async()=>true)).answer,'Refer to [power-ct].');
 await assert.rejects(ownerProposal(session,req,{...viewer,staff:'reviewer'},send,async()=>true));
 await assert.rejects(ownerProposal(session,{...req,evidence:Array(6).fill(req.evidence[0])},viewer,send,async()=>true));
});
