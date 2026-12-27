import test from 'node:test';
import assert from 'node:assert/strict';
import {operatorRequest} from '../server/console.mjs';
import {validReleaseLink} from '../public/release-model.mjs';
import {operatorConsole} from '../public/console.mjs';
import {readFileSync} from 'node:fs';
const uid='00000000-0000-4000-8000-000000000011';
test('release catalog validates repo links, platform, version and publication status',()=>{
 const body={viewer:uid,op:'save_release',platform:'android',version:'0.9.1',stage:'preview',download_url:'https://github.com/sd361/expertbridge-ai/actions/runs/123/artifacts/456',notes_ar:'',notes_en:'Preview'};
 assert.ok(validReleaseLink(body.download_url));assert.equal(operatorRequest(body,uid).args.platform,'android');
 for(const a of [{...body,download_url:'https://evil.example/download'},{...body,download_url:'https://github.com/sd361/expertbridge-ai/actions/runs/123?next=x'},{...body,download_url:''},{...body,version:'<script>'},{...body,platform:'other'}])assert.throws(()=>operatorRequest(a,uid));
});
test('owner release console loads, reviewer cannot load it',async()=>{
 let user={uid,staff:'owner'},calls=0;
 const ui=operatorConsole({t:(_,en)=>en,esc:v=>String(v??'').replaceAll('<','&lt;').replaceAll('"','&quot;'),btn:(a,b)=>b,link:(a,b)=>b,viewer:()=>user,api:async()=>{calls++;return {rows:[{platform:'android',version:'0.9.1',stage:'draft',download_url:'',notes_en:'',notes_ar:''}]}},modal:()=>{},toast:()=>{},render:()=>{},cat:x=>x,missing:()=>'404'});
 assert.match(await ui.route('releases'),/Application releases/);user={uid,staff:'reviewer'};assert.equal(await ui.route('releases'),'404');assert.equal(calls,1);
});
test('native configurations bundle local-only study assets, no remote capabilities or server URL',()=>{
 const cap=JSON.parse(readFileSync(new URL('../native/capacitor.config.json',import.meta.url)));
 const tauri=JSON.parse(readFileSync(new URL('../native/src-tauri/tauri.conf.json',import.meta.url)));
 const acl=JSON.parse(readFileSync(new URL('../native/src-tauri/capabilities/main.json',import.meta.url)));
 assert.equal(cap.server.url,undefined);assert.equal(cap.server.cleartext,false);assert.equal(tauri.build.frontendDist,'../www');assert.equal(acl.remote,undefined);assert.deepEqual(acl.permissions,[]);
});
