import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {referencesFor,referenceCoverage,nodeLearning} from '../public/references.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
const allowed=['www.gao.gov','fidic.org','1prd-dxp.cips.org','www.scl.org.uk','iccwbo.org','docs.oracle.com','mop.gov.iq','cache.industry.siemens.com','pes-psrc.org','sieportal.siemens.com','new.abb.com','library.e.abb.com','www.pes-psrc.org','www.se.com','www.electrical-installation.org','www.eaton.com','www.cmp-products.com','www.te.com','api.grundfos.com','www.asme.org','static.weg.net','productinfo.se.com','www.realpars.com','selinc.com','www.megger.com','www.grundfos.com','www.atlascopco.com','www.energy.gov','www.siemens.com','www.interplaylearning.com','help.getmaintainx.com','www.pmi.org','www.worldbank.org','thedocs.worldbank.org','www.osha.gov','learnenglish.britishcouncil.org','www.postgresql.org','www.khanacademy.org','en.khanacademy.org','www1.eere.energy.gov','www.omicronenergy.com','www.nerc.com','iec61850.dvl.iec.ch','webstore.iec.ch','www.isa.org','www.fieldcommgroup.org','www.emerson.com','www.gevernova.com','cms-cdn.selinc.com','pubdocs.worldbank.org'];
test('every current topic has relevant pre-curated external resource metadata in both languages',()=>{
 const topics=curriculum(true),ar=curriculum(false);
 assert.equal(referenceCoverage(topics).topics,351);assert.equal(referenceCoverage(topics).covered,351);assert.ok(referenceCoverage(topics).sources>54);
 assert.equal(referenceCoverage(ar).covered,ar.length);
 for(const m of topics){
  const sources=referencesFor(m.id);
  assert.ok(sources.length>=1&&sources.length<=3,m.id);
  assert.equal(new Set(sources.map(r=>r.url)).size,sources.length);
  for(const r of sources){
   const u=new URL(r.url);assert.equal(u.protocol,'https:');assert.ok(allowed.includes(u.hostname));assert.ok(!u.username&&!u.password);
   assert.ok(r.title.every(Boolean)&&r.focus.every(Boolean));assert.ok(['article','guide','course','catalog','video'].includes(r.kind));
  }
 }
 assert.deepEqual(referencesFor('__proto__'),[]);assert.deepEqual(referencesFor('missing'),[]);
 assert.equal(referencesFor('commissioning-electrical-pms')[0].provider,'RealPars');
 assert.equal(referencesFor('mg-evaluate')[0].provider,'World Bank');
 assert.equal(referencesFor('kit-transformer-0')[0].provider,'Megger');
});
test('all topic roadmaps render links securely and an appropriate source panel, including standalone mode',()=>{
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 for(const en of [false,true]){
  const maps=roadmaps({t:(a,b)=>en?b:a,esc,btn:()=>'',link:(route,title)=>'<a href="#'+route+'">'+title+'</a>',english:()=>en,viewer:()=>null,standalone:true,missing:()=>''});
  for(const m of curriculum(en)){
   const html=maps.detail(m.id);
   assert.match(html,/rm-reference-panel/);assert.match(html,/target="_blank" rel="noopener noreferrer"/);
   for(const r of referencesFor(m.id))assert.ok(html.includes(esc(r.url)),m.id);
  }
  assert.match(maps.hub(),/351\/351/);
  assert.match(maps.banner(['stage','commissioning','electrical','pms']),/rm-reference-compact/);
 }
});

test('every one of the 1467 study and assessment nodes has bilingual learning guidance and curated links',()=>{
 let count=0;
 for(const m of curriculum(true))for(let i=0;i<=m.steps.length;i++){
  const n=nodeLearning(m,i);count++;
  assert.equal(n.notes.length,2);assert.ok(n.notes.every(x=>x.length>35),m.id);
  assert.ok(n.sources.length>=1&&n.sources.length<=3,m.id);
  assert.equal(n.isCheck,i===m.steps.length);
  for(const r of n.sources)assert.ok(allowed.includes(new URL(r.url).hostname),m.id);
 }
 assert.equal(count,1467);
 const pms=curriculum(true).find(m=>m.id==='commissioning-electrical-pms');
 assert.match(nodeLearning(pms,0).notes[1],/PMS/);
 assert.match(nodeLearning(pms,1).sources[0].url,/rtu/);
 assert.equal(nodeLearning(pms,-1),null);
});
