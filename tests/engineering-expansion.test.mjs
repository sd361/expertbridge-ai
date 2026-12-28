import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {referencesFor,nodeLearning} from '../public/references.mjs';
import {simulateLab,csvSummary,roleProgress,engineeringSuite} from '../public/engineering-suite.mjs';
import {specialtyItems,chatEvidence} from '../public/context-chat.mjs';
test('23 enriched bilingual topics preserve parents and meaningful explanations and evidence',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),advanced=all.filter(x=>x.advanced);
  assert.equal(advanced.length,23);
  assert.equal(advanced.flatMap(x=>x.steps).length,69);
  for(const m of advanced){
   const parent=all.find(x=>x.id===m.parent);
   assert.ok(parent.related.includes(m.id));
   assert.ok(m.steps.every(s=>s.detail.length===2&&s.detail.every(x=>x.length>100)&&s.notes&&s.body&&s.hint));
   assert.ok(referencesFor(m.id).every(s=>s.url.startsWith('https:')));
   assert.equal(nodeLearning(m,0).notes.length,2);
  }
 }
});
test('virtual lab known values, constraints and undefined phasor angle',()=>{
 assert.equal(simulateLab('ct',{primary:360,ratedP:600,ratedS:5})[0][1],3);
 assert.equal(simulateLab('diff',{i1:8,i2:-7})[1][1],7.5);
 assert.equal(simulateLab('phasor',{x:0,y:0})[1][1],null);
 assert.equal(simulateLab('reserve',{cap1:30,load1:22,cap2:25,load2:20})[2][1],13);
 assert.equal(simulateLab('loop',{low:-20,high:80,ma:12})[0][1],30);
 assert.equal(simulateLab('spread',{a:500,b:505,c:495,d:510})[0][1],502.5);
 assert.equal(simulateLab('evm',{pv:100,ev:80,ac:90})[2][1],0.8);
 assert.throws(()=>simulateLab('loop',{low:80,high:0,ma:12}));
 assert.throws(()=>simulateLab('ct',{primary:'',ratedP:0,ratedS:5}));
});
test('CSV summary rejects arbitrary inputs, duplicates, formula records and huge files',()=>{
 const r=csvSummary('sample,value\n1,10\n2,20\n3,30');
 assert.equal(r.mean,20);assert.equal(r.delta,20);assert.equal(r.count,3);
 for(const s of ['name,value\nfoo,10\nbar,20','sample,value\n1,=SUM(A1)\n2,4','sample,value\n1,2\n1,3','sample,value\n1,NaN\n2,4','x'.repeat(100001)])assert.throws(()=>csvSummary(s));
});
test('specialty routing scopes knowledge and career and lab render without network',()=>{
 const ui=roadmaps({t:a=>a,esc:String,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',english:()=>false,viewer:()=>null,standalone:true,missing:()=>''});
 const suite=engineeringSuite({t:a=>a,esc:String,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',maps:ui});
 assert.match(suite.career(),/0 \/ 7/);assert.match(suite.lab('ct'),/I secondary/);assert.match(suite.analysisPage(),/sample,value/);
 const electrical=specialtyItems(ui.knowledgeItems(),'electrical');
 assert.ok(electrical.length&&electrical.length<ui.knowledgeItems().length);
 assert.ok(chatEvidence(electrical,'تشبع CT').some(x=>x.id.includes('ct')));
});
