import {I} from './icons.mjs';
import {topics,tracks,findTopic,findTrack,matchTopics} from './project-course.mjs';
import {calculate,tools,academyTools,getTool,csv,validTask,backup,restore} from './controls.mjs';
import {notes,findNote,noteAsk,searchNotes} from './academy.mjs';
import {departments} from './phases.mjs';
const home='management';
const toolPath=id=>'management/tools/'+id;
const path=id=>'management/'+id;
const fieldPath=id=>'library/'+id;
const num=new Intl.NumberFormat('en-US',{maximumFractionDigits:3});
const download=(name,text,mime='text/csv')=>{
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:mime+';charset=utf-8'}));
 a.download=name;a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
};
const today=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
export function management({t,tr,btn,link,esc,viewer,render,toast,missing,go}){
 let from,rows=[],identity,filter='all',editing=-1,draft,values={},templates={},editDraft;
 function check(){
  const key=viewer()?.uid??viewer()?.id??(viewer()?'trial':'guest');
  if(identity!==key){identity=key;from=undefined;rows=[];editing=-1;filter='all';draft=null;values={};templates={};editDraft=null}
 }
 const arrow=()=>I(t('ChevronLeft','ChevronRight'),17);
 const name=()=>t('الإدارة والعقود','Management & contracts');
 const book=()=>t('مكتبة التمارين','Practice library');
 const register=()=>t('سجل المتابعة','Action register');
 const openRegister=()=>link(path('register'),register(),'ClipboardList','btn');
 const crumb=(root=home,last='')=>`<div class="breadcrumbs no-paper">${link(root,root===home?name():book(),root===home?'BriefcaseBusiness':'LibraryBig','bare')}${last?arrow()+last:''}</div>`;
 const title=(txt,cta='')=>`<div class="mg-heading"><h1>${txt}</h1>${cta}</div>`;
 const picker=(placeholder)=>`<label class="topic-search">${I('Search',19)}<input id="desk-search" type="search" autocomplete="off" maxlength="75" aria-label="${placeholder}" placeholder="${placeholder}"></label>`;
 const chip=(to,txt,current)=>`<a href="#${to}"${current?' aria-current="page"':''}>${txt}</a>`;
 const topicRow=x=>`<a class="mg-row" href="#${path(x.id)}">${tr(x.name)}${arrow()}</a>`;
 const card=n=>`<a class="field-card" href="#${fieldPath(n.id)}"><small>${tr(n.route.branch.name)} · ${tr(n.route.phase.name)}</small><h3>${tr(n.name)}</h3><p>${tr(n.question)}</p><span>${t('راجع الحالة','Review case')}${arrow()}</span></a>`;
 const toolbar=(current)=>`<div class="control-links">${[...tools,...academyTools].map(x=>chip(toolPath(x.id),I(x.icon,21)+tr(x.name),x.id===current)).join('')}</div>`;
 const learning=()=>`<div class="actions no-paper">${link('lesson/bids-0',t('دروس المشتريات','Procurement lessons'),'BookOpen','btn plain')}${link('lab/bids/0',t('تمرّن على عرضين','Practice comparing bids'),'ListChecks','btn plain')}${link('experts/bids',t('خبراء العقود','Contracts mentors'),'UsersRound','btn plain')}</div>`;
 function hub(){
  return `<div class="mg">
  <div class="mg-cover"><small dir="ltr">PROJECT MANAGEMENT</small>${title(name())}<p>${t('أدوات تدريبية لإدارة المشروع: من التخطيط إلى الإقفال','A fictional learning centre, from planning through closeout')}</p><div class="actions">${openRegister()}${link(path('scope'),t('تجهيز قاعة تدريب','Classroom project'),'BookOpen','bare')}</div></div>
  ${link('roadmaps/management-academy',t('أكاديمية الإدارة والعقود — المسارات المهنية','Management Academy — professional pathways'),'BookOpen','btn soft')}<h2>${t('أدوات المشروع','Project tools')}</h2>${toolbar()}
  <div class="mg-heading"><h2>${t('مسارات الإدارة والعقود','Management tracks')}</h2>${picker(t('ابحث عن موضوع أو نموذج','Search topics or templates'))}</div>
  <div id="desk-body" class="track-grid">${tracks.map(g=>`<section class="track-panel"><h3>${I(g.icon,22)}${tr(g.name)}</h3>${g.items.map(topicRow).join('')}</section>`).join('')}</div>
  <div id="desk-results" hidden></div>${learning()}</div>`;
 }
 const advisory=()=>`<p class="hint">${t('للتدريب. راجع العقد النافذ وتعليمات الجهة المختصة قبل أي التزام أو اعتماد.','Training only. Check applicable terms and responsible authority requirements before any commitment or approval.')}</p>`;
 function entry(x){
  const group=findTrack(x.group),tool=getTool(x.tool),near=notes.filter(n=>n.related===x.id);
  return `<div class="mg">${crumb(home,tr(group.name))}${title(tr(x.name),link('ask/bids/0/management-'+x.id,t('اسأل خبير عقود','Ask a contracts mentor'),'UsersRound','btn expert-cta'))}
   <div class="project-cols"><div class="stack">
    <section class="panel mg-case"><small>${t('حالة تدريبية من مشروع المركز','Project scenario')}</small><h3>${tr(x.story)}</h3><ol>${tr(x.steps).map(s=>`<li>${s}</li>`).join('')}</ol>${advisory()}</section>
    <section class="panel stack"><h2>${t('نموذج عمل','Working template')}</h2><p class="hint">${t('عبّئ الحقول أو نزّل النموذج فارغاً. يبقى ما تكتبه في التبويب حتى التحديث أو تغيير الحساب. استخدم بيانات تدريبية فقط.','Fill the form or download it blank. Values stay in this tab until reload or account change. Use training data only.')}</p>
     <div class="calc-fields">${tr(x.columns).map((s,i)=>`<label>${s}<input autocomplete="off" dir="auto" data-template="${x.id}" data-col="${i}" maxlength="180" value="${esc(templates[x.id]?.[i])}"></label>`).join('')}</div>
     <div class="actions">${btn('mg-template',t('تنزيل نموذج CSV','Download CSV template'),'ClipboardList','btn',x.id)}${link(path('register/'+x.id),t('إضافة إجراء','Add an action'),'Plus','btn soft')}${btn('print',t('طباعة','Print'),'','bare')}</div>
    </section>
   </div><aside class="stack no-paper">
    ${tool?link(toolPath(tool.id),tr(tool.name),tool.icon,'btn'):''}
    <section class="track-panel"><h3>${I(group.icon,22)}${tr(group.name)}</h3>${group.items.filter(y=>y!==x).map(topicRow).join('')}${link(home,t('كل المسارات','All tracks'),'LibraryBig','bare')}</section>
    ${near.length?near.map(card).join(''):link('library',book(),'BookOpen','btn plain')}
   </aside></div></div>`;
 }
 function result(tool,raw){
  const stats=calculate(tool.id,raw);
  return stats?stats.map(s=>`<div><span>${tr(s.label)}</span><bdi>${Array.isArray(s.value)?tr(s.value):s.value===null?'—':num.format(s.value)}</bdi></div>`).join(''):`<p>${t('راجع الحقول. استخدم أعداداً غير سالبة دون فواصل آلاف، ونسباً ودرجات حتى 100. يجب أن تكون أسعار العروض والميزانية موجبة والقيم ضمن حدودها.','Check the inputs. Use nonnegative numbers without grouping separators, scores and rates up to 100, positive prices and budget, and amounts within their limits.')}</p>`;
 }
 function calculator(tool){
  const raw=values[tool.id]||tool.fields.map(f=>f.initial);
  return `<div class="mg">${crumb(home,t('أدوات المشروع','Project tools'))}${toolbar(tool.id)}
   ${title(tr(tool.name),btn('mg-reset',t('استعادة المثال','Reset example'),'RefreshCw','bare',tool.id))}
   <div class="project-cols"><section class="panel stack">
    <div class="calc-fields">${tool.fields.map((f,i)=>`<label>${tr(f.label)}<input data-calc="${tool.id}" type="text" maxlength="22" autocomplete="off" inputmode="decimal" dir="ltr" value="${esc(raw[i])}"></label>`).join('')}</div>
    <p class="hint">${t('أرقام تدريبية قابلة للتعديل بعملة واحدة. استخدم النقطة للكسور دون فواصل آلاف.','Editable example in a single currency. Use a decimal point without thousands separators.')}</p>
    <div class="calc-result" role="status" aria-live="polite">${result(tool,raw)}</div>
    <div class="actions">${btn('print',t('طباعة النتيجة','Print result'),'ClipboardList','btn soft')}${link(path(tool.topic),t('راجع الحالة','Review the case'),'BookOpen','bare')}</div>
   </section><aside class="panel stack"><h3>${t('طريقة الحساب','Calculation method')}</h3><p>${tr(tool.info)}</p>${advisory()}${link('ask/bids/0/management-'+tool.topic,t('اسأل خبير عقود','Ask a contracts mentor'),'UsersRound','btn plain')}</aside></div></div>`;
 }
 const late=x=>!x.closed&&x.due<today();
 const state=x=>x.closed?t('مغلق','Closed'):late(x)?t('متأخر','Overdue'):t('مفتوح','Open');
 const heads=()=>[t('الموضوع','Topic'),t('الإجراء','Action'),t('الدور المسؤول','Responsible role'),t('الموعد','Due date'),t('المرجع','Reference'),t('الحالة','Status')];
 function tracker(pre){
  const [subject,action,owner,due,ref]=heads(),item=editDraft||rows[editing]||draft,group=item?.topic||pre||'charter';
  const visible=rows.map((x,i)=>({x,i})).filter(({x})=>filter==='all'||(filter==='done'?x.closed:filter==='late'?late(x):!x.closed));
  return `<div class="mg">${crumb()}${title(register(),btn('print',t('طباعة','Print'),'ClipboardList','bare'))}
   <p class="hint local-only">${I('LockKeyhole',17)} ${t('البيانات تبقى في هذا التبويب وتُمسح عند التحديث أو تبديل الحساب. نزّل نسخة JSON لاستعادتها لاحقاً. استخدم أدواراً ورموزاً عامة.','This tab only. Reloading or changing accounts clears the register. Download JSON to restore it later. Use generic roles and references.')}</p>
   <div class="action-board">
   <form data-form="mg-task" class="panel stack no-paper" autocomplete="off">
   <h3>${editing<0?t('إجراء جديد','New action'):t('تعديل الإجراء','Edit action')}</h3>
   <label>${subject}<select name="topic">${tracks.map(g=>`<optgroup label="${tr(g.name)}">${g.items.map(x=>`<option value="${x.id}"${group===x.id?' selected':''}>${tr(x.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
   <label>${action}<input dir="auto" name="task" required maxlength="180" value="${esc(item?.task)}"></label>
   <label>${owner}<input dir="auto" name="owner" required maxlength="60" value="${esc(item?.owner)}"></label>
   <label>${due}<input type="date" name="due" required value="${esc(item?.due)}"></label>
   <label>${ref}<input dir="auto" name="ref" maxlength="80" value="${esc(item?.ref)}"></label>
   <button type="submit" class="btn">${I(editing<0?'Plus':'Check',18)} ${editing<0?t('إضافة للسجل','Add to register'):t('حفظ التعديل','Save edit')}</button>
   ${editing>=0?btn('mg-cancel',t('إلغاء التعديل','Cancel edit'),'','bare'):''}</form>
   <section class="stack">
   <div class="actions filter-actions">${[['all',t('الكل','All'),rows.length],['open',t('المفتوحة','Open'),rows.filter(x=>!x.closed).length],['late',t('المتأخرة','Overdue'),rows.filter(late).length],['done',t('المغلقة','Closed'),rows.filter(x=>x.closed).length]].map(([k,label,n])=>btn('mg-filter',label+' · '+n,'',filter===k?'btn':'btn plain',k)).join('')}</div>
   ${visible.length?visible.map(({x,i})=>`<article class="track-panel task-item">
   <div class="row"><small>${tr(findTopic(x.topic).name)}</small><strong class="${late(x)?'red':''}">${state(x)}</strong></div>
   <h3 dir="auto">${esc(x.task)}</h3><p><bdi>${esc(x.owner)}</bdi> · <bdi>${x.due}</bdi> ${x.ref?' · <bdi>'+esc(x.ref)+'</bdi>':''}</p>
   <div class="actions">${btn('mg-toggle',x.closed?t('إعادة الفتح','Reopen'):t('إغلاق الإجراء','Close action'),'Check','bare',i)}${btn('mg-edit',t('تعديل','Edit'),'SquarePen','bare',i)}</div></article>`).join(''):`<div class="panel empty center">${I('ClipboardList',29)}<h3>${rows.length?t('لا إجراءات بهذا التصنيف','No matching actions'):t('السجل فارغ','Your register is empty')}</h3><p>${t('يمكنك إضافة إجراء أو استعادة نسخة محفوظة.','Add an action or restore a saved backup.')}</p></div>`}
   <div class="actions">${rows.length?btn('mg-csv',t('تصدير CSV','Export CSV'),'','btn plain')+btn('mg-backup',t('حفظ JSON','Save JSON'),'','btn plain'):''}
   <label class="btn soft import-label">${t('استعادة JSON','Restore JSON')}<input type="file" accept=".json,application/json" id="mg-restore"></label></div>
   </section></div></div>`;
 }
 function route(a,b,extra){
  if(a!=='register')from=undefined;
  if(extra)return missing();
  if(!a&&!b)return hub();
  if(a==='tools'&&getTool(b))return calculator(getTool(b));
  if(a==='register'&&(!b||findTopic(b))){
   if(b&&b!==from){editing=-1;editDraft=null;draft={...draft,topic:b}}
   from=b;return tracker(b);
  }
  return !b&&findTopic(a)?entry(findTopic(a)):missing();
 }
 function library(id){
  const n=findNote(id);
  if(n){
   const s=n.route,topic=findTopic(n.related);
   return `<div class="mg">${crumb('library',tr(s.branch.name))}${title(tr(n.name),link(noteAsk(n),t('اسأل خبير','Ask a mentor'),'UsersRound','btn expert-cta'))}
    <div class="project-cols"><div class="stack"><section class="panel mg-case stack">
    <small>${tr(n.source)}</small><h2>${tr(n.question)}</h2>
    <details class="solution"><summary>${t('اعرض التحليل','Show analysis')}</summary><p>${tr(n.answer)}</p></details>
    <p class="hint">${t('تمرين افتراضي ببيانات مصطنعة. للتعلّم فقط.','Fictional training exercise. For learning only.')}</p>
    </section></div><aside class="stack"><h3>${t('تطبيق هندسي','Engineering practice')}</h3>${link('stage/'+s.path,tr(s.phase.name)+' · '+tr(s.branch.name),'Gauge','btn plain')}
    <h3>${name()}</h3>${link(path(topic.id),tr(topic.name),'BriefcaseBusiness','btn soft')}</aside></div></div>`;
  }
  if(id&&!departments.some(d=>d.id===id))return missing();
  const selected=notes.filter(n=>!id||n.route.dept.id===id);
  return `<div class="mg library">${title(book(),picker(t('ابحث في كل الحالات','Search all cases')))}
  <div class="mg-filters">${chip('library',t('كل الحالات','All cases')+' · '+notes.length,!id)}${departments.map(d=>chip(fieldPath(d.id),tr(d.name),d.id===id)).join('')}</div>
  <div id="desk-body" class="case-index">${selected.map(card).join('')}</div><div id="desk-results" hidden></div></div>`;
 }
 function input(el){
  if(el.dataset.template&&findTopic(el.dataset.template)){
   const x=findTopic(el.dataset.template);
   const data=templates[x.id]??=tr(x.columns).map(()=>'');
   data[el.dataset.col]=el.value;
   return;
  }
  if(el.form?.dataset.form==='mg-task'){
   const data=Object.fromEntries(new FormData(el.form));
   if(editing<0)draft=data;
   else editDraft=data;
  }
  if(el.dataset.calc){
   const tool=getTool(el.dataset.calc);
   const raw=Array.from(document.querySelectorAll('[data-calc]'),x=>x.value);
   values[tool.id]=raw;
   document.querySelector('.calc-result').innerHTML=result(tool,raw);
  }
  if(el.id==='desk-search'){
   const q=el.value.trim(),box=document.getElementById('desk-results');
   document.getElementById('desk-body').hidden=!!q;
   box.hidden=!q;
   if(!q)return;
   const lib=el.closest('.library'),found=lib?searchNotes(q):matchTopics(q);
   box.innerHTML=found.length?`<div class="${lib?'case-index':'track-panel'}">${found.map(lib?card:topicRow).join('')}</div>`:`<p role="status">${t('لا توجد نتائج. جرّب كلمة أخرى.','No matches. Try another term.')}</p>`;
  }
 }
 function submit(form){
  const item=validTask({...Object.fromEntries(new FormData(form)),closed:rows[editing]?.closed??false});
  if(!item||editing<0&&rows.length>=500)return toast(t('تحقق من المدخلات. حد السجل 500 إجراء.','Check the fields. The register holds 500 actions.'));
  if(editing<0)rows.unshift(item);else rows[editing]=item;
  draft=null;editDraft=null;editing=-1;filter='all';go(path('register'));
 }
 async function upload(input){
  const f=input.files[0],key=identity;
  input.value='';
  if(!f)return;
  const data=f.size<2000000&&restore(await f.text());
  if(identity!==key)return;
  if(!data?.length)return toast(t('ملف استعادة غير صالح أو فارغ.','Invalid or empty backup.'));
  if(rows.length&&!confirm(t('استبدال السجل الحالي بالنسخة المحفوظة؟','Replace this register with the backup?')))return;
  rows=data;editing=-1;editDraft=null;draft=null;filter='all';go(path('register'));
 }
 function act(op,id){
  if(op==='mg-template'){
   const x=findTopic(id);
   return download('template-'+x.id+'.csv',csv([tr(x.columns),templates[x.id]||tr(x.columns).map(()=>'')]));
  }
  if(op==='mg-reset')delete values[id];
  if(op==='mg-filter')filter=id;
  if(op==='mg-cancel'){editing=-1;editDraft=null}
  if(op==='mg-edit'&&rows[id]){
   editing=Number(id);editDraft=null;go(path('register'));window.scrollTo(0,0);return;
  }
  if(op==='mg-toggle'&&rows[id])rows[id].closed=!rows[id].closed;
  if(op==='mg-csv')return download('actions.csv',csv([heads(),...rows.map(x=>[tr(findTopic(x.topic).name),x.task,x.owner,x.due,x.ref,state(x)])]));
  if(op==='mg-backup')return download('actions.json',backup(rows),'application/json');
  return render();
 }
 return {route,library,act,input,submit,check,upload};
}
