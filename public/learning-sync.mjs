// An account must opt in on this browser. Guest activity never crosses identities.
const topicKey=/^[a-z0-9][a-z0-9-]{0,149}$/;
const blank=topic=>({topic,rev:0,steps:0,studied:0,note:'',pin:false,edited:0});
const stepMark=x=>[x.steps,x.studied].join('/');
const noteMark=x=>[x.edited,+x.pin,+!!x.note].join('/');
const signature=x=>({rev:x.rev,steps:stepMark(x),note:noteMark(x)});
const same=(a,b)=>a.steps===b.steps&&a.studied===b.studied&&a.note===b.note&&a.pin===b.pin&&a.edited===b.edited;
const usable=r=>r&&topicKey.test(r.topic)&&Number.isSafeInteger(r.rev)&&r.rev>=0&&Number.isInteger(r.steps)&&r.steps>=0&&r.steps<=500&&typeof r.note==='string'&&r.note.length<=4000&&typeof r.pin==='boolean'&&[r.studied,r.edited].every(n=>Number.isSafeInteger(n)&&n>=0&&n<1e13);

// Three-way comparison by field group. Only retain revision metadata between runs.
export function reconcile(local,remote,meta={},decisions={}){
 const a=new Map(local.map(x=>[x.topic,x])),b=new Map(remote.map(x=>[x.topic,x]));
 const conflicts=[],push=[],resolved=[];
 for(const topic of new Set([...a.keys(),...b.keys(),...Object.keys(meta)])){
  if(!topicKey.test(topic))continue;
  const init=blank(topic),l=a.get(topic)||init,r=b.get(topic)||init;
  if(!usable(l)||!usable(r))throw Error('invalid');
  const previous=Object.hasOwn(meta,topic)?meta[topic]:null;
  const base=previous||signature(init);
  const lsteps=stepMark(l)!==base.steps,rsteps=stepMark(r)!==base.steps;
  const lnote=noteMark(l)!==base.note,rnote=noteMark(r)!==base.note;
  const pick=Object.hasOwn(decisions,topic)?decisions[topic]:null;
  const choice=pick&&pick.rev===r.rev&&same(l,pick.local)?pick.side:null;
  const stepClash=lsteps&&rsteps&&l.steps!==r.steps;
  const noteClash=lnote&&rnote&&(l.note!==r.note||l.pin!==r.pin);
  if((stepClash||noteClash)&&!choice){conflicts.push({topic,local:l,remote:r});continue}
  const steps=stepClash?(choice==='device'?l:r):lsteps?l:r;
  const note=noteClash?(choice==='device'?l:r):lnote?l:r;
  const item={topic,rev:r.rev,steps:steps.steps,studied:steps.studied,note:note.note,pin:note.pin,edited:note.edited};
  if(!same(item,r))push.push(item);
  resolved.push(item);
 }
 return {resolved,push,conflicts};
}
export function learningSync({viewer,maps,shelf,api,t,esc,btn,modal,toast,render,standalone,storage=()=>localStorage}){
 const account=()=>!standalone&&!viewer()?.trial&&viewer()?.uid||'';
 const token=uid=>'eb-sync-v1:'+uid;
 let working=false,active='',timer,status='',clashes=[],picks={},repeat=false;
 function read(uid){try{return JSON.parse(storage().getItem(token(uid)))||{}}catch{return {}}}
 function enabled(uid){return !!uid&&read(uid).enabled===true}
 function local(){
  const rows=new Map();
  for(const [topic,value] of Object.entries(maps.snapshot())){
   if(value&&topicKey.test(topic))rows.set(topic,{...blank(topic),steps:value.count,studied:value.updated});
  }
  for(const x of shelf.snapshot())if(topicKey.test(x.id))rows.set(x.id,{...(rows.get(x.id)||blank(x.id)),note:x.note,pin:x.pinned,edited:x.updated});
  return [...rows.values()];
 }
 function apply(rows){
  const steps={},notes=[];
  for(const x of rows){
   if(x.steps)steps[x.topic]={count:x.steps,updated:x.studied};
   if(x.note||x.pin)notes.push({id:x.topic,note:x.note,pinned:x.pin,updated:x.edited});
  }
  maps.adopt(steps);shelf.adopt(notes);
 }
 function mode(){
  if(!enabled(account()))return 'off';
  return working?'working':clashes.length?'conflict':status||'ready';
 }
 function panel(){
  if(standalone)return '';
  const state=mode();
  if(!account())return `<aside class="ex-sync">${t('تقدّم الزائر يبقى في هذا المتصفح. للمزامنة استخدم حساباً مؤكداً.','Guest activity stays here. Sync requires a verified account.')} ${!viewer()?btn('auth',t('دخول','Sign in'),'CircleUserRound','bare'):''}</aside>`;
  const labels={off:t('المزامنة متوقفة على هذا الجهاز','Sync is off on this device'),working:t('جارٍ التزامن…','Syncing…'),ready:t('المزامنة مفعّلة','Sync enabled'),done:t('تزامنت التغييرات','Changes synced'),pending:t('تغييرات بانتظار الاتصال','Pending changes'),failed:t('لم تكتمل المزامنة. احتفظ بهذه الصفحة وأعد المحاولة.','Sync incomplete. Keep this page open and retry.'),conflict:t('نسختان مختلفتان. اختر ما تريد حفظه.','Two versions differ. Choose which changes to keep.')};
  return `<aside class="ex-sync"><div><strong role="status">${labels[state]}</strong><small>${t('تتم مزامنة خطوات الخرائط والملاحظات والعلامات فقط. يمكنك إيقاف المزامنة على هذا الجهاز في أي وقت.','Sync covers roadmap progress, notes and bookmarks. You can turn it off here at any time.')}</small></div>
   <div class="actions">${state==='off'?btn('mirror-on',t('تفعيل المزامنة','Enable sync'),'RefreshCw','btn'):state==='working'?'':(clashes.length?btn('mirror-review',t('مقارنة النسختين','Compare versions'),'Copy','btn'):btn('mirror-run',t('مزامنة الآن','Sync now'),'RefreshCw','btn soft'))+btn('mirror-off',t('إيقاف','Turn off'),'','bare')}</div></aside>`;
 }
 function paint(){
  const block=document.querySelector('#mirror-panel');if(block)block.innerHTML=panel();
 }
 function identity(){
  const id=account();if(active===id)return;
  clearTimeout(timer);active=id;status='';clashes=[];picks={};
  if(enabled(id))schedule(300);
 }
 function schedule(delay=900){
  const uid=account();if(!enabled(uid))return;
  status='pending';clearTimeout(timer);timer=setTimeout(()=>{if(account()===uid)void run(false)},delay);
 }
 async function run(explicit=false){
  const uid=account();if(!enabled(uid))return;
  if(working){repeat=true;return}
  working=true;paint();
  const valid=()=>account()===uid&&enabled(uid);
  const ask=(op,payload={})=>api('study',{viewer:uid,op,payload});
  try{
   const remote=await ask('read');
   if(!valid())return;
   if(maps.temporary()||shelf.temporary())throw Error("storage");
   if(!Array.isArray(remote.rows))throw Error('invalid');
   const starting=storage().getItem(token(uid));
   const before=local(),plan=reconcile(before,remote.rows,read(uid).meta,picks);
   clashes=plan.conflicts;
   let completed=new Map();
   for(let i=0;i<plan.push.length;i+=6){
    if(!valid())return;
    const reply=await ask('write',{rows:plan.push.slice(i,i+6)});
    for(const r of reply.rows)completed.set(r.topic,r.rev);
   }
   if(!valid())return;
   if(starting!==storage().getItem(token(uid))||JSON.stringify(before)!==JSON.stringify(local())){repeat=true;return}
   const meta={...(read(uid).meta||{})};
   for(const x of plan.resolved)meta[x.topic]=signature({...x,rev:completed.get(x.topic)||x.rev});
   const merged=[...plan.resolved,...clashes.map(c=>c.local)];
   const changed=merged.some(x=>!same(x,before.find(b=>b.topic===x.topic)||blank(x.topic)));
   if(changed)apply(merged);
   if(maps.temporary()||shelf.temporary())throw Error('storage');
   storage().setItem(token(uid),JSON.stringify({enabled:true,meta}));
   picks={};status='done';
   if((changed||explicit)&&['#saved','#home','','#academy'].includes(location.hash)&&!document.querySelector('dialog[open],input:focus,textarea:focus'))await render();
   if(clashes.length&&explicit)review();
  }catch(e){
   if(valid()){status='failed';if(e.message==='stale_report'&&!explicit)toast(t('وصل تعديل أحدث. راجع مكتبتي.','Newer changes found. Check My library.'))}
  }finally{
   working=false;paint();if(repeat){repeat=false;schedule()}
  }
 }
 function review(){
  const c=clashes[0];if(!c||!enabled(account()))return;
  const title=maps.topics().find(m=>m.id===c.topic)?.title||c.topic;
  const part=(x,k,label)=>`<section class="ex-compare"><strong>${label}</strong><p>${t('خطوات','Steps')} ${x.steps} · ${x.pin?t('محفوظ','Bookmarked'):t('بلا علامة','No bookmark')}</p><p dir="auto">${esc(x.note||'—')}</p>${btn('mirror-choose',t('اعتماد هذه النسخة','Keep this version'),'Check','btn soft',k)}</section>`;
  modal(t('تعارض التعديلات','Sync conflict'),`<h3>${esc(title)}</h3><p>${t('اختيارك يخص الحقول المتعارضة فقط. انسخ أي نص تحتاجه قبل المتابعة.','Your choice applies to conflicting fields. Copy any text you need first.')}</p>${part(c.local,'device',t('هذا الجهاز','This device'))}${part(c.remote,'cloud',t('الحساب','Account'))}`);
 }
 async function act(action,id){
  const uid=account();if(!uid||uid!==active||working)return;
  if(action==='mirror-review')return review();
  if(action==='mirror-choose'){
   const c=clashes[0];if(!c||!['device','cloud'].includes(id))return;
   picks[c.topic]={side:id,local:c.local,rev:c.remote.rev};
   document.getElementById('dialog').close();return run(true);
  }
  if(action==='mirror-on'){
   if(!confirm(t('رفع تقدّم خرائط هذا الحساب وعلاماته وملاحظاته الحالية إلى حسابك ومزامنة أي تعديلات لاحقة من هذا الجهاز؟ لا تضع بيانات عمل سرّية.','Upload this account’s roadmap progress, existing notes and bookmarks and sync future edits on this device? Omit confidential data.')))return;
   try{storage().setItem(token(uid),JSON.stringify({...read(uid),enabled:true}))}catch{return toast(t('المتصفح يمنع الحفظ.','Storage is blocked.'))}
  }
  if(action==='mirror-off'){
   storage().setItem(token(uid),JSON.stringify({...read(uid),enabled:false}));
   clearTimeout(timer);clashes=[];picks={};status='';paint();return toast(t('توقفت المزامنة على هذا الجهاز. بقيت النسخ المحفوظة.','Sync stopped on this device. Saved copies remain.'));
  }
  return run(true);
 }
 function external(){
  // A sibling tab changed shared storage. Reflect its state without sending
  // another automatic write back, or interrupting the current draft.
  picks={};clashes=[];status='';paint();
  if(location.hash==='#saved'&&!document.querySelector('dialog[open],textarea:focus,input:focus'))void render();
 }
 function reset(){
  const uid=account();clearTimeout(timer);picks={};clashes=[];status='';
  if(uid&&enabled(uid))storage().removeItem(token(uid));
 }
 return {identity,schedule,run,act,panel,external,reset,enabled:()=>enabled(account())};
}
