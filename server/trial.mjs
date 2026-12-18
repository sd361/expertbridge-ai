// Short-lived practice mode. Names are chosen aliases. No guest gets a Supabase identity.
import { randomUUID } from 'node:crypto';
export class Problem extends Error {
 constructor(message, status=400) {super(message);this.status=status}
}
export const insist = (ok, code='invalid', status=400) => {if (!ok) throw new Problem(code,status)};
export const clean = (s,min,max) => {
 insist(typeof s==='string' && s.trim().length>=min && s.trim().length<=max);
 return s.trim();
};
const minute=60000;
export const windowOpen = (b,time=Date.now()) => b.status==='confirmed' && time>=Date.parse(b.start)-10*minute && time<Date.parse(b.end);
export function trialStore(now=Date.now) {
 const people=new Map(), slots=new Map(), bookings=new Map();
 const free=s=>!s.withdrawn && Date.parse(s.start)>now() && ![...bookings.values()].some(b=>b.slot===s.id && b.status!=='cancelled');
 function purge() {
  for(const [k,p] of people) if (p.expires<=now()) people.delete(k);
  for(const [k,s] of slots) if (!people.has(s.host)) slots.delete(k);
  for(const [k,b] of bookings) if(!people.has(b.hostId)||!people.has(b.learner)) bookings.delete(k);
 }
 function create(name) {
  purge();
  insist(people.size<300,'busy',429);
  const p={uid:randomUUID(),trial:true,expires:now()+4*60*minute,name:clean(name,2,50),goal:'',progress:{},enrolled:[],approved:false};
  people.set(p.uid,p);
  return p.uid;
 }
 function action(uid,op,a={}) {
  purge();
  const u=people.get(uid);
  insist(u,'sign_in',401);
  const mine=b=>b.hostId===uid||b.learner===uid;
  const overlaps=(start,end)=>[...slots.values()].some(s=>
   !s.withdrawn && s.start<end && s.end>start && (s.host===uid || [...bookings.values()].some(b=>b.learner===uid&&b.slot===s.id&&b.status!=='cancelled')));
  if(op==='availability'){
   const s=slots.get(a.invite);
   return s&&free(s)&&s.host!==uid?[{id:s.id,start:s.start,end:s.end,name:uName(s.host),private:true}]:[];
  }
  if(op==='slot'){
   const t=Date.parse(a.start),e=Date.parse(a.end);
   insist(t>now() && e<=u.expires && [30,45,60].includes((e-t)/minute),'invalid_time');
   const start=new Date(t).toISOString(),end=new Date(e).toISOString();
   insist(!overlaps(start,end),'overlap',409);
   insist([...slots.values()].filter(s=>s.host===uid).length<15,'limit',429);
   const id=randomUUID();
   slots.set(id,{id,host:uid,start,end,private:true});
  }else if(op==='withdraw'){
   const s=slots.get(a.id);insist(s&&s.host===uid&&free(s),'unavailable',409);s.withdrawn=true;
  }else if(op==='book'){
   const s=slots.get(a.id);
   insist(s&&s.host!==uid&&free(s),'unavailable',409);
   insist(!overlaps(s.start,s.end),'overlap',409);
   insist([...bookings.values()].filter(b=>b.learner===uid).length<20,'limit',429);
   const id=randomUUID();
   bookings.set(id,{id,slot:s.id,hostId:s.host,learner:uid,start:s.start,end:s.end,status:'requested',topic:clean(a.topic,3,500)});
  }else if(['confirm','cancel','complete','room'].includes(op)){
   const b=bookings.get(a.id);
   insist(b&&mine(b),'forbidden',403);
   const host=b.hostId===uid;
   if(op==='room'){
    insist(windowOpen(b,now()),'outside_window',403);
    return {uid,host,expires:b.end};
   }
   if(op==='confirm'&&host&&b.status==='requested'&&Date.parse(b.end)>now()) b.status='confirmed';
   else if(op==='cancel'&&['confirmed','requested'].includes(b.status)&&Date.parse(b.start)>now()) b.status='cancelled';
   else if(op==='complete'&&host&&b.status==='confirmed'&&Date.parse(b.end)<=now()) b.status='completed';
   else throw new Problem('state',409);
  }else if(op==='goal') u.goal=clean(a.goal,0,160);
  else if(op==='enroll'){if(!u.enrolled.includes(a.course)) u.enrolled.push(a.course)}
  else if(op==='answer'){insist(u.enrolled.includes(a.course),'enroll_first');u.progress[a.lesson]=a.passed}
  else insist(op==='dashboard','sign_in',401);
  function uName(id){return people.get(id)?.name||'—'}
  return {...u,slots:[...slots.values()].filter(s=>s.host===uid&&free(s)).sort((a,b)=>a.start.localeCompare(b.start)),
   bookings:[...bookings.values()].filter(mine).map(({hostId,learner,...b})=>({...b,host:hostId===uid,other:uName(hostId===uid?learner:hostId),private:true})).sort((a,b)=>a.start.localeCompare(b.start))};
 }
 return {action,create,purge,remove:uid=>{people.delete(uid);purge()}};
}
