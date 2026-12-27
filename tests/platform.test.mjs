import test from 'node:test';
import assert from 'node:assert/strict';
import {operatorRequest} from '../server/console.mjs';
import {operatorConsole} from '../public/console.mjs';
import {makeEntry} from '../delivery/entry.mjs';
const uid='00000000-0000-4000-8000-000000000011';
const input={viewer:uid};
test('new admin operations validate all inputs and remove authority claims',()=>{
 for(const op of ['content','ai','subscriptions','analytics','settings'])assert.equal(operatorRequest({...input,op,role:'owner'},uid).args.role,undefined);
 const save={...input,op:'save_content',kind:'guide',category:'operation',title_ar:'عربي',title_en:'English',body_ar:'اختبار',body_en:'Test',published:false};
 assert.equal(operatorRequest(save,uid).args.published,false);
 for(const a of [{...save,body_en:'x'.repeat(4001)},{...save,viewer:'other'},{...save,published:'true'},{...input,op:'save_ai',cloud_ai:true,personal_ai:true,daily_limit:0},{...input,op:'save_plan',code:'free',price_iqd:1,available:true}])assert.throws(()=>operatorRequest(a,uid));
});
test('all new panels render for owner and are blocked for reviewer or guest',async()=>{
 const configs={content:{rows:[{id:uid,kind:'guide',category:'operation',title_ar:'Test',title_en:'<script>',body_ar:'text',body_en:'<img>',published:false}]},ai:{config:{cloud_ai:true,personal_ai:true,daily_limit:30},today:1,engines:{}},subscriptions:{plans:[{code:'free',price_iqd:0,available:true}],assigned:{}},analytics:{daily_ai:[],lesson_records:0},settings:{config:{announcement_ar:'',announcement_en:'<img>'}}};
 let user={uid,staff:'owner'},calls=0;
 const ui=operatorConsole({t:(_,en)=>en,esc:v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),btn:(a,b)=>b,link:(a,b)=>b,viewer:()=>user,api:async(_,a)=>{calls++;return configs[a.op]},modal:()=>{},toast:()=>{},render:()=>{},cat:x=>x,missing:()=>'404'});
 for(const tab of Object.keys(configs)){const html=await ui.route(tab);assert.match(html,/platform-panel/);assert.doesNotMatch(html,/<script>|<img>/);}
 user={uid,staff:'reviewer'};for(const tab of Object.keys(configs))assert.equal(await ui.route(tab),'404');assert.equal(calls,5);
 user=null;assert.match(await ui.route('settings'),/op-locked/);
});
test('private relay serves public resource projection while retaining admin origin checks',async()=>{
 let n=0;
 const worker=makeEntry({},async url=>{n++;assert.ok(url.endsWith('/api/resources'));return Response.json({rows:[]})});
 assert.equal((await worker.fetch(new Request('https://test.example/api/resources'))).status,200);
 assert.equal((await worker.fetch(new Request('https://test.example/api/admin',{method:'POST',body:'{}',headers:{origin:'https://other.example','x-bridge':'1','content-type':'application/json'}}))).status,403);
 assert.equal(n,1);
});
