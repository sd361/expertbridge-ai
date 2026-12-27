import test from 'node:test';
import assert from 'node:assert/strict';
import {operatorRequest} from '../server/console.mjs';
import {probeDatabase} from '../server/infrastructure.mjs';
import {operatorConsole} from '../public/console.mjs';
const uid='00000000-0000-4000-8000-000000000011',ref='abcdefghijklmnopqrst',key='sb_publishable_synthetic_test';
test('infrastructure parser strips untrusted claims and rejects secret keys, URL injection and unconfirmed restore',()=>{
 const base={viewer:uid};
 assert.deepEqual(operatorRequest({...base,op:'save_infra',db_ref:ref,hosting:'render',host:'staging.example.com',secret:'ignore'},uid).args,{...base,db_ref:ref,hosting:'render',host:'staging.example.com'});
 for(const a of [{...base,op:'probe_infra',db_ref:'127.0.0.1',public_key:key},{...base,op:'probe_infra',db_ref:ref,public_key:'sb_secret_notallowed'},{...base,op:'save_infra',db_ref:ref,hosting:'render',host:'https://x.test'},{...base,op:'restore_infra',id:uid,confirm:'no'}])assert.throws(()=>operatorRequest(a,uid));
});
test('candidate connection uses only candidate publishable key and fixed endpoint, no redirects',async()=>{
 assert.equal(await probeDatabase({db_ref:ref,public_key:key},async(url,o)=>{
  assert.equal(url,'https://'+ref+'.supabase.co/rest/v1/rpc/eb_resources');assert.deepEqual(o.headers,{apikey:key,'Content-Type':'application/json'});assert.equal(o.redirect,'error');
  return Response.json({announcement:{},rows:[]});
 }),true);
 assert.equal(await probeDatabase({db_ref:ref,public_key:key},async()=>Response.json({error:'failed'},{status:403})),false);
});
test('owner infrastructure panel renders, reviewers and guests cannot load it',async()=>{
 let user={uid,staff:'owner'},calls=0;
 const ui=operatorConsole({t:(_,en)=>en,esc:v=>String(v??'').replaceAll('<','&lt;').replaceAll('"','&quot;'),btn:(a,b)=>b,link:(a,b)=>b,viewer:()=>user,api:async()=>{calls++;return {drafts:[],snapshots:[],inventory:{owners:1},runtime:{databaseConnected:true}}},modal:()=>{},toast:()=>{},render:()=>{},cat:x=>x,missing:()=>'404'});
 assert.match(await ui.route('infrastructure'),/Infrastructure management/);
 user={uid,staff:'reviewer'};assert.equal(await ui.route('infrastructure'),'404');user=null;assert.match(await ui.route('infrastructure'),/op-locked/);assert.equal(calls,1);
});
