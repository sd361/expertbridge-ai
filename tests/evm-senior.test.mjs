import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum,correct} from '../public/mastery.mjs';
import {evmSeniorIds,seniorManagementIds,managementTemplate,evmCaseCsv} from '../public/management-academy.mjs';
import {calculate} from '../public/controls.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-7,`${x} != ${y}`);
test('advanced EVM path has twelve senior studies, eight EVM lessons, realistic choices and dedicated worksheets',()=>{
 for(const en of [false,true]){
  const all=curriculum(en),by=new Map(all.map(x=>[x.id,x])),ui=roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,standalone:true,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:()=>'',esc:String,missing:()=>'MISSING'});
  assert.equal(seniorManagementIds.length,12);assert.equal(evmSeniorIds.length,8);
  const page=ui.hub('management-evm');assert.match(page,/epc-evm-case.csv/);assert.match(page,/management\/tools\/evm-scenarios/);
  for(const id of evmSeniorIds){assert.ok(page.includes('#roadmap/'+id));assert.ok(by.get('mg-earned').related.includes(id))}
  for(const id of seniorManagementIds){const m=by.get(id);assert.ok(m.seniorManagement);assert.ok(m.steps[0].notes.length>400&&m.steps[1].notes.length>400);assert.ok(correct(m.check,m.check.answer));assert.ok(!correct(m.check,1-m.check.answer));const csv=managementTemplate(id,en);assert.ok(csv.startsWith('\ufeff'));assert.ok(csv.split('\r\n')[0].split(',').length>=9);}
  assert.ok(evmCaseCsv().includes('Total,10000,5000,4200,5000'));
 }
});
test('EAC variants, TCPI, earned schedule interpolation and input guards',()=>{
 const v=calculate('evm-scenarios',[10000,5000,4200,5000,6300]).map(x=>x.value);
 for(const [i,x] of [-800,-800,.84,.84,10800,10000/.84,5000+5800/(.84*.84),11300,-1300,1.16,5800/6300].entries())near(v[i],x);
 assert.equal(calculate('evm-scenarios',[10000,5000,11000,5000,6300]),null);
 assert.equal(calculate('evm-scenarios',[10000,0,0,0,10000])[5].value,null);
 assert.equal(calculate('evm-scenarios',[10000,5000,4200,10000,0])[9].value,null);
 const es=calculate('earned-schedule',[5,4000,6,5000,4200,6,12]).map(x=>x.value);
 [5.2,-.8,5.2/6,12/(5.2/6)].forEach((x,i)=>near(es[i],x));
 assert.equal(calculate('earned-schedule',[5,4000,6,4000,4000,6,12]),null);
 assert.equal(calculate('earned-schedule',[5,4000,6,5000,6000,6,12]),null);
});
