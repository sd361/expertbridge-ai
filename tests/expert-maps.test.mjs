import test from 'node:test';
import assert from 'node:assert/strict';
import {expertMapAllowed,expertMapBody,expertMapRequest,expertMapUrl,expertMapUI} from '../public/expert-maps.mjs';
import {readFileSync} from 'node:fs';
const id='11111111-1111-4111-8111-111111111111';
const body={title:'Control',description:'Training only',nodes:[{parent:-1,title:'Inputs',summary:'Input signals',url:'https://www.realpars.com/blog/interlock'},{parent:0,title:'Logic',summary:'Boolean combinations',url:''}]};
test('approved experts and platform owner can author private maps; guests and ordinary learners cannot',()=>{
 assert.ok(expertMapAllowed({approved:true}));assert.ok(expertMapAllowed({application:'approved'}));assert.ok(expertMapAllowed({staff:'owner'}));
 for(const u of [null,{}, {trial:true,approved:true},{staff:'reviewer'}])assert.equal(expertMapAllowed(u),false);
});
test('private map validates earlier parent references, length and safe links',()=>{
 assert.deepEqual(expertMapBody(body),body);
 assert.deepEqual(expertMapRequest({op:'save',id,revision:0,body,owner:'forged'}),{id,revision:0,body});
 for(const parent of [1,2,-2,0.5,'0'])assert.equal(expertMapBody({...body,nodes:[body.nodes[0],{...body.nodes[1],parent}]}),null);
 for(const url of ['http://example.org','javascript:alert(1)','https://user:password@example.org','https://foo\\bar','https://exa mple.org'])assert.equal(expertMapUrl(url),null,url);
 assert.equal(expertMapRequest({op:'save',id,revision:-1,body}),null);
 assert.equal(expertMapBody({...body,nodes:[]}),null);
 assert.equal(expertMapRequest({op:'publish',id,revision:1,body}),null);
});
test('approved expert route opens saved maps and other accounts are isolated in UI state',async()=>{
 let user={uid:'a',approved:true},requests=[];
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const ui=expertMapUI({t:(a,b)=>b,esc,api:async(name,args)=>{requests.push(args);return args.op==='get'?{body,revision:1}:[]},viewer:()=>user,btn:()=>'',link:(route,title)=>'<a href="#'+route+'">'+title+'</a>',go:()=>{},render:()=>{},toast:()=>{}});
 let html=await ui.page(id);assert.match(html,/Input signals/);assert.match(html,/em-tree/);assert.match(html,/data-form="em-save"/);
 assert.equal(requests[0].viewer,'a');
 user={uid:'b'};html=await ui.page(id);assert.doesNotMatch(html,/Input signals/);assert.equal(requests.length,1);
 user={uid:'c',approved:true};await ui.page('');assert.equal(requests.at(-1).viewer,'c');assert.equal(requests.at(-1).op,'list');
});
test('database uses only session identity, private table, revocable approval and revisions',()=>{
 const sql=readFileSync(new URL('../db/014_expert_maps.sql',import.meta.url),'utf8');
 assert.match(sql,/enable row level security/);
 assert.match(sql,/using\(false\) with check\(false\)/);
 assert.match(sql,/me uuid:=auth.uid\(\)/);
 assert.match(sql,/auth.sessions/);
 assert.match(sql,/where owner_id=me and map_id=rid and revision=rev/g);
 assert.match(sql,/e.user_id=me and e.is_approved/);
 assert.match(sql,/security invoker/);
});
