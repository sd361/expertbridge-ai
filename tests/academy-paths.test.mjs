import test from 'node:test';
import assert from 'node:assert/strict';
import {roadmaps} from '../public/roadmaps.mjs';
import {createStudio,createShelf} from '../public/studio.mjs';
import {assets52,specialistTracks,lifeStages} from '../public/learning-paths.mjs';
import {workshop,disciplines,phases52} from '../public/project-workshops.mjs';
import {diagramPage} from '../public/diagram-lab.mjs';
import {learningSection} from '../public/content-structure.mjs';
const links=html=>Array.from(html.matchAll(/href="#([^"]+)"/g),a=>a[1]);
function setup(en=false,viewer=()=>null){
 const args={t:(a,b)=>en?b:a,esc:String,english:()=>en,standalone:false,viewer,btn:(a,x)=>x,link:(u,x)=>'<a href="#'+u+'">'+x+'</a>',missing:()=>'-'};
 const maps=roadmaps(args),studio=createStudio({...args,maps,shelf:createShelf(viewer)});
 return {maps,studio,args};
}
test('Academy presents 7 ordered stages, 8 engineering disciplines per technical stage, original lessons and 48 cases in both languages',()=>{
 for(const en of [false,true]){
  const {maps,args,studio}=setup(en);
  const rows=maps.topics(),design=maps.layout(),overview=maps.study();
  const index=new Set(studio.makeIndex(false).map(x=>x.to));
  assert.ok(rows.length>=351);
  assert.equal(phases52.length,7);
  assert.deepEqual(links(overview).filter(x=>x.startsWith('roadmaps/path-')).slice(0,7),phases52.map(x=>'roadmaps/path-'+x[0]));
  assert.doesNotMatch(overview,/#admin|#content-manager/);
  const ids=new Set();
  for(const [p] of phases52.slice(0,6)){
   const page=maps.hub('path-'+p);
   assert.equal((page.match(/class="st-lane ea-lane"/g)||[]).length,8);
   const urls=links(page);
   assert.deepEqual(urls.filter(k=>k.startsWith('case/')),disciplines.map(d=>'case/'+p+'/'+d[0]));
   for(const m of learningSection(p,rows,design))assert.ok(urls.includes('roadmap/'+m.id),m.id);
   for(const [d] of disciplines){
    const w=workshop(p,d,args.t),route='case/'+p+'/'+d,html=maps.paths.session(p,d);
    assert.ok(index.has(route)&&urls.includes(route),route);
    assert.ok(w.question.length>10&&w.reason.length>30&&html.includes(w.title)&&html.includes(w.reason),route);
    assert.match(w.source[1],/^https:\/\//);assert.ok(html.includes(w.source[1]));
    assert.doesNotMatch(html,/undefined|<script/);
    ids.add(w.id);
   }
  }
  assert.equal(ids.size,48);
  assert.equal(maps.paths.session('management','electrical'),'-');
  assert.equal(maps.paths.session('constructor','hse'),'-');
  assert.equal(maps.paths.session('design','unknown'),'-');
 }
});
test('Ten specialties and all equipment milestones open existing lessons or working cases',()=>{
 for(const en of [true,false]){
  const {maps}=setup(en),by=new Set(maps.topics().map(x=>x.id));
  const tracks=links(maps.paths.trackPage()).filter(s=>s!=='academy');
  assert.equal(tracks.length,10);assert.equal(new Set(tracks).size,10);
  for(const x of specialistTracks){
   const id=x[0],custom=!!x[5],path=(custom?'specialty/':'roadmaps/')+id;
   assert.ok(tracks.includes(path),path);
   const html=custom?maps.paths.trackPage(id):maps.hub(id);
   assert.notEqual(html,'-');assert.doesNotMatch(html,/undefined/);
   if(custom)for(const key of x[5])assert.ok(by.has(key)&&html.includes('#roadmap/'+key+'"'),key);
  }
  assert.equal(assets52.length,8);assert.equal(lifeStages.length,8);
  for(const x of assets52){
   const page=maps.paths.assetPage(x[0]);
   assert.equal((page.match(/class="ea-node"/g)||[]).length,8,x[0]);
   assert.doesNotMatch(page,/undefined/);assert.equal(x[5].split('|').length,8);assert.equal(x[6].split('|').length,8);
   for(const k of x[4]){
    const study=k.startsWith('@'),dest=study?'case/'+k.slice(1):'roadmap/'+k;
    assert.ok(links(page).includes(dest),dest);
    if(study)assert.notEqual(maps.paths.session(...k.slice(1).split('/')),'-');
    else assert.ok(by.has(k),k);
    assert.ok(maps.paths.trail('equipment/'+x[0],k));
   }
  }
  assert.equal(maps.paths.trackPage('missing'),'-');assert.equal(maps.paths.assetPage('missing'),'-');
  assert.equal(maps.paths.trail('equipment/transformer"><img','kit-transformer'),null);
 }
});
test('Case review is reversible, scoped to the viewer and distinct from lesson mastery',()=>{
 let uid='first';
 const {maps}=setup(true,()=>({uid})),path='design/electrical',key='workshop-design-electrical';
 const topic=maps.topics().find(x=>x.id==='kit-transformer'),prior={[topic.id]:{count:topic.steps.length+1,updated:12}};
 maps.adopt({...prior});maps.paths.mark(path);
 assert.equal(maps.snapshot()[key].count,1);assert.match(maps.paths.progressPanel(),/1 \/ 64/);
 assert.match(maps.paths.session('design','electrical','equipment/transformer'),/#equipment\/transformer/);
 assert.match(maps.study('design'),/1 \/ 8/);
 maps.from('equipment/transformer');assert.match(maps.detail(topic.id),/#equipment\/transformer/);
 assert.equal(maps.state(topic).passed,true);
 uid='other';assert.equal(maps.snapshot()[key],undefined);
 uid='first';maps.paths.mark(path);maps.paths.mark('missing/fake');assert.deepEqual(maps.snapshot(),prior);
});
test('Owner changes are honored in new paths, and personal controls remain separate',()=>{
 const {maps,studio}=setup(true);
 const d=maps.layout();d.main.find(x=>x.id==='operation').hidden=true;
 maps.install([{id:'site-layout-v1',lang:'en',state:'published',doc:{layout:d}},{id:'kit-transformer',lang:'en',state:'retired'}]);
 assert.doesNotMatch(maps.paths.assetPage('transformer'),/#roadmap\/kit-transformer"|#case\/operation\//);
 assert.doesNotMatch(maps.paths.trackPage(),/pms-study|turbine-study|generator-protection/);
 assert.equal(maps.paths.session('operation','electrical'),'-');
 assert.doesNotMatch(studio.fieldwiseHub(),/#admin|#content-manager/);
 assert.match(setup(true,()=>({uid:'owner',staff:'owner'})).maps.study(),/#content-manager/);
});
test('Both training diagrams resolve the selected symbol, display the evidence and link to its topic',()=>{
 for(const en of [true,false]){
  const {args,maps,studio}=setup(en);
  for(const kind of ['sld','pid']){
   const prefix='diagrams/'+kind;
   assert.ok(links(studio.workspace()).includes(prefix));
   const symbols=new Set(links(diagramPage(kind,null,args)).filter(x=>x.startsWith(prefix+'/')));
   assert.equal(symbols.size,5);
   for(const route of symbols){
    const part=route.split('/').pop(),page=diagramPage(kind,part,args);
    assert.ok(page.includes('href="#'+route+'" aria-current="page"'));
    assert.doesNotMatch(page,/undefined|onclick=|<script/);
    for(const r of links(page)){
     const [dest,id]=r.split('/');
     if(dest==='roadmap')assert.ok(maps.topics().some(m=>m.id===id),id);
     if(dest==='equipment')assert.notEqual(maps.paths.assetPage(id),'-');
     if(dest==='specialty')assert.notEqual(maps.paths.trackPage(id),'-');
    }
   }
   assert.equal(diagramPage(kind,'<svg>',args),'-');
  }
  for(const r of ['field','inspection','reports','field-analysis','experts'])assert.ok(links(studio.fieldwiseHub()).includes(r));
 }
});

test('Equipment cases match their own asset, link a valid reference lesson and avoid generator log fallbacks',()=>{
 for(const en of [false,true]){
  const {maps,args,studio}=setup(en);
  const topics=new Set(maps.topics().map(x=>x.id)),index=new Set(studio.makeIndex(false).map(x=>x.to));
  const ids=new Set();
  for(const [asset,,,,keys] of assets52){
   assert.equal(keys[1],'@equipment/'+asset+'-selection');
   assert.ok(!keys.includes('field-power'));
   for(const key of keys.filter(x=>x.startsWith('@equipment/'))){
    const k=key.split('/')[1],item=workshop('equipment',k,args.t),page=maps.paths.session('equipment',k);
    assert.ok(k.startsWith(asset+'-')&&index.has('case/equipment/'+k));
    assert.ok(item.question.length>30&&item.reason.length>80&&page.includes(item.reason));
    assert.ok(topics.has(item.related)&&links(page).includes('roadmap/'+item.related),item.related);
    assert.ok(links(page).includes('equipment/'+asset));
    assert.match(item.source[1],/^https:\/\//);ids.add(item.id);
   }
  }
  assert.equal(ids.size,16);
  maps.paths.mark('equipment/transformer-fault');
  assert.match(maps.paths.progressPanel(),/1 \/ 64/);
  assert.match(maps.paths.assetPage('transformer'),/#case\/equipment\/transformer-fault/);
  assert.equal(maps.paths.session('equipment','__proto__'),'-');
 }
});
