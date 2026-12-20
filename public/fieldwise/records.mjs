import {fromPath} from '../phases.mjs';
import {equipment,kitFor} from './equipment.mjs';
import {track,recommend,analyze} from './model.mjs';
export const states=['Recorded','Not tested','Needs review'];
export const limits={project:100,tag:80,equipment:120,location:100,engineer:90,notes:2200,reference:160,date:10};
export const tests=equipment[0].tests;
export function blank(id='logic'){
 const d=new Date();
 return {track:track(id)?.id||'logic',tag:'',project:'',equipment:'',date:new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10),location:'',engineer:'',notes:'',reference:'',status:'Draft',values:['','','',''],statuses:Array(4).fill('Not tested'),readings:[],example:false};
}
const validText=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(s);
const four=(a,ok)=>Array.isArray(a)&&a.length===4&&Array.from(a).every(ok);
export function normalize(body){
 if(!body||!track(body.track)||!['Draft','Completed'].includes(body.status))return null;
 const obj={track:body.track,status:body.status,example:body.example===true};
 if(body.section!==undefined){
  const scope=fromPath(body.section);
  if(!scope||scope.area!==body.track)return null;
  obj.section=scope.path;
  if(body.kit!==undefined){
   if(scope.branch.id!=='lab'||!kitFor(body.kit))return null;
   obj.kit=body.kit;
  }
 }else if(body.kit!==undefined)return null;
 for(const [key,n] of Object.entries(limits)){
  if(!validText(body[key],n))return null;
  obj[key]=body[key].trim();
 }
 if(!obj.tag||!/^\d{4}-\d{2}-\d{2}$/.test(obj.date)||!Number.isFinite(Date.parse(obj.date))||new Date(obj.date).toISOString().slice(0,10)!==obj.date)return null;
 if(!four(body.values,s=>validText(s,110))||!four(body.statuses,s=>states.includes(s)))return null;
 if(!Array.isArray(body.readings))return null;
 if(body.readings.length){
  if(!four(body.readings,s=>validText(s,32))||!analyze(obj.track,body.readings)?.metrics)return null;
 }
 return {...obj,readings:[...body.readings],values:[...body.values],statuses:[...body.statuses]};
}
export function unpack(text){
 // Import as independent drafts. IDs, revision, permissions and account are never taken from a file.
 if(typeof text!=='string'||text.length>1500000)return [];
 try{
  const payload=JSON.parse(text);
  const arr=Array.isArray(payload)?payload:payload?.format==='fieldwise-v2'?payload.reports:[payload];
  if(!Array.isArray(arr)||!arr.length||arr.length>100)return [];
  const out=arr.map(a=>{
   if(!a||typeof a!=='object')return null;
   const legacy=!Object.hasOwn(a,'track');
   const record=normalize(legacy?{...blank('protection'),...a,track:recommend(a.notes+' '+a.equipment)[0]||'protection',readings:[],example:false}:a);
   if(record)record.status='Draft';
   return record;
  });
  return out.every(Boolean)?out:[];
 }catch{return []}
}
export function pack(reports){
 const rows=reports.map(normalize);
 if(!rows.length||!rows.every(Boolean))throw Error('invalid');
 return JSON.stringify({format:'fieldwise-v2',reports:rows},null,2);
}
export function payload(a){
 if(a?.op==='list')return {};
 if(!['get','save','delete'].includes(a?.op)||typeof a.id!=='string'||!/^([a-f0-9]{8}-)([a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(a.id))return null;
 if(a.op==='get')return {id:a.id};
 if(!Number.isSafeInteger(a.revision)||a.revision<0||a.revision>2147483646)return null;
 const result={id:a.id,revision:a.revision};
 if(a.op==='delete')return a.revision?result:null;
 const doc=normalize(a.body);
 return doc&&JSON.stringify(doc).length<10000?{...result,body:doc}:null;
}
