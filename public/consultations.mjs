import {findNote} from './academy.mjs';
import {findTopic} from './project-course.mjs';
import {fromPath,pathName,isPhase} from './phases.mjs';
import {kitFor,kitArea} from './fieldwise/equipment.mjs';
import {areas,findArea,makeCase} from './practice.mjs';
import {lookup} from './lessons.mjs';
import {tests} from './fieldwise/records.mjs';
import {spec} from './fieldwise/model.mjs';
import {I} from './icons.mjs';

export function context(id,number,mode,en=false){
 const t=(a,b)=>en?b:a;
 const area=findArea(id),variant=Number(number);
 if(!area||!Number.isInteger(variant)||variant<0||variant>3)return null;
 const base={area:id,variant,kind:mode,category:area.category,label:area.label[+en]};
 if(typeof mode==='string'&&mode.startsWith('stage-')){
  const [,phase,dept,branch,origin,asset,extra]=mode.split('-');
  const scope=fromPath([phase,dept,branch].join('/'));
  const kit=kitFor(asset);
  if(!scope||scope.area!==id||scope.variant!==variant||extra!==undefined||
     (origin!==undefined&&!['report','equipment'].includes(origin))||(origin==='equipment'&&!kit)||(asset!==undefined&&(!kit||branch!=='lab')))return null;
  const name=pathName(scope,en)+(kit?' · '+kit.name[+en]:'');
  const report=origin==='report';
  const text=origin==='equipment'?t('بخصوص «'+name+'»، شنو أهم البيانات اللي أراجعها في سجل الفحص؟','For '+name+', what information should I review in the inspection record?'):report?t('أراجع تقرير «'+name+'». شنو المعلومات اللي أحتاجها حتى أفهم النتيجة؟','I am reviewing a report for '+name+'. What evidence should I look for?'):
   t('في «'+name+'»، '+scope.question[0]+' ممكن تشرحها بمثال؟','In '+name+', '+scope.question[1]+' Could you explain with an example?');
  return {...base,kind:report?'report':'topic',title:name,back:report?'inspection':'stage/'+scope.path+(kit?'/'+kit.id:''),text};
 }
 if(typeof mode==='string'&&mode.startsWith('asset-')){
  const [,asset,stage,extra]=mode.split('-');
  const k=kitFor(asset),p=isPhase(stage);
  if(!k||!p||extra!==undefined||id!==kitArea(k.id,variant))return null;
  const title=[p.name[+en],k.name[+en],k.tests[variant][+en]].join(' · ');
  return {...base,kind:'report',title,back:'inspection',text:t('أحتاج شرح بند «'+title+'». شلون أقارن النتيجة بمرجع الفحص؟','How do I compare the result for '+title+' with the test reference?')};
 }
 if(typeof mode==='string'&&mode.startsWith('management-')){
  const x=findTopic(mode.slice(11));
  if(!x||id!=='bids'||variant!==0)return null;
  const title=x.name[+en];
  return {...base,kind:'topic',title,back:'management/'+x.id,text:t('في موضوع «'+title+'»، '+x.story[0]+' شلون أوثّق القرار وأي مستند أراجع؟','Regarding '+title+', '+x.story[1]+' How should I document the decision and what should I check?')};
 }
 if(typeof mode==='string'&&mode.startsWith('note-')){
  const n=findNote(mode.slice(5));
  if(!n||n.route.area!==id||n.route.variant!==variant)return null;
  const title=n.name[+en];
  return {...base,kind:'topic',title,back:'library/'+n.id,text:title+' — '+n.question[+en]};
 }
 if(mode==='test'&&id===(variant===2?'logic':'protection')){
  const title=tests[variant][+en];
  return {...base,kind:'report',title,back:'inspection',text:t('أثناء مراجعة فحص «'+title+'»، شنو أحتاج من السجل حتى أفهم النتيجة وحدود تفسيرها؟','For the '+title+' record, what evidence should I look for and what can I conclude from the result?')};
 }
 if(mode==='lesson'){
  const unit=lookup(id+'-'+variant);if(!unit)return null;
  const title=unit.u.name[+en];
  return {...base,title,back:'lesson/'+unit.key,text:t('ممكن تشرح لي «'+title+'» بمثال عملي خطوة بخطوة؟','Could you walk me through “'+title+'” with a practical example?')};
 }
 if(mode==='field'||mode==='report'){
  const m=spec(id,en);if(!m)return null;
  return {...base,title:mode==='report'?t('سؤال من تقرير فحص','Inspection question'):m.name,back:mode==='report'?'inspection':'field/'+id,text:m.question};
 }
 if(mode!=='lab'&&mode!=='topic')return null;
 const c=makeCase(id,variant,en);
 return {...base,title:c.title,back:'lab/'+id+'/'+variant,text:t('أحتاج توضيحاً في تمرين «'+c.title+'». شلون أفسّر المعطيات؟','Could you explain how to interpret the data in “'+c.title+'”?')};
}

export function consultations({t,tr,esc,btn,link,note,head,api,viewer,english,go,toast,render,nice,lab,slotForm}){
 const keyOf=c=>c.kind+'/'+c.area+'/'+c.variant;
 const saved=new Map(),slotDrafts=new Map(),mentorDrafts=new Map();
 let owner='',seq=0,polling=false;
 const member=()=>viewer()&&!viewer().trial;
 const request=(op,data)=>api('discuss',{op,viewer:viewer()?.uid,...data});
 const escName=x=>esc(x||t('خبير','Expert'));
 const uuid=id=>typeof id==='string'&&/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id);
 const inboxLink=()=>link('inbox',t('رسائلي','Messages'),'Send','btn plain');
 const intro=()=>t('الخبير يشوف اسمك والموضوع ونصّ سؤالك فقط. لا تكتب أسماء مواقع أو بيانات سرية.','The mentor sees your display name, training topic and message. Leave out confidential details.');
 function identity(){
  const next=viewer()?.uid||'';
  if(next!==owner){
   if(owner){saved.clear();slotDrafts.clear();mentorDrafts.clear();pending=null}
   owner=next;
  }
  seq++;
 }
 function topic(c){
  const existing=saved.get(keyOf(c));
  if(existing)return existing;
  const text=c.kind==='lab'?lab.prompt(c.area,c.variant,true).split('\n').filter(x=>!x.startsWith('[EB-')).at(-1):c.text;
  return {text,nonce:crypto.randomUUID()};
 }
 function callout(id,v,kind,css='btn soft'){
  return link('ask/'+id+'/'+v+'/'+kind,t('اسأل خبير','Ask a mentor'),'UsersRound',css);
 }
 async function ask(id,v,kind,quote=null){
  const c=context(id,v,kind,english());
  if(!c)return link('lab',t('افتح المختبر','Open practice'));
  let list=[],unavailable=false;
  try{list=(await api('experts')).filter(e=>e.category===c.category&&e.user_id!==viewer()?.uid&&uuid(e.user_id))}
  catch{unavailable=true}
  if(quote?.expert)list=list.filter(e=>e.user_id===quote.expert);
  const draft=quote?{nonce:crypto.randomUUID(),text:t('أرغب بمكالمة مدفوعة حول «'+quote.title+'». ما سعر الجلسة والعملة والمدة والمواعيد المتاحة؟ أرجو إرسال العرض قبل تأكيد أي حجز.','I would like a paid call about '+quote.title+'. Please quote the price, currency, duration and availability before any booking is confirmed.')}:topic({...c,kind});
  const opts=areas.filter(a=>a.id!==id).map(a=>link('ask/'+a.id+'/0/topic',tr(a.label),'','btn plain')).join('');
  return head(quote?t('طلب سعر مكالمة','Request a call quote'):t('اسأل خبير','Ask a mentor'),quote?esc(quote.title):c.label+' · '+c.title,inboxLink())+(quote?note(t('راجع الرسالة واختر الخبير قبل الإرسال. لا يتم الحجز أو تحصيل أي مبلغ هنا.','Review your request and select a mentor. No booking or payment is made here.')):'')+
  `<div class="fw-cols"><div class="panel stack">
   ${link(quote?.back||c.back,t('العودة للموضوع','Back to topic'),'BookOpen','bare')}
   <form class="stack" autocomplete="off" data-form="ask" data-area="${c.area}" data-kind="${kind}" data-variant="${c.variant}" data-nonce="${draft.nonce}">
    <label>${t('شنو النقطة اللي تريد تفهمها؟','What do you want to clarify?')}<textarea dir="auto" name="question" rows="5" required minlength="3" maxlength="800">${esc(draft.text)}</textarea></label>
    <p class="hint">${t('عدّل السؤال قبل الإرسال. لا يُرفق تقريرك أو قراءاتك أو درجتك تلقائياً.','Edit your question first. Reports, readings and scores are never attached automatically.')}</p>
    <div class="actions">${btn('ask-copy',t('نسخ سؤالي','Copy my question'),'Copy','btn soft')}${btn('ask-file',t('حفظ السؤال كملف','Save question as a file'),'ClipboardList','btn plain')}</div>
    ${list.length?`<h3>${t('اختر الخبير','Choose a mentor')}</h3>
    ${list.map(x=>`<label class="option"><input type="radio" name="mentor" required value="${x.user_id}"><span><bdi>${escName(x.display_name)}</bdi> · ${esc(t(x.headline_ar,x.headline_en))}</span></label>`).join('')}
    ${member()?`${note(intro(),'LockKeyhole')}<button class="btn">${I('Send',18)} ${quote?t('إرسال طلب السعر','Send quote request'):t('إرسال سؤال خاص','Send private question')}</button>`:viewer()?note(t('الدردشة الدائمة تتطلّب حساباً. احفظ سؤالك قبل الخروج من وضع الضيف.','Save your question before leaving guest mode. A full account is required for private threads.')):btn('auth',t('سجّل الدخول للمراسلة','Sign in to message'),'CircleUserRound')}`:
    note(unavailable?t('تعذّر تحميل الدليل حالياً. يمكنك الاحتفاظ بسؤالك.','The directory could not load. You can save your question.'):t('ماكو خبير معتمد متاح بهذا التخصّص حالياً. سؤالك بعده عندك وما انرسل لأحد.','No approved mentor is available for this topic yet. Your question has not been sent.'))}
   </form><details><summary>${t('اختيار تخصّص آخر','Choose a different specialty')}</summary><div class="filters">${opts}</div></details></div>
   <aside class="stack"><section class="panel stack consult"><small>${I('Video',19)} ${t('محادثة أو مكالمة','Chat or call')}</small>
    <h2>${t('عندك خبير تعرفه؟','Know a specialist?')}</h2>
    <p>${t('أنشئ موعداً، وشارك الرابط بنفسك مع شخص تثق به. بعد ما تأكّد طلبه تگدرون تكتبون أو تتكلمون بالصوت والفيديو داخل الجلسة.','Create a private slot and share its link with a trusted specialist. Confirm their request to use text, voice or video in the session.')}</p>
    ${btn('ask-invite',t('دعوة خبير أعرفه','Invite my own specialist'),'CalendarPlus')}
    <p class="hint">${t('الدعوة تضم التمرين المرتبط فقط. تبقى مسودة سؤالك في هذا التبويب، وتگدر ترسلها داخل الجلسة. المدعو الخاص لا توثّقه المنصّة.','The invitation includes a related exercise. Your question stays in this tab until you send it in the room. Private invitees are not vetted.')}</p>
    </section>${list.length?`<section class="panel stack"><h3>${t('موعد مع خبير مسجّل','Book a listed mentor')}</h3>${list.map(e=>link('book/'+e.user_id+'/'+id+'/'+c.variant+'/consult',escName(e.display_name)+' · '+t('عرض المواعيد','View times'),'CalendarDays','btn soft')).join('')}</section>`:''}
    ${link('experts/'+id,t('دليل التخصّص والتقديم كخبير','Directory and mentor applications'),'UsersRound','bare')}</aside></div>`;
 }
 const readForm=form=>{
  const {area,variant,kind,nonce}=form.dataset;
  const c=context(area,+variant,kind,english());
  const data={text:form.elements.question.value.trim(),nonce};
  // A breaker test becomes a report on the server, but has its own local draft.
  saved.set(keyOf({...c,kind}),data);return {c,data};
 };
 let pending=null;
 function remember(slot,key){if(pending?.key===key&&location.hash.startsWith('#ask/'))slotDrafts.set(slot,pending);pending=null}
 function bookingText(id,v){return mentorDrafts.get(id+'/'+v)?.slice(0,460)||''}
 function capture(el){
  if(el.form?.dataset.form==='chat')el.form.dataset.nonce=crypto.randomUUID();
  if(el.form?.dataset.form==='ask'&&el.name==='question'){
   el.form.dataset.nonce=crypto.randomUUID();const {c,data}=readForm(el.form);
   mentorDrafts.set(c.area+'/'+c.variant,data.text);
  }
 }
 function rememberBooking(){
  const el=document.querySelector('form[data-form="ask"]');
  if(el){const {c,data}=readForm(el);mentorDrafts.set(c.area+'/'+c.variant,data.text||c.text)}
 }
 async function action(act,id){
  if(act==='ask-end'){
   if(confirm(t('إغلاق النقاش للطرفين؟ يبقى السجل للقراءة.','Close the conversation for both participants? Messages remain readable.'))){
    await request('close',{id});return render();
   }
   return;
  }
  const form=document.querySelector('form[data-form="ask"]');
  if(!form)return;
  const {c,data}=readForm(form);
  const text=c.label+' · '+c.title+'\n'+data.text;
  if(act==='ask-copy'){
   try{await navigator.clipboard.writeText(text);toast(t('تم نسخ السؤال','Question copied'))}
   catch{window.prompt(t('انسخ السؤال','Copy question'),text)}
  }
  if(act==='ask-file'){
   const a=document.createElement('a');a.download='ExpertBridge-'+c.area+'.txt';
   a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  if(act==='ask-invite'){
   pending={key:c.area+'/'+c.variant,text:data.text,kind:c.kind};return slotForm(c.area+'-'+c.variant);
  }
 }
 async function inbox(){
  const top=head(t('رسائلي','Messages'),t('الأسئلة الخاصة وردود الخبراء المسجّلين','Private questions and replies'),btn('refresh',t('تحديث','Refresh'),'RefreshCw','bare'));
  if(!member())return top+note(t('المراسلة الخاصة متاحة للحسابات الدائمة. للضيف محادثة مؤقتة داخل الجلسة المؤكّدة.','Account holders can use private messages. Guests can chat within a confirmed session.'))+(viewer()?link('sessions',t('جلساتي','Sessions')):btn('auth',t('تسجيل الدخول','Sign in')));
  const rows=await request('list');
  return top+`<div class="stack">${rows.length?rows.map(d=>{
   const c=context(d.area,d.variant,d.kind,english());
   return `<a class="panel row" href="#discussion/${d.id}"><div><small>${c?.label||''} · ${escName(d.other)}</small><h3>${c?.title||''}</h3><p>${esc(nice(d.updated))} · ${d.total} ${t('رسالة','messages')}</p></div><span class="tag">${d.closed?t('مغلق','Closed'):d.mine?t('بانتظار الرد','Awaiting reply'):t('آخر رسالة من الطرف الآخر','Latest message from them')}</span></a>`;
  }).join(''):note(t('ما عندك رسائل بعد. افتح أي درس أو تقرير واختر «اسأل خبير».','No conversations yet. Choose “Ask a mentor” in a lesson or report.'))}${link('lab',t('افتح المختبر','Open practice'),'CircuitBoard','btn soft')}</div>`;
 }
 const bubble=m=>`<div class="bubble-msg ${m.mine?'outgoing':''}"><small>${m.mine?t('أنت','You'):t('الطرف الآخر','Other participant')} · ${esc(nice(m.at))}</small><p dir="auto">${esc(m.text)}</p></div>`;
 function composer(id,isRoom=false,initial=''){
  return `<div class="panel stack msg-block" data-chat="${id}" data-room="${isRoom?'yes':'no'}">
    <div class="row"><h3>${isRoom?t('دردشة الجلسة','Session chat'):t('المحادثة الخاصة','Private chat')}</h3><small class="chat-health" role="status"></small></div>
    <div class="chat-scroll" role="log" aria-live="polite"></div>
    <form class="stack" data-form="chat" data-nonce="${crypto.randomUUID()}" autocomplete="off">
    <label>${t('رسالتك','Your message')}<textarea dir="auto" name="body" rows="3" required maxlength="800">${esc(initial)}</textarea></label>
    <div class="actions"><button class="btn">${I('Send',18)} ${t('إرسال','Send')}</button><span class="hint">${t('تجنّب تفاصيل الموقع الحساسة.','Omit confidential details.')}</span></div></form></div>`;
 }
 function room(b){
  const initial=b.host?slotDrafts.get(b.slot)?.text||'':'';
  return `<div class="chat-room">${note(t('دردشة مؤقتة للطرفين خلال الجلسة فقط. آخر 60 رسالة في ذاكرة الخدمة وتُفقد بعد الخمول أو إعادة التشغيل.','Temporary chat within the session only. Up to 60 messages in memory, cleared after inactivity or restart.'))}${composer(b.id,true,initial)}</div>`;
 }
 async function conversation(id){
  if(!uuid(id)||!member())return inbox();
  const data=await request('read',{id}),c=context(data.area,data.variant,data.kind,english());
  const support=c.kind==='lesson'||c.kind==='lab'?c.back:'lab/'+c.area+'/'+c.variant;
  return head(escName(data.other),c.label+' · '+c.title,inboxLink())+`<div class="stack fw-doc"><div class="actions">${link(support,t('المادة المرتبطة','Related material'),'BookOpen','btn soft')}${data.mentor&&data.active?link('book/'+data.mentor+'/'+data.area+'/'+data.variant,t('جلسة صوت أو فيديو','Book a call'),'Video','btn plain'):''}${!data.closed?btn('ask-end',t('إغلاق النقاش','Close thread'),'X','bare',id):''}</div>`+
   ((data.closed||!data.active)?note(t('هذا النقاش للقراءة فقط.','Read-only conversation.'))+data.messages.map(bubble).join(''):composer(id).replace('<div class="chat-scroll" role="log" aria-live="polite"></div>',()=>`<div class="chat-scroll" role="log" aria-live="polite">${data.messages.map(bubble).join('')}</div>`))+'</div>';
 }
 function paint(container,history,force=false){
  if(!container?.isConnected)return;
  const panel=container.querySelector('.chat-scroll');
  const tail=panel.scrollTop+panel.clientHeight>panel.scrollHeight-60;
  const key=history.messages.at(-1)?.at||'empty';
  container.querySelector('.chat-health').textContent='';
  if(panel.dataset.key===key)return;
  panel.dataset.key=key;panel.innerHTML=history.messages.map(bubble).join('')||`<p>${t('ماكو رسائل بعد.','No messages yet.')}</p>`;
  if(tail||force||!panel.scrollTop&&history.messages.length<2)panel.scrollTop=panel.scrollHeight;
  if(history.closed||history.active===false){container.querySelector('form').hidden=true;container.querySelector('.chat-health').textContent=t('للقراءة فقط','Read only')}
 }
 const channel=(node,msg={})=>node.dataset.room==='yes'?api('roomtext',{id:node.dataset.chat,...msg}):request(msg.text?'reply':'read',{id:node.dataset.chat,...msg});
 async function poll(){
  const container=document.querySelector('[data-chat]');
  if(!container||polling||document.hidden)return;
  polling=true;
  const current=seq;
  try{const data=await channel(container);if(seq===current)paint(container,data)}
  catch{if(seq===current&&container.isConnected)container.querySelector('.chat-health').textContent=t('تعذّر الاتصال. تحقق من وقت الجلسة أو الدخول.','Check connection, time window or sign-in.')}
  finally{polling=false}
 }
 async function submit(form){
  if(form.dataset.form==='ask'){
   const {c,data}=readForm(form),mentor=new FormData(form).get('mentor');
   if(!member()||!uuid(mentor)||data.text.length<3)return toast(t('اختر خبيراً واكتب سؤالك.','Choose a mentor and enter a question.'));
   const r=await request('start',{area:c.area,kind:c.kind,variant:c.variant,mentor,...data});
   saved.delete(keyOf({...c,kind:form.dataset.kind}));if(form.isConnected)go('discussion/'+r.id);return;
  }
  const node=form.closest('[data-chat]'),text=form.elements.body.value.trim();
  if(!node||!text)return;
  const active=++seq;
  const data=await channel(node,{nonce:form.dataset.nonce,text});
  if(seq!==active||!form.isConnected)return;
  if(form.elements.body.value.trim()===text)form.elements.body.value='';
  form.dataset.nonce=crypto.randomUUID();
  if(node.dataset.room==='yes')slotDrafts.delete(viewer()?.bookings.find(b=>b.id===node.dataset.chat)?.slot);
  paint(node,data,true);
 }
 return {ask,callout,inbox,inboxLink,identity,submit,room,poll,action,capture,remember,rememberBooking,bookingText,conversation};
}
