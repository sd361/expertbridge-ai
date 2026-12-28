import test from 'node:test';
import assert from 'node:assert/strict';
import {layoutOf} from '../public/site-agent.mjs';
import {contentManager} from '../public/content-manager.mjs';
import {setTopicPlacement,topicsInSection,removeCollection,validParent,isVisible,menuItems} from '../public/content-structure.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
const id='collection-12345678-1234-1234-1234-123456789abc',child='collection-22345678-1234-1234-1234-123456789abc';
const t=(a,b)=>b,link=(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn=(a,b,c,d,v)=>'<button data-act="'+a+'" data-id="'+v+'">'+b+'</button>';
const d=()=>layoutOf({layout:{sections:[{id,name:'New electrical',parent:'construction',ids:[]},{id:child,name:'Testing',parent:id,ids:[]}]}});
test('structure validates parents, moves and restores without deleting topic records',()=>{
 const x=d(),topics=[{id:'mg-risk',group:'management'},{id:'mg-charter',group:'management'}];
 assert.equal(validParent(x,id,child),false);assert.ok(validParent(x,child,'operation'));
 assert.ok(setTopicPlacement(x,'mg-risk',child));assert.deepEqual(topicsInSection(child,topics,x).map(m=>m.id),['mg-risk']);
 assert.deepEqual(topicsInSection('management',topics,x).map(m=>m.id),['mg-charter']);
 x.sections[0].hidden=true;assert.equal(isVisible(child,x),false);
 removeCollection(x,child);assert.ok(topicsInSection('management',topics,x).some(m=>m.id==='mg-risk'));
 const corrupt=layoutOf({layout:{sections:[{id,name:'One',parent:child},{id:child,name:'Two',parent:id}]}});
 assert.ok(corrupt.sections.some(s=>!s.parent));
 assert.equal(menuItems(x,t).length,11);
});
test('learner sees nested section and relocated topic after feed, preserves stable direct route and new custom topic placement',async()=>{
 const m=roadmaps({t,esc:String,link,btn,english:()=>true,viewer:()=>({staff:'member',uid:'u'}),api:async()=>[],missing:()=>'-'});
 const x=d();x.main.find(z=>z.id==='construction').name='Construction renamed';setTopicPlacement(x,'mg-risk',child);
 m.install([{id:'site-layout-v1',lang:'en',state:'published',doc:{layout:x}},{id:'custom-new',lang:'en',state:'published',doc:{base:'mg-charter',placement:child,title:'New article',goal:'Goal',nodes:[{title:'Step',notes:'Notes',body:'Exercise'}],check:{ask:'Q?',options:['a','b'],answer:0,why:'Why'}}}]);
 assert.match(m.study(),/Construction renamed/);assert.match(m.study('construction'),new RegExp(id));
 assert.match(m.study(id),new RegExp(child));assert.match(m.study(child),/mg-risk.*custom-new/s);
 assert.doesNotMatch(m.study('management'),/href="#roadmap\/mg-risk"/);assert.match(m.detail('mg-risk'),/rm-detail/);
 assert.equal(await m.content.page(),'-');
});
test('owner can create nested sections, move topic, save draft and publish revision via existing API, stale owner denied',async()=>{
 const els=new Map();for(const k of ['cm-status','cm-tree','cm-detail','cm-parent','cm-name','cm-topic','cm-preview','cm-rename','cm-reparent'])els.set(k,{innerHTML:'',textContent:'',value:''});
 const oldDoc=globalThis.document,oldConfirm=globalThis.confirm;
 globalThis.document={getElementById:k=>els.get(k)};globalThis.confirm=()=>true;
 let staff='owner',calls=[],layout=d(),installed=false;
 const topics=[{id:'mg-risk',title:'Risk',series:'Management',group:'management'}];
 const cm=contentManager({t,esc:String,btn,link,owner:()=>staff==='owner',viewer:()=>({uid:'u'}),langKey:()=> 'en',layout:()=>layout,missing:()=>'-',topics:()=>topics,install:()=>{installed=true},api:async()=>[],
 editAPI:async a=>{calls.push(a);return a.op==='read'?{history:[],doc:null}:{rev:calls.length}}});
 try{
  assert.match(await cm.page(),/cm-create/);assert.match(await cm.page(),/cm-publish/);
  els.get('cm-name').value='Motor tests';els.get('cm-parent').value=id;await cm.act('create');
  els.get('cm-topic').value='mg-risk';await cm.act('move');
  await cm.act('draft');const draft=calls.at(-1);assert.equal(draft.op,'draft');
  const saved=draft.doc.layout.sections.find(s=>s.name==='Motor tests');assert.equal(saved.parent,id);assert.equal(draft.doc.layout.moves.find(z=>z.id==='mg-risk').section,saved.id);
  await cm.act('publish');assert.equal(calls.at(-1).op,'published');assert.equal(calls.at(-1).rev,3);assert.ok(installed);
  staff='reviewer';const n=calls.length;await cm.act('publish');assert.equal(calls.length,n);assert.equal(await cm.page(),'-');
 }finally{globalThis.document=oldDoc;globalThis.confirm=oldConfirm}
});
