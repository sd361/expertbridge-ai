import test from 'node:test';
import assert from 'node:assert/strict';
import {siteIntent,layoutOf} from '../public/site-agent.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
test('site assistant maps Arabic commands to limited operations',()=>{
 assert.deepEqual(siteIntent('أنشئ قسم الصيانة الوقائية'),{op:'section',value:'الصيانة الوقائية'});
 assert.equal(siteIntent('راجع جميع الخرائط').op,'audit');
 assert.equal(siteIntent('حلّل نشاط المستخدمين').op,'analytics');
 assert.equal(siteIntent('غيّر التصميم إلى كحلي').value,'ocean');
 assert.equal(siteIntent('احذف المستخدمين').op,'open');
 assert.equal(siteIntent('انشر الآن').op,'help');
 assert.equal(layoutOf({layout:{theme:'script',sections:[{id:'javascript:alert()'}]}}).sections.length,0);
});
test('only owner can open assistant, published collections retain order and restore',async()=>{
 const ui=staff=>roadmaps({viewer:()=>({uid:'x',staff}),t:a=>a,english:()=>false,link:()=>'',btn:()=>'',esc:String,missing:()=>'-',api:async()=>({history:[]})});
 assert.equal(await ui('reviewer').manager.page(),'-');
 const m=ui('owner');assert.match(await m.manager.page(),/sa-input/);
 const id='collection-12345678-1234-1234-1234-123456789abc';
 m.install([{id:'site-layout-v1',lang:'ar',state:'published',doc:{layout:{theme:'ocean',heading:'My academy',sections:[{name:'Custom',id,ids:['mg-risk','mg-charter']}]}}}]);
 assert.match(m.study(),/My academy/);assert.match(m.study(id),/mg-risk.*mg-charter/s);
 m.install([]);assert.equal(m.study(id),'-');
});
import {ownerProposal} from '../server/tutor.mjs';
test('site interpretation sends command only and never changes platform state',async()=>{
 const user={uid:'a',staff:'owner'},session={user:'a',router:{key:'fake',until:Date.now()+30000}};
 const req={scope:'site',engine:'router',viewer:'a',command:'Make the theme green',fields:{title:'confidential'}};
 const send=async(url,options)=>{assert.doesNotMatch(options.body,/confidential/);return Response.json({choices:[{message:{content:'theme emerald'}}]})};
 const r=await ownerProposal(session,req,user,send,async()=>true);
 assert.equal(siteIntent(r.instruction).value,'emerald');
 await assert.rejects(ownerProposal(session,req,{...user,staff:'reviewer'},send,async()=>true));
});
