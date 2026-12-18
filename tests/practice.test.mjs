import {test} from 'node:test';
import assert from 'node:assert/strict';
import {areas,makeCase,grade,points,advance,brief,parseCaseTag,nextCase,parseNumber} from '../public/practice.mjs';
import {calendar} from '../public/calendar.mjs';

test('six engineering and three professional sections with 36 bilingual cases',()=>{
 assert.equal(areas.length,9);
 assert.equal(new Set(areas.map(x=>x.category)).size,9);
 for(const {id} of areas){
  const seen=new Set();
  for(let v=0;v<4;v++){
   const ar=makeCase(id,v),en=makeCase(id,v,true);
   assert.equal(ar.steps.length,3);
   assert.equal(en.steps.length,3);
   seen.add(JSON.stringify([ar.stats,ar.table,ar.steps.map(s=>s.answer)]));
   assert.notEqual(ar.title,en.title);
   assert.deepEqual(ar.steps.map(s=>s.answer),en.steps.map(s=>s.answer));
   for(const c of [ar,en]){
    const correct=c.steps.map(s=>s.answer);
    assert.equal(grade(id,v,correct),7);
    for(const s of c.steps)if(s.options){
     assert.equal(new Set(s.options).size,3);
     assert.ok(s.options[s.answer]);
    }
    for(let k=0;k<3;k++){
     const changed=correct.slice();changed[k]=(changed[k]+1)%3;
     assert.equal(points(grade(id,v,changed)),2);
    }
    const prompt=brief(c,0,c===en);
    assert.ok(prompt.length<=500);
    assert.deepEqual(parseCaseTag(prompt),{id,v});
   }
  }
  assert.equal(seen.size,4,id);
 }
});
test('independent known values for CT, live zero, pump and load profile',()=>{
 assert.equal(grade('protection',0,['٨٠','٢٤٠',1]),7);
 assert.equal(grade('loop',0,['٥٠','٦٠','٥']),7);
 assert.equal(grade('power',1,[90,132,33]),7);
 assert.equal(grade('pump',0,[6,'٤٫٥',1]),7);
 assert.equal(grade('logic',1,[1,1,2]),7);
 assert.equal(parseNumber('۷٫۵'),7.5);
 assert.equal(parseNumber('2,5'),2.5);
 for(const value of ['',' ','2.5bar','Infinity','NaN','2.3.4',false,null,[],{}])assert.equal(grade('loop',0,[value,60,5]),null);
 assert.equal(grade('unknown',0,[1,2,3]),null);
 assert.equal(grade('pump',4,[0,0,0]),null);
 assert.equal(grade('sql',0,[99,0,1]),null);
 assert.equal(parseCaseTag('[EB-unexpected-3]'),null);
});
test('the first result survives retesting, recommendations prioritise misses',()=>{
 let stats=advance({},'logic',0,3);
 assert.equal(nextCase(stats).id,'logic');
 stats=advance(stats,'logic',1,7);
 assert.equal(nextCase(stats).id,'protection');
 assert.deepEqual(stats.logic,{first:2,best:3,marks:7,variant:1,attempts:2});
});
test('calendar omits booking details and uses UTC',()=>{
 const b={id:'private-booking',other:'NotSharedName',topic:'HiddenTopic',status:'confirmed',start:'2026-12-20T14:00:00+03:00',end:'2026-12-20T14:30:00+03:00'};
 const file=calendar(b,'https://example.test/');
 assert.match(file,/DTSTART:20261220T110000Z\r\nDTEND:20261220T113000Z/);
 assert.match(file,/TRIGGER:-PT10M/);
 for(const v of [b.id,b.other,b.topic])assert.ok(!file.includes(v));
 assert.throws(()=>calendar({...b,status:'cancelled'},'https://example.test'));
});
