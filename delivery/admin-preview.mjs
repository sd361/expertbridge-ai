// Isolated walkthrough for the owner-only Site. No API, credentials, cookies or persistence.
import {operatorConsole} from '../public/console.mjs';
import {I} from '../public/icons.mjs';
const $=s=>document.querySelector(s),dialog=$('dialog');
let en=false,store,busy=false,timer;
const t=(ar,eng)=>en?eng:ar;
const esc=value=>String(value??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const btn=(act,text,icon='',css='btn',id='')=>`<button class="${css}" type="button" data-act="${act}" data-id="${esc(id)}">${icon?I(icon,17):''}${text}</button>`;
const link=(path,text,icon='',css='btn')=>`<a href="#${path}" class="${css}">${icon?I(icon,17):''}${text}</a>`;
const modal=(title,content)=>{
 dialog.innerHTML=`<div class="row"><h2 id="dialogTitle">${title}</h2>${btn('close',t('إغلاق','Close'),'X','bare')}</div>${content}`;
 dialog.showModal();
};
function toast(msg){
 const n=$('#toast');n.textContent=msg;n.hidden=false;
 clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,2700);
}
const stamp=(i=0)=>new Date(Date.now()+i*86400000).toISOString();
function seed(){
 const offsets=[1,2,3,4,5,6,7,3,4,5];
 const names=['Sam','Aya','Omar','Nour','Zaid','Ali','Lina','Maya','Noah','Tara'];
 store={
  members:names.map((name,i)=>({id:'sample-'+i,name,created:stamp(-offsets[i]+1),email:name.toLowerCase()+'@example.invalid',
    role:i===0?'owner':i===7?'suspended':i===8?'reviewer':'member',verified:i!==9,expert:i===3})),
  applications:[
   {name:'Aya',category:'electrical',status:'submitted',qualifications:'خبرة تدريبية في معايرة أجهزة القياس وقراءة مخططات الإشارات.\nInstrument calibration and signal diagrams.'},
   {name:'Omar',category:'protection',status:'reviewing',qualifications:'أقدّم تمارين في حماية المغذيات وقراءة مخططات الريليه.\nFeeder protection and relay diagrams.'},
   {name:'Nour',category:'contracts',status:'approved',listed:true,qualifications:'دروس في مراجعة نطاق العمل وتحليل العروض.\nTender evaluation and scope reviews.'}
  ].map((a,i)=>({...a,id:'demo-app-'+i,created:stamp(-i),verified:true})),
  bookings:['confirmed','requested','completed'].map((status,i)=>({id:'demo-visit-'+i,learner:names[4+i],mentor:'Nour',start:stamp(i===2?-3:i+1),status,cancellable:i!==2,private:i===1})),
  events:[{operation:'activate',created:stamp(-12),actor:'Sam',target:'sample-0',outcome:'owner',id:1}]
 };
}
seed();
const account={uid:'sample-0',staff:'owner'};
async function simulate(_,a){
 const {op,query='',filter}=a, {members,applications,bookings,events}=store;
 if(op==='overview'){
   const offsets=[1,2,3,4,5,6,7,3,4,5];
  const days=Array.from({length:7},(_,i)=>({date:stamp(i-6).slice(0,10),count:offsets.filter(d=>d===7-i).length}));
  return {members:members.length,verified:members.filter(x=>x.verified).length,
   paused:members.filter(x=>x.role==='suspended').length,experts:applications.filter(x=>x.listed).length,
   pending:applications.filter(x=>['submitted','reviewing'].includes(x.status)).length,
   upcoming:bookings.filter(x=>x.cancellable).length,completed:bookings.filter(x=>x.status==='completed').length,
   enrolled:7,days,courses:[
    ['إشارات القياس','Instrument signals',7],['مقارنة العروض','Bid comparison',5],['تسليم الوردية','Shift handover',3],['تحليل الأعطال','Fault analysis',4]
   ].map(([title_ar,title_en,learners])=>({title_ar,title_en,learners}))};
 }
 if(['members','applications','bookings','events'].includes(op)){
  const rows=store[op].filter(row=>{
   const found=[row.name,row.email,row.learner,row.mentor,row.category].filter(Boolean).join(' ').toLowerCase().includes(query.toLowerCase());
   return found&&(filter==='all'||filter===row.status||filter===row.role||filter==='unverified'&&!row.verified||
    filter==='expert'&&row.expert||filter==='pending'&&['submitted','reviewing'].includes(row.status)||filter==='upcoming'&&row.cancellable);
  });
  return {rows:rows.slice(a.page*20,a.page*20+20),more:rows.length>(a.page+1)*20};
 }
 const row=[...members,...applications,...bookings].find(x=>x.id===a.id);
 if(!row||!a.id.startsWith('demo-')&&!a.id.startsWith('sample-'))throw Error('invalid');
 const outcome={suspend:'suspended',resume:'member',appoint:'reviewer',remove:'member',review:'reviewing',reopen:'reviewing',approve:'approved',decline:'rejected',cancel:'cancelled',hide:'hidden',list:'listed'}[op];
 let prior=row.role||row.status;
 if(row.role){
  row.role=outcome;
  const app=applications.find(x=>x.name===row.name);
  if(app){app.paused=op==='suspend';if(app.paused)app.listed=false}
 }else if(op==='list'||op==='hide'){prior=row.listed?'listed':'hidden';row.listed=op==='list'}
 else{
  row.status=outcome;
  if(op==='approve'){row.listed=true;members.find(x=>x.name===row.name).expert=true}
  if(op==='cancel')row.cancellable=false;
 }
 events.unshift({id:events.length+1,actor:'Sam',target:a.id,created:stamp(),operation:op,prior,outcome});
 return {ok:true,outcome};
}
const cat=id=>({electrical:t('أجهزة القياس','Instrumentation'),protection:t('الحماية الكهربائية','Protection'),contracts:t('العقود','Contracts')})[id];
const ops=operatorConsole({t,esc,btn,link,cat,modal,toast,viewer:()=>account,api:simulate,render,missing:()=>link('admin',t('الرئيسية','Overview')),preview:true});
async function render(){
 dialog.close();
 document.documentElement.lang=t('ar','en');document.documentElement.dir=t('rtl','ltr');
 document.title=t('معاينة إدارة المنصة','Admin preview')+' | ExpertBridge';
 $('#preview').innerHTML=`<div class="op-preview-head">
 <a href="#admin" dir="ltr"><img src="/mark.svg" width="34" height="34" alt="">ExpertBridge</a>
 <div class="op-actions">${btn('reset',t('بدء من جديد','Reset demo'),'RefreshCw','btn soft')}${btn('lang',t('EN','عربي'),'Globe','btn plain')}</div></div>
 <div class="preview-banner">${I('Info',19)}${t('معاينة تفاعلية ببيانات خيالية. جرّب إدارة الحسابات والطلبات هنا، ما يتغيّر أي حساب حقيقي.','Interactive demo with fictional data. Try managing accounts and applications. No real accounts are affected.')}</div>`;
 $('#main').innerHTML=await ops.route(location.hash.split('/')[1]);
}
async function safe(fn){
 if(busy)return;
 busy=true;
 try{await fn()}catch{toast(t('تعذّر تنفيذ العملية. ابدأ المعاينة من جديد.','Unable to finish. Reset the demo.'))}finally{busy=false}
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return;
 const {act,id}=b.dataset;
 if(act==='close')return dialog.close();
 if(act==='reset'){seed();ops.forget();history.replaceState(null,'','#admin');return render()}
 if(act==='lang'){en=!en;return render()}
 safe(()=>ops.act(act,id));
});
document.addEventListener('submit',e=>{e.preventDefault();safe(()=>ops.submit(e.target))});
window.addEventListener('hashchange',render);
await render();
