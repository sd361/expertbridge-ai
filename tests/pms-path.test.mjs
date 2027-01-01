import test from 'node:test';
import assert from 'node:assert/strict';
import {roadmaps,skillDomains} from '../public/roadmaps.mjs';
import {pmsIds} from '../public/pms-curriculum.mjs';
import {isPmsTopic} from '../public/content-structure.mjs';
import {engineeringSuite} from '../public/engineering-suite.mjs';
import {recommendStudy} from '../public/tutor-ui.mjs';
import {createStudio,createShelf} from '../public/studio.mjs';
function setup(en){
 const args={t:(a,b)=>en?b:a,esc:String,english:()=>en,standalone:true,viewer:()=>null,btn:()=>'',link:(u,x)=>'<a href="#'+u+'">'+x+'</a>',missing:()=>'-'};
 const maps=roadmaps(args);
 return {maps,studio:createStudio({...args,maps,shelf:createShelf(args.viewer)}),suite:engineeringSuite({...args,maps})};
}
test('PMS is selectable beside turbines, without requiring it in the three project phases',()=>{
 for(const en of [false,true]){
  const {maps,studio,suite}=setup(en),path=maps.hub('pms-study');
  assert.match(maps.study(),/roadmaps\/pms-study.*roadmaps\/turbine-study/);
  assert.match(studio.home(),/href="#specialty"/);assert.match(maps.paths.trackPage(),/roadmaps\/pms-study/);
  assert.match(path,/sim\/pms/);assert.match(path,/engineering-lab\/reserve/);
  assert.deepEqual(maps.pmsPath().core.map(m=>m.id),pmsIds);
  assert.equal(maps.pmsPath().extra.length,8);
  assert.equal(maps.topics().filter(isPmsTopic).length,21);
  for(const m of maps.topics().filter(isPmsTopic)){
   assert.ok(path.includes('#roadmap/'+m.id+'"'),m.id);
   assert.match(maps.detail(m.id),/reader-breadcrumb.*roadmaps\/pms-study/);
  }
  for(const id of ['construction','commissioning','operation']){
   const phase=maps.study(id);
   assert.doesNotMatch(phase,/href="#roadmap\/[a-z]+-electrical-pms/);
   assert.ok(phase.includes('href="#roadmap/'+id+'-electrical-power"'));
  }
  const career=suite.career();
  assert.match(career,/#roadmaps\/pms-study/);
  assert.doesNotMatch(career,/#roadmap\/[a-z]+-electrical-pms/);
  assert.doesNotMatch(maps.hub('skills'),/name="[^"]*electrical-pms/);
  assert.equal(skillDomains.flatMap(x=>x[3]).length,12);
  assert.equal(isPmsTopic(recommendStudy(en,()=>({count:0}),{})),false);
 }
});
test('PMS reuses prior progress, resumes an active lesson and excludes practical extras from completion',()=>{
 const {maps}=setup(true);
 const completed=maps.pmsPath().core[0],active=maps.pmsPath().core[4],extra=maps.pmsPath().extra[0];
 maps.adopt({[completed.id]:{count:completed.steps.length+1,updated:1},[active.id]:{count:1,updated:3},[extra.id]:{count:extra.steps.length+1,updated:6}});
 const page=maps.hub('pms-study');
 assert.equal(maps.pmsPath().done,1);
 assert.match(page,/1 \/ 13/);
 assert.ok(page.includes('href="#roadmap/'+active.id+'">Continue path'));
 maps.install([{id:pmsIds[1],lang:'en',state:'retired'}]);
 assert.equal(maps.pmsPath().core.length,12);
 assert.ok(!maps.hub('pms-study').includes('#roadmap/'+pmsIds[1]+'"'));
 assert.equal(maps.pmsPath().done,1);
});
