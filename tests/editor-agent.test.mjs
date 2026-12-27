import test from 'node:test';
import assert from 'node:assert/strict';
import {directEdit,reviewPatch} from '../public/editor-agent.mjs';
import {ownerProposal} from '../server/tutor.mjs';
test('direct Arabic commands propose content without mutating the draft',()=>{
 const fields={title:'old',notes:'شرح قصير'};
 assert.equal(directEdit('غيّر العنوان إلى مقدمة',fields).changes.title,'مقدمة');
 assert.equal(directEdit('أضف خطوة: مثال | فكرة | حل',fields).add.body,'حل');
 assert.equal(directEdit('استبدل قصير ب مفصل',fields).changes.notes,'شرح مفصل');
 assert.equal(directEdit('حدد السعر ٢٥٠٠٠',fields).changes.price,'25000');
 assert.equal(directEdit('أضف مصدر https://example.org دليل',fields).changes.sources,'https://example.org/ دليل');
 assert.equal(fields.title,'old');
 for(const change of [{staff:'owner'},{notes:'<script>'},{price:'99'},{title:'https://example.com'}])assert.throws(()=>reviewPatch(change,fields));
});
test('only owner can propose bounded AI edits, no token or identity in prompt',async()=>{
 const s={user:'abc',router:{key:'secret-credential',until:Date.now()+60000}};
 const a={viewer:'abc',engine:'router',command:'وسع الشرح',fields:{notes:'فكرة'}};
 let calls=0;const send=async(url,req)=>{calls++;assert.doesNotMatch(req.body,/secret-credential|abc/);return Response.json({choices:[{message:{content:'{"notes":"مثال تدريبي"}'}}]})};
 for(const staff of ['member','reviewer'])await assert.rejects(ownerProposal(s,a,{uid:'abc',staff},send,async()=>true));
 assert.equal(calls,0);
 const owner={uid:'abc',staff:'owner'};
 await assert.rejects(ownerProposal(s,a,owner,send,async()=>false));
 assert.equal(calls,0);
 assert.equal((await ownerProposal(s,a,owner,send,async()=>true)).changes.notes,'مثال تدريبي');
 assert.equal(calls,1);
});
