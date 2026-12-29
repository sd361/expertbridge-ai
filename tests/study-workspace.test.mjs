import test from 'node:test';
import assert from 'node:assert/strict';
import {curriculum} from '../public/mastery.mjs';
import {roadmaps} from '../public/roadmaps.mjs';
import {primerFor} from '../public/learning-primers.mjs';
import {visualFor,learningVisual} from '../public/learning-visuals.mjs';
const mk=en=>roadmaps({t:(a,b)=>en?b:a,english:()=>en,viewer:()=>null,link:(r,s)=>'<a href="#'+r+'">'+s+'</a>',btn:(act,txt,icon,css,id)=>'<button data-act="'+act+'" data-id="'+(id??'')+'">'+txt+'</button>',esc:String,missing:()=>'DENIED'});
test('every map has a topic heading, separate path and reading workspace and correctly ordered explanation, practice and sources',()=>{
 for(const en of [false,true]){
  const ui=mk(en);
  for(const m of curriculum(en)){
   const h=ui.detail(m.id);
   assert.ok(h.includes('study-topic-header')&&h.includes('study-workspace')&&h.includes('study-spine'),m.id);
   for(const [idx,part] of ['reading','practice','sources'].entries()){
    assert.ok(h.includes('data-id="'+part+'-0"'),m.id+' '+part);
    assert.ok(h.includes('id="study-'+part+'-0"'),m.id+' '+part);
   }
   assert.ok(h.indexOf('id="study-reading-0"')<h.indexOf('id="study-practice-0"'));
   assert.ok(h.indexOf('id="study-practice-0"')<h.indexOf('id="study-sources-0"'));
   assert.equal((h.match(/class="rm-graph-node /g)||[]).length,m.steps.length+1);
  }
 }
});
test('explanatory visuals and plain-language primers are bilingual, meaningful and never override an owner edition',()=>{
 let visuals=0,primers=0;
 for(const m of curriculum(true))for(const [i] of m.steps.entries()){
  const v=visualFor(m,i);
  if(v){visuals++;assert.ok(learningVisual(m,i,true,String).includes(v.title[1]));assert.ok(learningVisual(m,i,false,String).includes(v.title[0]));}
  if(primerFor(m,i,true)){primers++;assert.ok(primerFor(m,i,false).length>100);assert.equal(primerFor({...m,edited:{}},i,true),'');}
 }
 assert.ok(visuals>=145);assert.ok(primers>=20);
 const ui=mk(true),html=ui.detail('operation-electrical-pms-study-power');
 assert.ok(html.includes('80 ÷ 100 = 0.8')&&html.includes('Think of a generator'));
});
test('reading comes first and practice and bibliography are initially hidden, preserving their content',()=>{
 for(const en of [false,true])for(const m of curriculum(en)){
  const h=mk(en).detail(m.id);
  assert.match(h,/data-pane="reading"\s*>/);
  assert.match(h,/data-pane="practice" hidden>/);
  assert.match(h,/data-pane="sources" hidden>/);
  assert.match(h,/class="reader-index-toggle"/);
  assert.match(h,/aria-controls="reader-pane-reading-0"/);
 }
});
