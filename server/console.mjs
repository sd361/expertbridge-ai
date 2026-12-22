import {insist,clean} from './trial.mjs';

// Permissions are evaluated again in Postgres for every call. No service key.
const lists={
 overview:['all'],events:['all'],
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
