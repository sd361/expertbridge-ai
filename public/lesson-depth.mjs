import {managementDepth} from './management-academy.mjs';
import {generatorDepth} from './generator-protection.mjs';
// Expanded bilingual engineering teaching, preserving existing topic and node IDs.
import {construction} from './lesson-depth-construction.mjs';
import {management} from './lesson-depth-management.mjs';
import {equipment,toolsNotes,reports,register,equipmentOverview} from './lesson-depth-equipment.mjs';
import {lesson,math} from './lesson-depth-basics.mjs';
import {field,practicePrinciples,readiness} from './lesson-depth-field.mjs';
import {specialist} from './lesson-depth-specialist.mjs';
import {pmsCases} from './lesson-depth-pms.mjs';
import {turbineCases} from './lesson-depth-turbine.mjs';
import {phaseExamples} from './lesson-depth-phases.mjs';
import {makeCase} from './practice.mjs';
export function lessonDepth(m,i,en=false){
 const id=m.id,lang=+!!en;
 if(m.generatorStudy)return generatorDepth(m,i,en);
 if(m.managementStudy)return managementDepth(m,i,en);
 if(id.startsWith('ready-'))return readiness[id.slice(6)]?.[0]?.[lang];
 if(i<0||i>=m.steps.length)return '';
 let row;
 if(m.constructionGuide)row=construction[id.split('-site-').at(-1)]?.[i];
 else if(m.pmsStudy)row=pmsCases[id.split('-study-').at(-1)]?.[i];
 else if(m.turbineStudy)row=turbineCases[id.split('-study-').at(-1)]?.[i];
 else if(m.advanced){
  const key=Object.keys(specialist).find(k=>id.endsWith('-'+k));row=specialist[key]?.[i];
 }else if(m.group==='engineering')row=phaseExamples[id.split('-').at(-1)]?.[['construction','commissioning','operation'].indexOf(id.split('-')[0])]?.[i];
 else if(m.group==='management')row=management[id.slice(3)]?.[i];
 else if(id==='register')row=register[i];
 else if(id==='reports')row=reports[i];
 else if(m.group==='tools')row=toolsNotes[id.slice(5)]?.[i];
 else if(m.group==='lessons')row=lesson[id.slice(7)]?.[i];
 else if(m.group==='library')row=math[id.slice(5)]?.[i];
 else if(m.group==='field')row=field[id.slice(6)]?.[i];
 else if(m.group==='equipment'){
  const [,key,part]=id.split('-');row=part===undefined?equipmentOverview[key]?.[i]:equipment[key]?.[+part]?.[i];
 }else if(m.group==='practice'){
  const key=id.slice(9),c=makeCase(key,i,!!en),principle=practicePrinciples[key]?.[0]?.[lang];
  if(c&&principle){
   const heading=en?'Worked practice case (fictional)':'حل الحالة التدريبية بالتفسير (افتراضي)';
   const values=c.stats.map(([label,value])=>label+': '+value).join(' · ');
   const explanations=c.steps.map(s=>s.name+' — '+s.why).join('\n\n');
   return [principle,heading+': '+values,explanations].join('\n\n');
  }
 }
 return row?.[lang]||'';
}
