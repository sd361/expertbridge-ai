import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {referencesFor,referenceCoverage} from '../public/references.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
const allowed=['www.realpars.com','selinc.com','www.megger.com','www.grundfos.com','www.atlascopco.com','www.energy.gov','www.siemens.com','www.interplaylearning.com','help.getmaintainx.com','www.pmi.org','www.worldbank.org','thedocs.worldbank.org','www.osha.gov','learnenglish.britishcouncil.org','www.postgresql.org','www.khanacademy.org','en.khanacademy.org','www1.eere.energy.gov','www.omicronenergy.com'];
test('every current topic has relevant pre-curated external resource metadata in both languages',()=>{
 const topics=curriculum(true),ar=curriculum(false);
 assert.deepEqual(referenceCoverage(topics),{topics:138,covered:138,sources:54});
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
  assert.match(maps.hub(),/138\/138/);
  assert.match(maps.banner(['stage','commissioning','electrical','pms']),/rm-reference-compact/);
 }
});
