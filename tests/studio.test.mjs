import test from 'node:test';
import assert from 'node:assert/strict';
import {createShelf,createStudio,ranked} from '../public/studio.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {sample,miniLab} from '../public/mini-labs.mjs';

function memory(){
 const map=new Map();
 return {getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
}
function setup(en=false,viewer=()=>null){
 const storage=memory(),shelf=createShelf(viewer,()=>storage);
 const t=(a,b)=>en?b:a,esc=x=>String(x).replaceAll('<','&lt;').replaceAll('>','&gt;');
 const link=(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn=(a,s)=>'<button data-act="'+a+'">'+s+'</button>';
 const deps={t,esc,link,btn,shelf,viewer,english:()=>en,standalone:false,missing:()=>'-'};
 const maps=roadmaps(deps);
 return {maps,shelf,app:createStudio({...deps,maps}),deps};
}
const topic='operation-electrical-relay-gen-87g';
test('new visitor, readiness and returning-reader home point at the right next step in both languages',()=>{
 for(const en of [true,false]){
  const {app,maps}=setup(en);
  const first=app.home();
  assert.match(first,/#roadmaps\/ready/);
  assert.doesNotMatch(first,/#admin|#edit-topic|#site-agent/);
  for(const dest of ['academy','specialty','equipment','fieldwise','plan'])assert.equal(first.split('href="#'+dest+'"').length,2);
  assert.doesNotMatch(first,/#roadmaps\/path-|st-pairs/);
  assert.match(first,/studio-search/);
  const ready=maps.readiness();
  maps.state=m=>({count:+(m.id===ready[0].id),passed:m.id===ready[0].id,updated:1,total:1});
  assert.ok(app.home().includes('#roadmaps/'+ready[1].id));
  maps.state=m=>({count:+(m.id===topic),passed:false,updated:12,total:4});
  assert.ok(app.home().includes('#roadmap/'+topic));
  assert.ok(app.saved().includes('#roadmap/'+topic));
  assert.ok(app.workspace().includes('#management/tools/earned'));
  assert.ok(app.workspace().includes('#field-analysis'));
 }
});
test('search works across languages, normalises Arabic and returns study paths before tools',()=>{
 for(const en of [true,false]){
  const {app,maps}=setup(en),index=app.makeIndex(false),pick=app.makeIndex(true);
  assert.equal(pick.length,maps.topics().length);
  assert.ok(pick.every(x=>x.to.startsWith('tutor/')));
  for(const q of ['87G','٨٧g','generator differential'])assert.ok(ranked(index,q).some(x=>x.to==='roadmap/'+topic));
  for(const q of ['الكيبل','كابل','المحوّلات','PMS','power management','EVM','Capability curve'])assert.ok(ranked(index,q).length,q);
  assert.equal(ranked(index,'EVM')[0].to,'roadmaps/management-evm');
  assert.equal(ranked(index,'PMS')[0].to,'roadmaps/pms-study');
  assert.equal(ranked(index,'87G')[0].to,'roadmap/'+topic);
  assert.equal(ranked(index,'no-result-xyzxyz').length,0);
 }
});
test('the index respects published editions, retirement, hidden sections and custom topics',()=>{
 const {app,maps,shelf}=setup(true);
 const layout=maps.layout();layout.main.find(x=>x.id==='operation').hidden=true;
 const doc={base:'mg-charter',title:'Edited by owner',goal:'Goal',nodes:[{title:'An exercise'}],check:{},placement:'management'};
 maps.install([{id:'site-layout-v1',lang:'en',state:'published',doc:{layout}},{id:'custom-new',lang:'en',state:'published',doc},{id:'mg-earned',lang:'en',state:'retired'}]);
 shelf.change(topic,{note:'hidden note'});
 const index=app.makeIndex(false);
 assert.ok(!index.some(x=>x.to==='roadmap/'+topic||x.to==='roadmap/mg-earned'));
 assert.equal(ranked(index,'Edited by owner')[0].to,'roadmap/custom-new');
 assert.ok(!app.makeIndex(true).some(x=>x.to==='tutor/custom-new'));
 assert.doesNotMatch(app.saved(),/hidden note/);
 assert.doesNotMatch(app.home(),/path-operation|pms-study/);
});
test('bookmarks and notes persist per profile, cannot inject HTML, and never enter lesson or search data',()=>{
 let viewer=null;const {shelf,maps,app}=setup(true,()=>viewer);
 const draft='<img src=x> personal-note';
 assert.ok(shelf.change(topic,{note:draft,pinned:true}));
 assert.match(app.saved(),/&lt;img src=x&gt;/);
 assert.doesNotMatch(app.saved(),/<img src=x>/);
 assert.ok(!JSON.stringify(app.makeIndex(false)).includes('personal-note'));
 assert.doesNotMatch(maps.detail(topic),/personal-note|#edit-topic/);
 viewer={uid:'a',staff:'member'};assert.equal(shelf.get(topic).note,'');
 shelf.change(topic,{note:'learner A'});
 viewer={uid:'b'};assert.equal(shelf.get(topic).note,'');
 viewer={uid:'a'};assert.equal(shelf.get(topic).note,'learner A');shelf.clear();
 viewer=null;assert.equal(shelf.get(topic).note,draft);
 shelf.change(topic,{pinned:false});assert.equal(shelf.get(topic).note,draft);
 shelf.change(topic,{note:''});assert.equal(shelf.get(topic).updated,0);
});
test('when storage is blocked a temporary notebook remains separate for each viewer',()=>{
 let viewer=null;
 const shelf=createShelf(()=>viewer,()=>{throw Error('blocked')});
 assert.equal(shelf.change(topic,{note:'temporary'}),false);
 assert.equal(shelf.temporary(),true);
 viewer={uid:'b'};assert.equal(shelf.get(topic).note,'');viewer=null;
 assert.equal(shelf.get(topic).note,'temporary');
});
test('PMS path joins 13 existing topics and excludes any retired lessons',()=>{
 const {maps}=setup(true);
 const topics=maps.topics().filter(m=>m.pmsStudy);
 assert.equal(topics.length,13);
 const page=maps.hub('pms-study');
 let prev=0;
 for(const m of topics){const offset=page.lastIndexOf('#roadmap/'+m.id);assert.ok(offset>prev);prev=offset}
 assert.match(page,/engineering-lab\/reserve/);
 maps.install([{id:topics[2].id,lang:'en',state:'retired'}]);
 assert.ok(!maps.hub('pms-study').includes('#roadmap/'+topics[2].id));
});
test('seven interactive lab examples use the common calculator, exclude edited material and stay in practice',()=>{
 const {maps,deps}=setup(true);
 assert.match(sample('evm',95),/SPI = 0.95.*CPI = 1.06/);
 assert.match(sample('loop',12),/PV = 40/);
 assert.match(sample('ct',300),/2.5 A/);
 assert.match(sample('phasor',-4),/Magnitude = 5.*-53.13/);
 assert.match(sample('spread',510),/15 °C/);
 assert.match(sample('diff',-8),/= 0 A/);
 assert.match(sample('reserve',20),/13 MW/);
 assert.throws(()=>sample('loop',21));assert.throws(()=>sample('ct',NaN));
 const ids=new Set();
 for(const m of maps.topics()){
  const make=(topic,i)=>miniLab(topic,i,deps.t,deps.esc,deps.link);
  const html=make(m,0);if(!html)continue;
  ids.add(html.match(/data-mini="([^"]+)"/)[1]);
  assert.equal(make(m,1),'');assert.equal(make({...m,edited:{}},0),'');
  const body=maps.detail(m.id);
  assert.ok(body.indexOf('data-mini=')>body.indexOf('id="study-practice-0"')&&body.indexOf('data-mini=')<body.indexOf('id="study-sources-0"'));
 }
 assert.equal(ids.size,7);
});

