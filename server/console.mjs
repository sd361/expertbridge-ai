import {releasePlatforms,releaseStages,validReleaseLink} from '../public/release-model.mjs';
import {infraRequest} from './infrastructure.mjs';
import {insist,clean} from './trial.mjs';

// Owner is the single confirmed database-owned account. Check live identity
// before calling any management function; never trust submitted role or email.
export function requireOwner(viewer,uid){
 insist(typeof uid==='string'&&viewer?.uid===uid&&viewer.staff==='owner'&&!viewer.trial,'staff_only',403);
}
// Permissions are evaluated again in Postgres for every call. No service key.
const lists={
 releases:['all'],infrastructure:['all'],overview:['all'],events:['all'],content:['all'],ai:['all'],subscriptions:['all'],analytics:['all'],settings:['all'],
 members:['all','member','owner','reviewer','suspended','unverified','expert'],
 applications:['all','pending','submitted','reviewing','approved','rejected'],
 bookings:['all','upcoming','requested','confirmed','cancelled','completed']
};
const transitions={
 suspend:['member'],resume:['suspended'],appoint:['member'],remove:['reviewer'],
 review:['submitted'],approve:['reviewing'],decline:['submitted','reviewing'],
 reopen:['rejected'],hide:['approved'],list:['approved'],cancel:['requested','confirmed']
};
export function operatorRequest(a,uid){
 insist(a.viewer===uid&&typeof uid==='string','staff_only',403);
 const {op}=a;
 insist(typeof op==='string');
 const args={viewer:uid};
 if(Object.hasOwn(lists,op)){
  const {filter='all',page=0,query=''}=a;
  insist(lists[op].includes(filter)&&typeof query==='string'&&query.length<=80&&Number.isInteger(page)&&page>=0&&page<=5000);
  Object.assign(args,{filter,page,query:query.trim()});
 }else if(op==='save_release'){
  insist(releasePlatforms.includes(a.platform)&&releaseStages.includes(a.stage));
  insist(typeof a.version==='string'&&/^\d{1,4}(?:\.\d{1,4}){2}$/.test(a.version));
  insist(validReleaseLink(a.download_url)||a.stage==='draft'&&a.download_url==='');
  for(const k of ['notes_ar','notes_en'])insist(typeof a[k]==='string'&&a[k].length<=300);
  Object.assign(args,{platform:a.platform,stage:a.stage,version:a.version,download_url:a.download_url,notes_ar:a.notes_ar,notes_en:a.notes_en});
 }else if(['save_infra' ,'rollback_infra','backup_infra','restore_infra','probe_infra'].includes(op)){
  infraRequest(a,args);
 }else if(['save_content','save_ai','save_settings','save_plan','assign_plan'].includes(op)){
  const str=(k,max,min=0)=>{insist(typeof a[k]==='string'&&a[k].length>=min&&a[k].length<=max);args[k]=a[k].trim();insist(args[k].length>=min)};
  const bool=k=>{insist(typeof a[k]==='boolean');args[k]=a[k]};
  const number=(k,min,max)=>{insist(Number.isInteger(a[k])&&a[k]>=min&&a[k]<=max);args[k]=a[k]};
  const choice=(k,vals)=>{insist(vals.includes(a[k]));args[k]=a[k]};
  const id=()=>{insist(typeof a.id==='string'&&/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/.test(a.id));args.id=a.id};
  if(op==='save_content'){
   if(a.id!==undefined)id();
   choice('kind',['guide','course','quiz']);choice('category',['construction','commissioning','operation','management']);
   for(const k of ['title_ar','title_en'])str(k,120,1);
   for(const k of ['body_ar','body_en'])str(k,4000,1);
   bool('published');
  }else if(op==='save_ai'){bool('cloud_ai');bool('personal_ai');number('daily_limit',1,1000)}
  else if(op==='save_settings'){str('announcement_ar',500);str('announcement_en',500)}
  else{
   choice('code',['free','pro','team']);
   if(op==='assign_plan')id();else{number('price_iqd',0,100000000);bool('available');insist(a.code!=='free'||a.price_iqd===0&&a.available)}
  }
 }else{
  insist(Object.hasOwn(transitions,op)&&transitions[op].includes(a.expected));
  insist(typeof a.id==='string'&&/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/.test(a.id));
  Object.assign(args,{id:a.id,expected:a.expected});
  if(op==='approve'){
   insist(a.consent===true);
   Object.assign(args,{display:clean(a.display,2,60),ar:clean(a.ar,3,100),en:clean(a.en,3,100),consent:true});
   for(const k of ['display','ar','en'])insist(!/[<>\x00-\x1f@]/.test(args[k]));
  }
 }
 return {op,args};
}
