import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum,sections,correct} from '../public/mastery.mjs';
import {matches,routeMap,progressBook,roadmaps,skillDomains,skillReport} from '../public/roadmaps.mjs';
import {context} from '../public/consultations.mjs';
import {pathList} from '../public/phases.mjs';
import {notes} from '../public/academy.mjs';
import {topics} from '../public/project-course.mjs';
import {tools} from '../public/controls.mjs';
import {courses,unitKey} from '../public/lessons.mjs';
import {areas} from '../public/practice.mjs';
import {equipment} from '../public/fieldwise/equipment.mjs';
import {readFileSync} from 'node:fs';
const english=curriculum(true),arabic=curriculum(false);
const byID=new Map(english.map(x=>[x.id,x]));
const arByID=new Map(arabic.map(x=>[x.id,x]));
const at=id=>byID.get(id);
const memory=()=>{
 const values=new Map();
 return {getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value)};
};
test('roadmaps cover every topic, calculator, course unit, case, asset and report field',()=>{
 const expected=[
  ...pathList.map(s=>s.path.replaceAll('/','-')),...topics.map(x=>'mg-'+x.id),...tools.map(x=>'tool-'+x.id),
  ...courses.flatMap(c=>c.units.map((_,i)=>'lesson-'+unitKey(c,i))),...notes.map(n=>'note-'+n.id),
  ...areas.map(a=>'practice-'+a.id),...areas.slice(0,6).map(a=>'field-'+a.id),
  ...equipment.flatMap(k=>['kit-'+k.id,...k.tests.map((_,i)=>'kit-'+k.id+'-'+i)]),'register','reports'
 ];
 assert.equal(english.length,expected.length);
 assert.deepEqual(new Set(expected),new Set(byID.keys()));
 assert.deepEqual([...arByID.keys()],[...byID.keys()]);
 for(const a of areas){
  const p=at('practice-'+a.id);
  assert.deepEqual(p.steps.map(s=>s.route),[0,1,2,3].map(i=>'lab/'+a.id+'/'+i));
  assert.equal(routeMap(['review',a.id]),p.id);
 }
 for(const branch of pathList.slice(0,12)){
  const list=pathList.filter(s=>s.branch===branch.branch||s.branch.id===branch.branch.id).map(s=>at(routeMap(['stage',...s.path.split('/')])));
  assert.equal(list[0].next,list[1].id);
  assert.equal(list[1].next,list[2].id);
 }
});
test('each roadmap has a relevant question context, a valid source, activities and bilingual checks',()=>{
 for(const all of [english,arabic]){
  const en=all===english;
  assert.equal(new Set(all.map(m=>m.check.ask)).size,all.length);
  for(const m of all){
   assert.match(m.id,/^[a-z0-9-]+$/);
   assert.ok(Object.hasOwn(sections((a,b)=>en?b:a),m.group));
   assert.ok(context(...m.mentor.split('/').slice(1),en),m.id);
   assert.ok(m.title&&m.series&&m.goal,m.id);
   assert.doesNotMatch(JSON.stringify(m),/undefined|\[object Object\]|\bNaN\b/);
   assert.ok(m.steps.length>=3&&m.steps.every(s=>s.title&&s.body),m.id);
   assert.ok(m.steps.some(s=>s.route));
   assert.ok(m.check.ask&&m.check.why);
   assert.equal(m.check.answer,at(m.id).check.answer);
   assert.ok(correct(m.check,m.check.answer));
   assert.ok(!correct(m.check,m.check.options?1-m.check.answer:m.check.answer+1));
   for(const invalid of [null,'',' ',NaN,'1e2','%','0x10'])assert.ok(!correct(m.check,invalid));
   for(const key of [m.next,...m.related].filter(Boolean)){
    assert.notEqual(m.id,key);
    assert.ok(at(key),m.id+' to '+key);
   }
   if(m.group!=='equipment')assert.equal(routeMap(m.source.split('/')),m.id);
   for(const path of [m.source,...m.steps.map(s=>s.route)].filter(Boolean)){
    const a=path.split('/');
    assert.ok(at(a[0]==='roadmap'?a[1]:routeMap(a)),path);
   }
  }
 }
});
test('Arabic and English text search, variants and decimal notation work across locales',()=>{
 const p=at('commissioning-electrical-pms');
 assert.ok(matches(p,'PMS commissioning'));
 assert.ok(matches(p,'الكهرباء'));
 assert.ok(!matches(p,'PMS construction'));
 assert.ok(matches(arByID.get('mg-resources'),'raci'));
 assert.ok(matches(at('construction-electrical-relay'),'ريليه'));
 assert.ok(correct(at('tool-earned').check,'٠٫٨'));
 assert.ok(correct(at('tool-earned').check,'۰,۸'));
 assert.ok(!correct(at('tool-earned').check,'٨٠'));
});
test('the check is locked until each step is acknowledged, with retry, review and reset',()=>{
 const db=memory(),m=at('mg-evaluate');
 let time=100,viewer=null;
 const open=()=>progressBook(()=>viewer,()=>db,()=>time);
 let book=open();
 assert.equal(book.check(m,84),false);
 assert.equal(book.advance(m,2),false);
 assert.equal(book.advance(m,0),true);
 assert.equal(book.advance(m,0),false);
 book=open();
 assert.equal(book.state(arByID.get(m.id)).count,1);
 viewer={uid:'user1'};assert.equal(book.state(m).count,0);
 book.advance(m,0);book.advance(m,1);
 viewer={uid:'user2'};assert.equal(book.state(m).count,0);
 viewer={uid:'user1'};assert.equal(book.state(m).count,2);
 assert.ok(book.advance(m,2));
 assert.equal(book.advance(m,3),false);
 assert.equal(book.check(m,'80'),false);
 assert.equal(book.state(m).passed,false);
 assert.ok(book.check(m,'٨٤'));
 assert.equal(book.state(m).due,false);
 time+=7*86400000;
 assert.ok(open().state(m).due);
 book.rewind(m,3);
 assert.ok(book.check(m,'84'));
 assert.equal(book.state(m).due,false);
 assert.ok(book.state(m).passed);
 book.rewind(m,0);
 assert.equal(open().state(m).count,0);
 viewer=null;
 assert.equal(book.state(m).count,1);
 book.clear();assert.equal(open().state(m).count,0);
});
test('unavailable storage and damaged progress cannot unlock checks or leak between profiles',()=>{
 const m=at('lesson-sql-1');
 let who=null;
 const bad=progressBook(()=>who,()=>{throw Error('no storage')});
 assert.ok(bad.temporary());
 bad.advance(m,0);
 who={uid:'other'};assert.equal(bad.state(m).count,0);
 who=null;assert.equal(bad.state(m).count,1);
 for(const value of ['{','null','[]','"bad"',JSON.stringify({[m.id]:{count:99}})]){
  const book=progressBook(()=>null,()=>({getItem:()=>value}));
  assert.equal(book.state(m).count,0);
 }
});
test('every roadmap renders in both languages with activity links and offline-safe mentor controls',()=>{
 for(const en of [true,false])for(const standalone of [false,true]){
  const t=(a,b)=>en?b:a;
  const ui=roadmaps({t,esc:s=>String(s??''),english:()=>en,standalone,viewer:()=>null,missing:()=>'-',
   btn:act=>'<button data-act="'+act+'"></button>',link:(url,text)=>'<a href="#'+url+'">'+text+'</a>'});
  assert.equal(ui.detail('__proto__'),'-');
  assert.equal(ui.hub('constructor'),'-');
  const hub=ui.hub();
  assert.equal(hub.match(/class="rm-card"/g)?.length,english.length);
  assert.equal(ui.hub('commissioning-electrical').match(/class="rm-card"/g)?.length,4);
  for(const m of en?english:arabic){
   const html=ui.detail(m.id);
   assert.ok(html.includes(m.title)&&html.includes('"#'+m.source+'"'));
   assert.equal(html.includes('"#'+m.mentor+'"'),!standalone);
   assert.equal(html.includes('data-form="map-check"'),false);
   assert.match(html,/data-act="map-step"/);
   if(m.group!=='equipment')assert.ok(ui.banner(m.source.split('/')).includes('#roadmap/'+m.id));
  }
 }
 const shell=readFileSync(new URL('../public/service.mjs',import.meta.url),'utf8');
 for(const file of ['master-checks.mjs','mastery.mjs','roadmaps.mjs','roadmaps.css'])assert.ok(shell.includes("'/"+file+"'"));
});

test('skills assessment scores 12 distinct curriculum questions without altering roadmap progress',()=>{
 const c={byId:byID}; const ids=skillDomains.flatMap(r=>r[3]);
 assert.equal(new Set(ids).size,12);
 const correctAnswers=new Map(ids.map(id=>[id,String(byID.get(id).check.answer)]));
 const full=skillReport(c,correctAnswers);
 assert.equal(full.earned,12);assert.equal(full.answered,12);
 assert.deepEqual(full.rows.map(r=>r.earned),[3,3,3,3]);
 const empty=skillReport(c,new Map());assert.equal(empty.earned,0);assert.equal(empty.answered,0);
 correctAnswers.set(ids[0],String(1-byID.get(ids[0]).check.answer));
 const partial=skillReport(c,correctAnswers);assert.equal(partial.earned,11);
 assert.equal(partial.rows[0].questions[0].passed,false);
 assert.equal(skillReport({byId:arByID},correctAnswers).earned,11);
});

test('skills assessment has a reachable bilingual page with all questions and no answer key',()=>{
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 for(const en of [false,true]){
  const maps=roadmaps({t:(a,b)=>en?b:a,esc,btn:()=>'',link:(route,title)=>'<a href="#'+route+'">'+title+'</a>',english:()=>en,viewer:()=>null,standalone:false,missing:()=>''});
  assert.match(maps.hub(),/#roadmaps\/skills/);
  const html=maps.hub('skills');
  assert.match(html,/data-form="map-skills"/);
  for(const [, , , ids] of skillDomains)for(const id of ids)assert.ok(html.includes('name="'+id+'"'),id);
  assert.doesNotMatch(html,/rm-skill-answer/);
 }
});
