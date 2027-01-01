import {diagramPage} from './diagram-lab.mjs';
import {adjustLab} from './mini-labs.mjs';
import {learningSync} from './learning-sync.mjs';
import {scenarioLab} from './scenario-lab.mjs';
import {createPilot} from './pilot.mjs';
import {createStudio,createShelf} from './studio.mjs';
import {engineeringSuite} from './engineering-suite.mjs';
import {createContextChat} from './context-chat.mjs';
import {validReleaseLink} from './release-model.mjs';
import {operatorConsole,isOwnerAccount} from './console.mjs';
import {createTutor,consumeCallback} from './tutor-ui.mjs';
import {expertMapUI,expertMapAllowed} from './expert-maps.mjs';
import {roadmaps} from './roadmaps.mjs';
import {installUI,installIcon,watchShell} from './install.mjs';
import {management} from './management.mjs';
import {directory} from './directory.mjs';
import {consultations} from './consultations.mjs';
import {fieldwise} from './fieldwise/ui.mjs';
import {question,track} from './fieldwise/model.mjs';
import {workshop} from './workshop.mjs';
import {areas,findArea,parseCaseTag} from './practice.mjs';
import {downloadCalendar} from './calendar.mjs';
import {courses,unitKey,lookup,scaled,nextLesson} from './lessons.mjs';
import {I} from './icons.mjs';
import {artwork,dial} from './art.mjs';
import {connect} from './room.mjs';

const tutorReturn=typeof history==='undefined'?null:consumeCallback(location,history);
const standalone=document.documentElement.dataset?.mode==='offline';
const $=s=>document.querySelector(s);
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let savedShell=false;
function shellStatus(){
 return savedShell?t('التمارين متاحة دون إنترنت','Exercises available offline'):t('الاستخدام دون إنترنت','Offline access');
}
const inviteCases=new Map();
let en=get('eb-en',false), local=get('eb-learn',{}), conf={cloud:false,ai:false}, user=null;
let selected='all', version=0, off=false, busy=false, call=null, toastTimer, current=12;
const t=(a,b)=>en?b:a, tr=pair=>pair[+en], esc=x=>String(x??'').replace(/[&<>"']/g,s=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
const url=()=>location.hash.slice(1).split('/'), progress=()=>user?.progress||local;
const ownerPages=new Set(['admin','pilot-dashboard','content-manager','curriculum-review','knowledge-agent','site-agent','edit-topic']);
const ownerAccess=()=>!standalone&&!off&&isOwnerAccount(user);
const trustedViewer=()=>isOwnerAccount(user)&&!ownerAccess()?{...user,staff:null}:user;
const score=c=>c.units.filter((u,i)=>progress()[unitKey(c,i)]===true).length;
const openBooking=b=>['requested','confirmed'].includes(b.status)&&Date.parse(b.end)>Date.now();
const upcoming=()=>user?.bookings.filter(openBooking)||[];
const arrow=()=>I(t('ArrowLeft','ArrowRight'),17);
const cat=k=>areas.find(a=>a.category===k)?tr(areas.find(a=>a.category===k).label):({electrical:t('أجهزة القياس','Instrumentation'),english:t('اللغة الإنجليزية','English'),contracts:t('العقود والمشتريات','Procurement'),software:t('البرمجة','Programming')})[k]||'';
const link=(to,txt,icon='',css='btn')=>`<a href="#${to}" class="${css}">${icon?I(icon,18):''}${txt}</a>`;
const btn=(act,txt,icon='',css='btn',data='')=>`<button type="button" class="${css}" data-act="${act}" data-id="${esc(data)}">${icon?I(icon,18):''}${txt}</button>`;
const head=(title,sub='',right='')=>`<div class="row section"><div><h1>${title}</h1>${sub?`<p>${sub}</p>`:''}</div>${right}</div>`;
const note=(text,icon='Info')=>`<div class="note">${I(icon,18)}<div>${text}</div></div>`;
const plus=(target='sessions')=>btn('slot',t('أنشئ موعداً','Create a slot'),'Plus','btn',target);
const nice=d=>new Intl.DateTimeFormat(t('ar-IQ-u-nu-latn','en-GB'),{weekday:'short',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(d));
const when=b=>`<span class="when">${I('CalendarClock',17)} <bdi>${esc(nice(b.start))}</bdi> · ${(Date.parse(b.end)-Date.parse(b.start))/60000} ${t('د','min')}</span>`;
const zone=()=>`${t('حسب توقيت جهازك','Your time zone')} • <bdi>${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}</bdi>`;
const hasCloud=()=>user&&!user.trial;
const status=s=>({requested:t('بانتظار التأكيد','Requested'),confirmed:t('مؤكد','Confirmed'),completed:t('مكتمل','Completed'),cancelled:t('ملغي','Cancelled')})[s]||'';
const trialNote=()=>t('استخدم اسماً مستعاراً. تُحذف تجربة الضيف ومواعيدها بعد 4 ساعات أو عند الخروج أو إعادة تشغيل الخادم، أيها أسبق.','Use an alias. Guest data and bookings expire after four hours, on sign-out or when the server restarts, whichever comes first.');
function message(e){
 const code=e?.message||e;
 return ({
 sign_in:t('انتهت الجلسة، سجّل الدخول من جديد.','Session expired. Please sign in again.'),
 staff_only:t('تحتاج صلاحية إدارة سارية.','An active staff role is required.'),
 suspended:t('الوصول لهذا الحساب موقوف حالياً. تواصل مع إدارة المنصة.','Account access is paused. Contact the platform owner.'),
 admin_changed:t('تغيّرت حالة السجل. راجع آخر تحديث قبل اتخاذ القرار.','The record has changed. Review the latest status.'),
 verify_email:t('فعّل بريدك الإلكتروني أولاً.','Confirm your email first.'),
 signup_failed:t('تعذّر التسجيل. تحقّق من بريدك وكلمة المرور أو جرّب الدخول.','Registration failed. Check the email and password or try signing in.'),
 wrong_credentials:t('تحقق من البريد وكلمة المرور.','Check your email and password.'),
 forbidden:t('هذا الإجراء متاح لأصحاب الحجز فقط.','Only the booking participants can do that.'),
 state:t('تغيّرت حالة الحجز. حدّث المواعيد.','Booking changed. Refresh your sessions.'),
 unavailable:t('هذا الموعد لم يعد متاحاً.','This time is no longer available.'),
 overlap:t('لديك موعد آخر في هذا الوقت. اختر وقتاً مختلفاً.','That time overlaps another slot. Choose a different time.'),
 invalid_time:t('اختر وقتاً قادماً ضمن المدة المسموحة.','Choose a future time inside the allowed window.'),
 stale_report:t('التقرير تغيّر. نزّل نسختك ثم أعد فتح النسخة المحفوظة للمقارنة.','This record has changed. Download your version and reopen the saved copy to compare.'),
 mentor_unavailable:t('هذا الخبير غير متاح لهذا التخصّص الآن.','This specialist is currently unavailable for this topic.'),
 invalid:t('تحقّق من الحقول وحاول مرة أخرى.','Check the fields and try again.'),
 outside_window:t('تفتح الغرفة قبل الموعد بعشر دقائق وتُغلق عند نهايته.','Rooms open ten minutes early and close at the end.'),
 limit:t('بلغت حدّ الطلبات. حاول لاحقاً.','Too many requests. Please try again later.'),
 offline:t('الاتصال غير متاح حالياً. أعد المحاولة.','Unable to connect. Please try again.'),
 cloud_off:t('الحسابات الدائمة غير متاحة حالياً.','Accounts are temporarily unavailable.'),
 pending:t('لديك طلب سابق.','You already have an application.'),
 signed_in:t('لديك جلسة دخول مفتوحة. حدّث الصفحة.','Already signed in. Refresh this page.')
 })[code]||t('تعذّر إتمام الطلب. أعد المحاولة.','Could not complete the request. Please try again.');
}
async function api(op,data){
 if(standalone){
  if(op==='state')return {user:null,cloud:false,practice:null,ai:false};
  throw Error('offline');
 }
 let r;
 try{r=await fetch('/api/'+op,data===undefined?{cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(14000):undefined}:{method:'POST',signal:op==='study'&&typeof AbortSignal.timeout==='function'?AbortSignal.timeout(24000):undefined,headers:{'Content-Type':'application/json','X-Bridge':'1'},body:JSON.stringify(data)})}
 catch{throw Error('offline')}
 const answer=await r.json().catch(()=>({error:'offline'}));
 if(!r.ok||answer.error)throw Error(answer.error||'offline');
 return answer;
}
let syncSequence=0;
async function sync(){
 const request=++syncSequence;
 let r;
 try{r=await api('state')}catch(e){if(request===syncSequence)throw e;return}
 if(request!==syncSequence)return;
 user=r.user;lab.setUser(r.practice);conf={cloud:r.cloud,ai:r.ai,tutorLinked:r.tutorLinked};off=false;mirror.identity();
}
function toast(msg){
 clearTimeout(toastTimer);const el=$('#toast');el.hidden=false;el.textContent=msg;
 toastTimer=setTimeout(()=>el.hidden=true,4300);
}
const installer=standalone?null:installUI(window,()=>{
 document.querySelectorAll('.app-get').forEach(button=>{button.hidden=true});
});
function installButton(){
 if(!installer||installer.installed())return '';
 const label=t('تثبيت التطبيق','Install app');
 return `<button type="button" class="app-get" data-act="install" title="${label}" aria-label="${label}" aria-haspopup="dialog">${installIcon('download')}<span>${label}</span></button>`;
}
function chrome(section){
 document.documentElement.dir=t('rtl','ltr');document.documentElement.lang=t('ar','en');
 const items=[
  ['home','House',t('الرئيسية','Home')],
  ['academy','GraduationCap',t('الأكاديمية','Academy')],
  ['workspace','Gauge',t('المختبر','Lab')],
  ['tutor','Sparkles',t('المساعد','Assistant')],
  ['profile','CircleUserRound',t('حسابي','Account')]];
 const active=ownerPages.has(section)?'admin':items.some(x=>x[0]===section)?section:
  ['saved','plan','downloads','pilot','experts','sessions','ask','invite','discussion','expert-maps','book','inbox','room'].includes(section)?'profile':
  ['fieldwise','field','engineering-lab','field-analysis','reports','record','inspection','review','activities','sim','lab','diagrams'].includes(section)||section==='management'&&url()[1]?'workspace':'academy';
 const pageTitle=items.find(x=>x[0]===active)?.[2]||'ExpertBridge';
 document.title=(section==='saved'?t('مكتبتي','My library'):pageTitle)+' | ExpertBridge';
 const brand=`<a class="brand" dir="ltr" href="#home" aria-label="ExpertBridge"><img src="mark.svg" alt=""><span>ExpertBridge<small>FIELDWISE</small></span></a>`;
 const find=t('ابحث عن موضوع أو أداة','Search topics or tools'),more=t('المزيد','More');
 $('#header').innerHTML=`<div class="rail">${brand}<nav class="studio-nav" aria-label="${t('التنقل الرئيسي','Main navigation')}">
 ${items.map(([p,ic,txt,short])=>`<a href="#${p}" ${active===p?'aria-current="page"':''}>${I(ic,20)}<span>${txt}</span>${short?`<span class="st-abbr">${short}</span>`:''}${p==='profile'&&upcoming().length?`<i>${upcoming().length}</i>`:''}</a>`).join('')}</nav>
 <div class="rail-end">${adminLink()}${!standalone?link('saved',t('مكتبتي','My library'),'Bookmark','bare'):''}${link('plan',t('خطتي','My plan'),'Target','bare')}${btn('privacy',t('الخصوصية والبيانات','Privacy & data'),'ShieldCheck','bare')}</div></div>
 <div class="wrap top st-top">${brand}
 <button type="button" class="st-find" data-act="studio-search" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k" aria-label="${find}">${I('Search',20)}<span>${find}</span><kbd dir="ltr">Ctrl K</kbd></button>
 <div class="actions">${installButton()}${btn('lang',t('EN','عربي'),'Globe','bare lang')}${standalone?btn('offline-info',t('دون إنترنت','Offline'),'Info','bare offline-label'):user?btn('account',`<bdi>${esc(user.name||t('حسابي','Account'))}</bdi>`,'CircleUserRound','btn soft account'):btn('auth',t('تسجيل الدخول','Sign in'),'CircleUserRound','btn sign')}
 <button type="button" class="st-more" aria-haspopup="dialog" aria-label="${more}" title="${more}" data-act="more"><svg aria-hidden="true" width="22" height="20" viewBox="0 0 24 20" fill="currentColor"><circle cx="4" cy="10" r="2"/><circle cx="12" cy="10" r="2"/><circle cx="20" cy="10" r="2"/></svg></button></div></div>`;
 $('#foot').innerHTML=`<div class="wrap row"><span dir="ltr">ExpertBridge · Fieldwise</span>${standalone?'':btn('shell',shellStatus(),savedShell?'CheckCircle2':'Wifi','bare shell-status')}${btn('privacy',t('الخصوصية والبيانات','Privacy & data'),'ShieldCheck','bare')}</div>${['field','stage','engineering-lab','activities','management','lesson','lab'].includes(section)?`<button type="button" class="cc-launch" data-act="context-open" aria-haspopup="dialog" aria-label="${t('اسأل ExpertBridge داخل التطبيق','Ask ExpertBridge inside the app')}">${I('Sparkles',23)}<span>${t('اسأل المساعد','Ask assistant')}</span></button>`:''}`;
}
function gallery(){
 return `<div class="grid">${courses.filter(c=>selected==='all'||selected===c.category).map(c=>{
  const n=score(c),i=c.units.findIndex((_,i)=>progress()[unitKey(c,i)]!==true);
  return `<a href="#roadmap/lesson-${unitKey(c,Math.max(i,0))}" class="card">${artwork(c.id)}
   <div class="pad"><small>${cat(c.category)}</small><h3>${tr(c.title)}</h3><p>${tr(c.sub)}</p>
   ${n?`<progress max="3" value="${n}"></progress>`:''}
   <div class="row"><span class="when">${I('BookOpen',16)} ${n?`${n} / 3 ${t('مكتمل','complete')}`:t('٣ دروس','3 lessons')}</span><span class="circle">${arrow()}</span></div></div></a>`;
 }).join('')}</div>`;
}
function profile(){
 const entry=standalone?btn('offline-info',t('النسخة المحلية','Offline edition'),'Info','btn soft'):user?btn('account',t('إعدادات الحساب','Account settings'),'CircleUserRound','btn'):btn('auth',t('تسجيل الدخول','Sign in'),'CircleUserRound','btn');
 const item=(to,text,ic)=>link(to,I(ic,20)+'<span><strong>'+text+'</strong></span>'+arrow(),'','st-row');
 const block=(name,body)=>`<section class="st-group"><h2>${name}</h2><div>${body}</div></section>`;
 return `<article class="studio ea"><header class="st-head"><div><h1>${t('حسابي','My account')}</h1><p dir="auto">${esc(user?.name||t('التعلّم على هذا الجهاز','Learning on this device'))}</p></div>${entry}</header>
  <div class="st-pairs">
  ${block(t('تعلّمي','My learning'),item('saved',t('مكتبتي وملاحظاتي','Library and notes'),'Bookmark')+item('plan',t('خطتي والتقدّم','Plan and progress'),'Target')+item('career',t('الاستعداد المهني','Career readiness'),'GraduationCap')+item('roadmaps/skills',t('تقييم المهارات','Skills assessment'),'ListChecks'))}
  ${standalone?'':block(t('الخبراء والتواصل','Experts and messages'),item('experts',t('دليل الخبراء','Find experts'),'UsersRound')+item('sessions',t('جلساتي','My sessions'),'CalendarDays')+item('inbox',t('رسائلي','Messages'),'Send')+(expertMapAllowed(user)?item('expert-maps',t('خرائطي الخاصة','My private roadmaps'),'BookOpen'):''))}
  ${block(t('أدواتي','My tools'),item('fieldwise','Fieldwise AI','Gauge')+item('reports',t('تقاريري','My reports'),'ClipboardList')+(standalone?'':item('downloads',t('التنزيلات والتحديثات','Downloads and updates'),'RefreshCw')+item('pilot',t('تجربة المهندسين','Engineer pilot'),'ListChecks')))}
  </div><div class="ea-actions">${adminLink()}${btn('privacy',t('الخصوصية والبيانات','Privacy and data'),'ShieldCheck','bare')}</div></article>`;
}
function home(){
 const b=upcoming()[0],prompt=nextLesson(progress(),user?.enrolled.at(-1)),started=Object.keys(progress()).length>0;
 return studio.home()+`
 ${b?`<div class="row prompt"><span>${I('CalendarCheck')} ${status(b.status)} · ${esc(b.other)} ${when(b)}</span>${link('sessions',t('جلساتي','Sessions'),'','bare')}</div>`:''}
 ${started&&prompt?`<div class="row prompt"><span>${I('BookOpenCheck')} ${t('تابع تعلّمك','Continue learning')} · ${tr(lookup(prompt).u.name)}</span>${link('lesson/'+prompt,t('متابعة','Continue')+' '+arrow(),'','bare')}</div>`:''}
`;
}
function studyFeature(){
 const b=upcoming()[0];
 return ` <div class="feature">
 <section class="hero"><div class="intro"><span class="eyebrow">${I('SlidersHorizontal',17)}${t('مختبر تفاعلي','Interactive lab')}</span>
 <h2>${t('شلون تقرأ إشارة <br><bdi dir="ltr">4–20 mA</bdi>؟','How do you read a <br>4–20 mA signal?')}</h2>
 <p>${t('حرّك المؤشر وشوف شلون يتغيّر الضغط على مقياس من 0 إلى 10 بار.','Move the slider to see how pressure changes on a 0–10 bar gauge.')}</p>
 ${link('lesson/loop-0',t('ابدأ الدرس','Start lesson'),'Play','btn white')}</div>${dial(t,current)}</section>
 <section class="panel meet"><div class="row"><span class="block-icon">${I(b?'CalendarCheck':'Video',25)}</span><small class="tag">${b?status(b.status):t('جلسة فردية','One-to-one')}</small></div>
 <div><h2>${b?esc(b.other):t('تعلّم مع صديق','Learn with a friend')}</h2>${b?`${when(b)}<p>${esc(b.topic.slice(0,65))}</p>`:`<p>${t('حدّد موعداً وأرسل رابطاً خاصاً. بعد تأكيد الحجز، التَقيا بالصوت أو الفيديو.','Pick a time and share a private link. Confirm the request, then meet by voice or video.')}</p>`}</div>
 <div class="stack">${b?link('sessions',t('إدارة الحجز','Manage booking'),'CalendarDays'):btn('slot',t('أنشئ موعداً خاصاً','Create private slot'),'CalendarPlus')}${user?link('sessions',t('عرض جلساتي','All sessions')+' '+arrow(),'','bare'):btn('guest',t('جرّب بدون إيميل','Try without email'),'','bare')}</div></section>
 </div>
`;
}
function coursePage(){
 return head(t('الدورات','Courses'),t('اختر مساراً. في كل درس مثال وتمرين وسؤال قصير.','Each lesson includes an example, an exercise and a quick check.'))+
 `<div class="filters">${['all',...courses.map(c=>c.category)].map(k=>btn('filter',k==='all'?t('الكل','All'):cat(k),'',k===selected?'btn':'btn plain',k)).join('')}</div>`+gallery()+`<div class="course-feature">${studyFeature()}</div>`;
}
function lesson(x){
 const {c,u,i,key}=x, joined=user?.enrolled.includes(c.id), next=c.units[i+1]?`lesson/${unitKey(c,i+1)}`:'plan', done=progress()[key];
 const result=done===undefined?'':`<div class="explain ${done?'correct':''}" role="status"><b>${done?t('إجابة صحيحة','Correct'):t('راجع الفكرة وجرّب مجدداً','Review and try again')}</b><p>${tr(u.why)}</p>${done?link(next,(i===2?t('عرض خطتي','View my plan'):t('الدرس التالي','Next lesson'))+' '+arrow()):''}</div>`;
 return `${head(tr(c.title),cat(c.category),link('courses',t('كل الدورات','All courses'),'LibraryBig','bare'))}
 <div class="split"><aside class="panel syllabus"><div class="row"><h3>${t('الدروس','Lessons')}</h3><small>${score(c)} / 3</small></div>
 <progress value="${score(c)}" max="3"></progress>${c.units.map((p,j)=>link('lesson/'+unitKey(c,j),tr(p.name),progress()[unitKey(c,j)]?'CircleCheck':'CirclePlay',j===i?'step now':'step')).join('')}
 <p class="hint">${standalone?t('تُحفظ النتائج في هذا المتصفح إذا سمح بالتخزين المحلي.','Progress stays in this browser if local storage is available.'):user?user.trial?t('التقدّم مؤقت للضيف.','Guest progress is temporary.'):t('تُحفظ النتائج في حسابك.','Results saved to your account.'):t('النتائج في هذا المتصفح. سجّل الدخول قبل الحل لحفظها بحسابك.','Results stay in this browser. Sign in before answering to save to your account.')}</p></aside>
 <div class="stack"><article class="panel article"><small>${t('الدرس','Lesson')} ${i+1} / 3</small><h2>${tr(u.name)}</h2><p>${tr(u.body)}</p>
 ${c.id==='loop'&&i<2?`<section class="lab">${dial(t,current)}<div><small>${t('مقياس خطّي','Linear scale')}</small><h3 dir="ltr">4–20 mA → 0–10 bar</h3><p dir="ltr">(mA − 4) ÷ 16 × 10</p></div></section>`:''}
 ${note(tr(u.task),'Lightbulb')}
 ${ask.callout(c.id,i,'lesson')}
 ${!standalone&&key==='loop-0'?`<div class="clip"><h3>${I('MonitorPlay')} ${t('شرح مرئي صامت · 30 ثانية','Visual walkthrough · 30s, silent')}</h3>${joined?`<video playsinline controls preload="metadata" aria-label="${tr(u.name)}" src="/api/film/${t('ar','en')}"></video>`:btn('join',t('انضم مجاناً لمشاهدة الفيديو','Join free to watch'),'Play','btn soft',c.id)}</div>`:''}
 </article>
 <form class="panel stack" data-form="answer" id="quiz"><h3>${tr(u.question)}</h3>${u.options.map((pair,k)=>`<label class="option"><input type="radio" name="option" value="${k}" required><bdi>${tr(pair)}</bdi></label>`).join('')}<div><button class="btn">${t('تحقق من الإجابة','Check answer')}</button></div>${result}</form>${link('lab/'+c.id,t('طبّق الدرس على حالة عملية','Try a practical case'),'CircuitBoard','btn soft')}</div></div>`;
}
function plan(){
 let p=progress(), count=Object.values(p).filter(Boolean).length, next=nextLesson(p,user?.enrolled.at(-1)), x=lookup(next||'loop-0');
 return head(t('خطتي التعليمية','My learning plan'),t('الأولوية للأسئلة التي أخطأت فيها، ثم الدروس المتبقية.','Review missed questions first, then continue unfinished lessons.'))+maps.paths.progressPanel()+lab.summary()+
 `<div class="split"><aside class="panel stack"><h2>${t('الدروس القصيرة','Short lessons')} · <bdi>${count} / 12</bdi></h2>
 ${courses.map(c=>`<a class="line" href="#lesson/${unitKey(c,0)}"><span class="row">${tr(c.title)} <small>${score(c)}/3</small></span><progress max="3" value="${score(c)}"></progress></a>`).join('')}
 ${user?`<form class="stack" data-form="goal"><label>${t('هدفي هذا الأسبوع','My goal this week')}<textarea name="goal" maxlength="160">${esc(user.goal)}</textarea></label><button class="btn soft">${t('حفظ الهدف','Save goal')}</button></form>`:note(t('نتائج الزائر تبقى على هذا الجهاز.','Visitor progress stays on this device.'))+btn('erase',t('امسح التقدّم المحلي','Clear local progress'),'','bare')}</aside>
 <div class="stack"><article class="panel article"><small>${next?p[next]===false?t('بحاجة إلى مراجعة','Needs review'):t('الخطوة المقترحة','Recommended next'):t('أكملت جميع الدروس','All lessons complete')}</small>
 <h2>${next?tr(x.u.name):t('طبّق ما تعلّمته مع زميل','Practise with a partner')}</h2>
 ${next?`<p>${tr(x.c.title)}</p>${note(tr(x.u.task),'Lightbulb')}${link('lesson/'+next,t('افتح الدرس','Open lesson')+' '+arrow())}`:plus()}</article>
 <article class="panel stack"><h3>${I('Sparkles')} ${t('المساعد الذكي','AI tutor')}</h3>
 <p>${t('راجع الدرس المقترح، جرّب مثالاً أو اختبر فهمك.','Review the suggested lesson, try an example or test your understanding.')}</p>
 ${link('tutor/lesson-'+x.key,t('اسأل المساعد','Ask AI'),'Sparkles','btn soft')}</article></div></div>`;
}




function invitation(s){return location.origin+'/#invite/'+(user.trial?'trial':'cloud')+'/'+s.id+(inviteCases.get(s.id)||'')}
function slotCard(s){
 return `<article class="panel stack"><div class="row"><small>${s.private?t('دعوة خاصة','Private invitation'):t('موعد عام','Public slot')}</small>${btn('withdraw',t('حذف الموعد','Remove'),'X','bare red',s.id)}</div>
 ${when(s)}${inviteCases.has(s.id)?link('lab'+inviteCases.get(s.id),t('التمرين المرفق','Attached exercise'),'CircuitBoard','bare'):''}${s.private?`<div class="copy"><input aria-label="${t('رابط الدعوة','Invitation link')}" readonly dir="ltr" value="${esc(invitation(s))}">${btn('copy',t('نسخ الرابط','Copy link'),'Copy','btn soft',s.id)}</div><p class="hint">${t('شارك الرابط مع شخص تثق به فقط. انتظر طلبه هنا ثم أكّد الحجز.','Share only with someone you trust. Wait for their request here and confirm it.')}</p>`:''}</article>`;
}
function bookingCard(b){
 const related=parseCaseTag(b.topic);
 let live=openBooking(b), before=Date.parse(b.start)-Date.now(), buttons='';
 if(live&&b.status==='requested'&&b.host)buttons+=btn('confirm',t('تأكيد الحجز','Confirm'),'Check','btn',b.id);
 if(live&&b.status==='confirmed'&&before<=600000)buttons+=link('room/'+b.id,t('دخول الجلسة','Join room'),'Video');
 if(live&&b.status==='confirmed')buttons+=btn('calendar',t('أضف للتقويم','Add to calendar'),'CalendarPlus','btn soft',b.id);
 if(related)buttons+=link('lab/'+related.id+'/'+related.v,t('افتح التمرين','Open case'),'CircuitBoard','btn plain');
 if(live&&before>0&&(b.host||user.trial||before>86400000))buttons+=btn('cancel',t('إلغاء الحجز','Cancel'),'','btn plain red',b.id);
 if(!live&&b.host&&b.status==='confirmed')buttons+=btn('complete',t('تحديد كمكتمل','Mark complete'),'Check','btn soft',b.id);
 return `<div class="panel stack"><div class="row"><small>${b.host?t('أنت المضيف','Hosting'):t('أنت المتعلّم','Learning')}</small><span class="tag">${!live&&!['completed','cancelled'].includes(b.status)?t('انتهى الوقت','Ended'):status(b.status)}</span></div><h3><bdi>${esc(b.other)}</bdi></h3>${when(b)}<p class="casebrief" dir="auto">${esc(b.topic)}</p>
 ${live&&b.status==='confirmed'&&before>600000?`<p>${t('تفتح الغرفة قبل الموعد بعشر دقائق.','Rooms open ten minutes before the start.')}</p>`:''}${buttons?`<div class="actions">${buttons}</div>`:''}</div>`;
}
function sessions(){
 const start=head(t('جلساتي','My sessions'),zone(),`<div class="actions">${ask.inboxLink()}${user?btn('refresh',t('تحديث','Refresh'),'RefreshCw','bare'):''}${plus()}</div>`);
 if(!user)return start+welcome(t('أرسل دعوة لجلسة خاصة','Invite a learning partner'),t('اختر وقت الجلسة وشارك الرابط مع صديقك، ثم أكّد طلبه هنا.','Choose a time, share your link, then confirm the request here.'),'slot');
 let past=user.bookings.filter(b=>!openBooking(b));
 return start+(user.trial?note(trialNote()):note(t('يمكن للمتعلّم الإلغاء قبل أكثر من 24 ساعة. يمكن للمضيف الإلغاء حتى بدء الجلسة.','Learners can cancel more than 24 hours ahead. Hosts can cancel before the start.')))+`
 <div id="agenda"><div class="two"><section class="stack"><h2>${t('الحجوزات','Bookings')}</h2>${upcoming().map(bookingCard).join('')||`<div class="panel empty">${I('CalendarDays',32)}<p>${t('ما عندك حجوزات قادمة. ستظهر طلبات الحجز هنا تلقائياً.','No upcoming bookings. New requests will appear here automatically.')}</p>${link('experts',t('استكشف الخبراء','Explore experts')+' '+arrow(),'','bare')}</div>`}</section>
 <section class="stack"><h2>${t('مواعيدي المتاحة','My available slots')}</h2>${user.slots.map(slotCard).join('')||`<div class="panel empty">${I('CalendarPlus',32)}<p>${t('أنشئ موعداً حتى يصلك طلب حجز.','Add a slot to receive a booking request.')}</p>${plus()}</div>`}</section></div>
 ${past.length?`<details><summary>${t('السجل','History')} (${past.length})</summary><div class="two">${past.reverse().map(bookingCard).join('')}</div></details>`:''}</div>`;
}
function welcome(title,sub,target='',mode=''){
 return `<article class="panel empty center"><span class="block-icon">${I('UsersRound',28)}</span><h2>${title}</h2><p>${sub}</p><div class="actions">${mode!=='cloud'?btn('guest',t('الدخول كضيف','Continue as guest'),'UserRound','btn',target):''}${mode!=='trial'&&conf.cloud?btn('auth',t('حساب دائم','Use account'),'CircleUserRound',mode==='cloud'?'btn':'btn soft',target):''}</div>${mode==='cloud'&&!conf.cloud?note(message('cloud_off')):''}</article>`;
}
async function experts(){
 const [,key,v]=url(),area=findArea(key);
 const all=await api('experts'),list=area?all.filter(x=>x.category===area.category):all;
 const ref=area&&/^[0-3]$/.test(v)?'/'+key+'/'+v+(url()[3]==='field'&&track(key)?'/field':''):'';
 const share=area&&ref?btn('withFriend',t('تدرّب مع صديق','Practise with a friend'),'CalendarPlus','btn',key+'-'+v):plus();
 const picker='<div class="filters">'+link('experts',t('الكل','All'),'',area?'btn plain':'btn')+areas.map(a=>link('experts/'+a.id+(a===area&&ref?'/'+v:''),tr(a.label),'',area===a?'btn':'btn plain')).join('')+'</div>';
 const apply=()=>user?.approved?plus():user?.application?note(t('حالة طلبك','Application status')+' • '+esc(({submitted:t('تم الاستلام','Received'),reviewing:t('قيد المراجعة','In review'),approved:t('مقبول','Approved'),rejected:t('غير مقبول','Declined')})[user.application])):btn('apply',t('تقدّم كخبير','Apply as an expert'),'UserRoundPlus');
 return head(t('الخبراء','Experts'),t('الجلسات العامة في النسخة التجريبية مجانية.','Public sessions are free during the beta.'),'<div class="actions">'+link('sessions',t('جلساتي','My sessions'),'CalendarDays','btn soft')+ask.inboxLink()+apply()+(expertMapAllowed(user)?link('expert-maps',t('خرائطي الخاصة','My private roadmaps'),'BookOpen','btn soft'):'')+'</div>')+picker+(area&&ref?note(t('عند اختيار موعد، نجهّز سؤال التمرين في خانة الموضوع لتراجعه قبل إرسال طلبك.','Pick a time to review and edit your practice question before submitting.')):'')+
 (list.length?`<div class="two">${list.map(x=>`<article class="panel stack"><small>${cat(x.category)}</small><h2>${esc(x.display_name)}</h2><b>${esc(t(x.headline_ar,x.headline_en))}</b><p>${esc(t(x.bio_ar,x.bio_en))}</p>${link('book/'+x.user_id+ref,t('الأوقات المتاحة','Available times'),'CalendarDays')}</article>`).join('')}</div>`:
 `<section class="panel empty center"><span class="block-icon">${I('UsersRound',28)}</span><h2>${t('باب التقديم للخبراء مفتوح','Expert applications are open')}</h2><p>${t('ماكو خبراء متاحين ضمن هذا الاختيار حالياً. تُراجع الطلبات قبل عرض الأسماء. تگدر الآن تستضيف جلسة خاصة مع زميل.','No experts match this selection yet. Profiles are reviewed before publication. You can host a private session with a colleague now.')}</p>${share}</section>`);
}
async function book(mode,id,expert=false){
 const path=url(),[track,version]=path.slice(expert?2:3);
 const prefill=track&&/^[0-3]$/.test(version)?(expert&&path[4]==='consult'?(ask.bookingText(track,version)||lab.prompt(track,version,false)):expert&&path[4]==='field'?question(track,+version,en):lab.prompt(track,version,expert)):'';
 const top=head(expert?t('احجز مع خبير','Book an expert'):t('دعوة إلى جلسة خاصة','Private invitation'),zone());
 if(!/^[\da-f-]{36}$/.test(id)||!['cloud','trial'].includes(mode))return missing();
 if(!user)return top+welcome(mode==='trial'?t('انضم باسم مستعار','Join with an alias'):t('سجّل الدخول لعرض الموعد','Sign in for details'),mode==='trial'?trialNote():t('الدعوة للحسابات الدائمة. يظهر اسمك للمضيف عند طلب الحجز.','Account required. The host sees your display name when you book.'),'',mode);
 if((mode==='trial')!==!!user.trial)return top+note(mode==='trial'?t('دعوة ضيف. افتح الرابط في نافذة خاصة باسم مستعار.','This is a guest invite. Open it in a private window.'):t('هذا الحجز يتطلب حساباً دائماً. افتح الرابط في نافذة خاصة وسجّل الدخول.','Account required. Open this link in a private window and sign in.'))+link('sessions',t('جلساتي','My sessions'));
 if(user.slots.some(s=>s.id===id)||upcoming().some(b=>b.slot===id))return top+note(t('هذا الموعد موجود في جلساتك.','This is already on your calendar.'))+link('sessions',t('جلساتي','My sessions'));
 const slots=await api('availability',expert?{expert:id}:{invite:id});
 if(!slots.length)return top+note(t('لا يوجد وقت متاح. قد تكون الدعوة منتهية أو محجوزة.','No slots available. This invitation may have expired or already been claimed.'))+link('sessions',t('جلساتي','My sessions'));
 const policy=t('سيظهر الاسم والموضوع للمضيف. لا تُدخل معلومات حساسة. الحجز يحتاج تأكيده.','The host sees your name and topic and must confirm. Leave out sensitive details.')+(!user.trial?t(' إلغاء المتعلّم متاح قبل الموعد بأكثر من 24 ساعة.',' Learners can cancel more than 24 hours ahead.'):'');
 return top+`<form class="panel stack compact" data-form="book"><h2>${esc(slots[0].name)}</h2>${slots.map((s,i)=>`<label class="option"><input type="radio" required name="id" value="${s.id}" ${i?'':'checked'}>${when(s)}</label>`).join('')}<label>${t('موضوع الجلسة','Session topic')}<textarea name="topic" required minlength="3" maxlength="500" placeholder="${t('مثلاً، مراجعة إشارات القياس','For example, review instrument signals')}">${esc(prefill)}</textarea></label>${note(policy)}<button class="btn">${t('طلب الحجز','Request booking')}</button></form>`;
}




function room(id){
 const b=upcoming().find(x=>x.id===id&&x.status==='confirmed'&&Date.parse(x.start)-600000<=Date.now());
 if(!b)return note(message('outside_window'))+link('sessions',t('جلساتي','Sessions'));
 return head(esc(b.other),when(b),link('sessions',t('الخروج','Leave'),'PhoneOff','btn plain red'))+
 `<div class="panel stack">${note(t('الاتصال مباشر بين الجهازين. قد يظهر عنوان الشبكة للطرف الآخر ويُستخدم خادم STUN من Google للاتصال. التطبيق لا يسجّل المكالمة.','Direct calls may reveal your network address to your peer and use a Google STUN server. The app does not record calls.'),'LockKeyhole')}
 <div class="stage"><video id="remote" autoplay playsinline></video><video id="self" autoplay muted playsinline></video><p id="callStatus" role="status">${t('اختر طريقة الدخول','Choose how to join')}</p></div><div id="controls" class="actions">
 ${btn('video',t('صوت وفيديو','Video call'),'Video','btn',id)}${btn('audio',t('صوت فقط','Audio only'),'Mic','btn soft',id)}</div></div>${ask.room(b)}`;
}
function offlineInfo(){
 return `<section class="panel stack"><p>${t('هذه النسخة تعمل على جهازك. استخدم الهندسة والميدان والتمارين والعقود، وصدّر النماذج قبل إغلاق الملف. تسجيل الدخول والمزامنة والمكالمات تحتاج النسخة المتصلة.','This copy runs on your device. Use engineering, field tools, practice and contracts. Export forms before closing. Sign-in, sync and calls require the online app.')}</p><div class="actions">${link('home',t('الأقسام الهندسية','Engineering'),'House','btn soft')}${link('management',t('الإدارة والعقود','Contracts'),'BriefcaseBusiness','btn soft')}</div></section>`;
}
function connectionNotice(){
 if(standalone||!off)return '';
 return `<div class="net-banner" role="status">${I('Wifi',18)}<span>${t('تعذّر الاتصال بالحسابات. يمكنك متابعة التمارين والحسابات الهندسية على جهازك.','Accounts are unavailable. Exercises and calculators still work on this device.')}</span>${btn('refresh',t('إعادة الاتصال','Reconnect'),'RefreshCw','bare')}</div>`;
}
function missing(){return `<div class="panel stack">${t('الرابط غير صالح.','Invalid link.')}${link('home',t('الرئيسية','Home'))}</div>`}
async function resources(){
 const d=await api('resources');
 return `<section class="op-panel platform-panel"><h1>${t('مكتبة الموارد التعليمية','Learning resources')}</h1>
 ${d.announcement?.[t('ar','en')]?`<p class="note">${esc(d.announcement[t('ar','en')])}</p>`:''}
 ${d.rows.map(c=>`<details class="platform-edit"><summary><bdi>${esc(t(c.title_ar,c.title_en))}</bdi></summary><p class="platform-body" dir="auto">${esc(t(c.body_ar,c.body_en))}</p></details>`).join('')||`<p>${t('لا توجد موارد منشورة بعد.','No published resources yet.')}</p>`}</section>`;
}
async function downloads(){
 const d=await api('releases');
 return `<section class="op-panel platform-panel"><h1>${t('التنزيلات والتحديثات','Downloads & updates')}</h1>
 <p>${t('استخدم التثبيت من المتصفح الآن، أو نزّل حزمة منشورة بعد مراجعة متطلبات التوقيع.','Install the web app now, or choose a published package after reviewing its signing requirements.')}</p><p><a class="btn" href="/install.html">${t('تثبيت تطبيق الويب','Install web app')}</a></p>
 ${d.rows.filter(r=>validReleaseLink(r.download_url)).map(r=>`<article class="platform-edit"><h3><bdi>${esc(r.platform)} · ${esc(r.version)}</bdi> · ${r.stage==='preview'?t('تجريبي','Preview'):t('مستقر','Stable')}</h3><p class="platform-body">${esc(t(r.notes_ar,r.notes_en))}</p><a class="btn plain" href="${esc(r.download_url)}" target="_blank" rel="noopener noreferrer">${t('فتح رابط GitHub','Open GitHub link')}</a></article>`).join('')||`<p>${t('لا توجد حزم أصلية منشورة بعد.','No native packages published yet.')}</p>`}</section>`;
}
let studyOrigin='';
async function render(top=false){
 const id=++version,[page='home',a,b]=url(), section=page||'home';
 if((['equipment','specialty'].includes(section)&&a)||(section==='roadmaps'&&a?.startsWith('path-')))studyOrigin=section+'/'+a;
 else if(['case','roadmap'].includes(section)){
  // Keep the return link for each history entry, including reloads and back navigation.
  const h=history.state;
  if(typeof h?.studyOrigin==='string')studyOrigin=h.studyOrigin;
  else if(studyOrigin){try{history.replaceState({...h,studyOrigin},'')}catch{}}
 }else studyOrigin='';
 maps.from(studyOrigin);
 if(call){call.close();call=null}
 contextChat.close();
 $('#dialog').close?.();
 if(section!=='admin')ops.forget();
 if($('#dialog').querySelector?.('.op-confirm'))$('#dialog').replaceChildren();
 if(section==='admin'||section==='pilot-dashboard'||$('#main').querySelector?.('.ops,.ex-report'))$('#main').innerHTML=`<p role="status">${t('جارٍ التحميل…','Loading…')}</p>`;
 chrome(section);
 mirror.identity();
 fw.checkUser();ask.identity();desk.check();tutor.identity();em.identity();
 const routes={home,profile,
  specialty:()=>url().length<=2?maps.paths.trackPage(a):missing(),
  equipment:()=>url().length<=2?maps.paths.assetPage(a):missing(),
  case:()=>url().length===3?maps.paths.session(a,b,studyOrigin):missing(),
  diagrams:()=>url().length<=3?diagramPage(a,b,{t,link,missing}):missing(),
  fieldwise:studio.fieldwiseHub,academy:()=>maps.study(),workspace:studio.workspace,saved:()=>'<div id="mirror-panel">'+mirror.panel()+'</div>'+studio.saved(),pilot:pilot.page,'pilot-dashboard':pilot.report,sim:()=>cases.page(a),'content-manager':()=>maps.content.page(),'curriculum-review':()=>maps.reviewPage(),'engineering-lab':()=>suite.lab(a),career:()=>suite.career(),'field-analysis':()=>suite.analysisPage(),'site-agent':()=>maps.manager.page(),'knowledge-agent':()=>url().length>1?missing():maps.knowledge.page(),'edit-topic':()=>maps.editor(a,b),activities:()=>({__proto__:null,management:()=>desk.route(),library:()=>desk.library(),practice:()=>lab.catalogue(),lessons:coursePage}[a]?.()||missing()),'expert-maps':()=>url().length>2?missing():em.page(a),resources,downloads,admin:async()=>pilot.adminLink()+await ops.route(a,url().length>2),tutor:()=>url().length>2?missing():tutor.page(a),roadmaps:()=>url().length>2?missing():maps.hub(a),roadmap:()=>url().length===2?maps.detail(a):missing(),management:()=>desk.route(a,b,url().length>3),library:()=>url().length>2?missing():desk.library(a),stage:()=>url().length>5?missing():url().length>3?directoryUI.detail(a,b,url()[3],url()[4]):directoryUI.landing(a,b),ask:()=>{const u=url(),q=u[4]==='quote'?maps.quote(u[5],u[6]):null;return u.length>4&&(!q||q.mentor!==u.slice(0,4).join('/')||u.length!==7)?missing():ask.ask(a,b,u[3],q)},inbox:ask.inbox,discussion:()=>ask.conversation(a),field:()=>directoryUI.strip()+fw.review(a),reports:fw.reports,record:fw.record,inspection:fw.editor,lab:()=>a?lab.page(a,b):directoryUI.strip()+lab.catalogue(),review:()=>lab.review(a),courses:coursePage,lesson:()=>lookup(a)?lesson(lookup(a)):missing(),experts,sessions,plan,book:()=>book('cloud',a,true),invite:()=>book(a,b),room:()=>room(a)};
 let html;
 try{
  const onlineOnly=['pilot','pilot-dashboard','content-manager','curriculum-review','knowledge-agent','site-agent','edit-topic','expert-maps','downloads','resources','admin','sessions','experts','book','invite','inbox','discussion','room'];
  const studyGroup=({__proto__:null,management:'management',library:'library',lab:'practice',courses:'lessons'})[section];
  html=ownerPages.has(section)&&!ownerAccess()?missing():studyGroup&&!a?maps.study(studyGroup):standalone&&onlineOnly.includes(section)?offlineInfo():await (Object.hasOwn(routes,section)?routes[section]():missing());
 }
 catch(e){html=note(message(e))+btn('refresh',t('إعادة المحاولة','Retry'),'RefreshCw')}
 if(id!==version)return;
 $('#main').innerHTML=connectionNotice()+((!a&&["home","","academy","workspace","saved","management","library","lab","courses"].includes(section))?"":maps.banner(url()))+html;
 const design=maps.layout();
 if(document.documentElement?.dataset){document.documentElement.dataset.palette=design.theme;document.documentElement.dataset.tight=String(design.compact)}
 if(section==='edit-topic')maps.agent.targets($('#main .te'));
 if(section==='tutor')void tutor.detectDevice();
 if(section==='room'||section==='discussion')ask.poll();
 if(top){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
}
const dialog=$('#dialog');
dialog.addEventListener('close',()=>{if(!dialog.open){contextChat.close();if(dialog.querySelector('#context-chat,#studio-text,#studio-query,.ex-compare'))dialog.replaceChildren()}});
function modal(title,body){
 dialog.innerHTML=`<div class="row"><h2 id="dialogTitle">${title}</h2>${btn('close',t('إغلاق','Close'),'X','bare')}</div>${body}<p class="red" id="formError" role="alert"></p>`;
 if(!dialog.open)dialog.showModal();
}
function logForm(type='login',next=''){
 const guest=type==='trial',up=type==='signup', name=t('الاسم الظاهر','Display name');
 const title=guest?t('تجربة كضيف','Try as a guest'):up?t('حساب جديد','Create account'):t('تسجيل الدخول','Sign in');
 if(!guest&&!conf.cloud)return modal(title,note(message('cloud_off'))+btn('guest',t('جرّب كضيف','Try as guest'),'','btn',next));
 const invite=url()[0]==='invite';
 modal(title,`<form class="stack" data-form="${type}" data-next="${next}">
 ${guest?note(trialNote()):''}${guest||up?`<label>${guest?t('اسم مستعار','Alias'):name}<input autocomplete="nickname" name="name" required minlength="2" maxlength="50"></label>`:''}
 ${!guest?`<label>${t('البريد الإلكتروني','Email')}<input dir="ltr" type="email" name="email" required autocomplete="email" maxlength="245"></label><label>${t('كلمة المرور','Password')}<input type="password" name="password" required dir="ltr" autocomplete="${up?'new':'current'}-password" minlength="10" maxlength="128"></label><p class="hint">${t('10 أحرف على الأقل.','At least 10 characters.')}${up?t(' الاسم الظاهر يراه من تحجز معه.',' Your booking partner will see your display name.'):''}</p>`:''}
 <button class="btn">${guest?t('متابعة كضيف','Continue as guest'):title}</button>
 ${!guest?btn(up?'auth':'signup',up?t('عندي حساب','Already registered'):t('إنشاء حساب جديد','Create account'),'','bare',next):''}
 ${!guest&&!invite&&next!=='apply'?btn('guest',t('تجربة بدون إيميل','Try without email'),'UserRound','btn plain',next):''}
 ${guest&&conf.cloud&&!invite?btn('auth',t('استخدام حساب دائم','Use an account'),'','bare',next):''}</form>`);
}
function slotForm(key=''){
 const [track,v]=key.split('-');
 const activity=findArea(track)&&/^[0-3]$/.test(v)?track+'/'+v:'';
 if(!user)return logForm('trial',activity?'slot-'+key:'slot');
 const localDate=n=>{const d=new Date(n);return new Date(n-d.getTimezoneOffset()*60000).toISOString().slice(0,16)};
 const now=Date.now();
 modal(t('موعد جديد','New time slot'),`<form data-form="slot" class="stack" data-activity="${activity}">${activity?note(t('ستتضمّن الدعوة رابط التمرين فقط من بيانات التدريب، بدون درجتك أو حلولك.','The invitation includes the exercise without your answers or score.')+' · '+tr(findArea(track).label),'CircuitBoard'):''}<label>${t('تاريخ ووقت البدء','Start time')}<input dir="ltr" required type="datetime-local" name="start" min="${localDate(now+60000)}" max="${localDate(user.trial?user.expires-1800000:now+180*86400000)}" value="${localDate(now+360000)}"></label>
 <small>${zone()}</small><label>${t('المدة','Length')}<select name="minutes">${[30,45,60].map(n=>`<option value="${n}">${n} ${t('دقيقة','min')}</option>`).join('')}</select></label>
 ${user.approved&&!activity?`<label class="option"><input type="checkbox" name="public">${t('إظهار في دليل الخبراء','List in expert directory')}</label>`:''}
 ${note((user.trial?t('اختر موعداً ينتهي قبل','Pick a slot ending by')+' '+esc(nice(user.expires))+'. ':'')+t('الرابط الخاص يتيح لصاحبه رؤية اسمك والوقت وطلب الحجز. تفتح الغرفة قبل الموعد بعشر دقائق بعد تأكيدك.','Anyone with the private link can see your display name and time and request a booking. Rooms open ten minutes early after confirmation.'))}
 <button class="btn">${t('حفظ الموعد','Save slot')}</button></form>`);
}
function applyForm(){
 if(!user)return logForm('login','apply');
 if(user.trial)return modal(t('حساب دائم مطلوب','Account needed'),note(t('للتقديم اخرج من تجربة الضيف أو افتح نافذة خاصة وسجّل الدخول.','Sign out of guest mode or sign in from a private window.')));
 modal(t('طلب الانضمام كخبير','Expert application'),`<form class="stack" data-form="apply"><label>${t('التخصص','Specialty')}<select name="category">${areas.map(c=>`<option value="${c.category}">${cat(c.category)}</option>`).join('')}</select></label><label>${t('الخبرة وماذا ستعلّم','Experience and teaching topics')}<textarea required minlength="20" maxlength="1200" name="text"></textarea></label>${note(t('اكتب 20 حرفاً على الأقل. لا تُرفق بيانات اتصال أو وثائق شخصية. يبقى الطلب خاصاً لحين المراجعة.','At least 20 characters. Omit contact details and identity documents. Applications are reviewed privately.'))}<button class="btn">${t('إرسال الطلب','Apply')}</button></form>`);
}




const ops=operatorConsole({t,esc,btn,link,viewer:trustedViewer,api,modal,toast,render,cat,missing});
const adminLink=()=>ownerAccess()?link('admin',t('لوحة المالك','Owner dashboard'),'ShieldCheck','btn soft'):'';
const em=expertMapUI({t,esc,api,viewer:()=>user,btn,link,go:dest=>go(dest),render,toast});
let mirror;
const onStudyChange=()=>mirror?.schedule();
const shelf=createShelf(trustedViewer,undefined,onStudyChange);
const maps=roadmaps({onStudyChange,shelf,config:()=>conf,api,t,esc,btn,link,english:()=>en,viewer:trustedViewer,standalone,missing});
const suite=engineeringSuite({t,esc,btn,link,maps});
mirror=learningSync({viewer:trustedViewer,maps,shelf,t,esc,btn,modal,toast,render,api,standalone});
const cases=scenarioLab({coach:(id,text)=>tutor.practice(id,text),viewer:trustedViewer,maps,t,esc,btn,link,standalone,missing,toast});
const pilot=createPilot({viewer:trustedViewer,ownerAccess,t,esc,btn,link,missing,api,render,toast});
window.addEventListener('online',()=>mirror.schedule(250));
window.addEventListener('storage',e=>{
 const uid=trustedViewer()?.uid;
 if(uid&&[null,'eb-sync-v1:'+uid,'eb-roadmaps-v1:'+uid,'eb-notebook-v1:'+uid].includes(e.key)){
  maps.reload();shelf.reload();mirror.external();
 }
});
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&!dialog.open&&['saved','home','academy',''].includes(url()[0]))mirror.schedule(400);
});
const studio=createStudio({mirror,maps,t,esc,link,btn,english:()=>en,standalone,modal,toast,shelf,render});
const contextChat=createContextChat({t,esc,link,btn,api,maps,viewer:trustedViewer,config:()=>conf,english:()=>en,modal,dialog,parts:url});
const tutor=createTutor({t,esc,btn,link,english:()=>en,viewer:trustedViewer,config:()=>conf,api,maps,progress,standalone,missing,go:dest=>go(dest),modal,toast});
const desk=management({t,tr,btn,link,esc,viewer:()=>user,render,toast,missing,go:dest=>go(dest)});
const directoryUI=directory({t,tr,btn,link,english:()=>en});
const fw=fieldwise({t,tr,esc,btn,link,head,note,api,viewer:()=>user,english:()=>en,toast,render,go:dest=>go(dest)});
const lab=workshop({t,tr,esc,btn,link,head,arrow,note,api,get,save,viewer:()=>user,english:()=>en,toast,render,go:dest=>go(dest)});
const ask=consultations({t,tr,esc,btn,link,note,head,api,viewer:()=>user,english:()=>en,go:dest=>go(dest),toast,render,nice,lab,slotForm});
const go=dest=>{if(location.hash==='#'+dest)return render();location.hash=dest};
async function join(course){
 if(!user)return logForm('trial','join');
 if(!user.enrolled.includes(course))user=await api('enroll',{course});
 await render();$('.clip')?.scrollIntoView({block:'center'});
}
async function click(act,id,el){
 if(act==='ea-review'){maps.paths.mark(id);await render();if(maps.temporary())toast(t('الحفظ مؤقت على هذا الجهاز','Storage is temporary on this device'));return}
 if(act.startsWith('mirror-'))return mirror.act(act,id);
 if(act.startsWith('pilot-'))return pilot.act(act,id);
 if(act.startsWith('case-'))return cases.act(act,id,el);
 if(/^(adm|ka|cm|sa|te)-/.test(act)&&!ownerAccess())return;
 if(act.startsWith('studio-'))return studio.act(act,id,el);
 if(act==='context-open')return contextChat.open();
 if(act.startsWith('context-'))return contextChat.action(act.slice(8));
 if(act.startsWith('ka-'))return maps.knowledge.act(act.slice(3),id);
 if(act.startsWith('cm-'))return maps.content.act(act.slice(3),id);
 if(act.startsWith('sa-'))return maps.manager.act(act.slice(3),id);
 if(act.startsWith('te-'))return maps.editAction(act.slice(3),el);
 if(act==='install'&&installer){
  modal(t('تثبيت التطبيق','Install app'),'<div class="setup-guide"></div>');
  installer.mount(dialog.querySelector('.setup-guide'),t);
  dialog.scrollTop=0;
  return;
 }
 if(act==='shell')return modal(t('الاستخدام دون إنترنت','Offline access'),`<div class="stack">
  ${note(savedShell?t('اكتمل حفظ واجهة التطبيق والتمارين في هذا المتصفح.','The app interface and exercises are saved in this browser.'):t('لم يتأكد الحفظ بعد. اترك التطبيق مفتوحاً أثناء الاتصال، واستخدم متصفح الهاتف الأساسي.','Saving is not confirmed yet. Leave the app open while connected in your regular browser.'),'Wifi')}
  <p>${t('افتح التطبيق من نفس المتصفح على نفس الجهاز. تتوفر الأقسام الهندسية والميدان ونماذج العقود والحاسبات. قد يمسح المتصفح هذه النسخة عند تنظيف البيانات.','Return in the same browser on this device for engineering, field tools, contract forms and calculators. Clearing site data can remove the saved copy.')}</p>
  <p>${t('تسجيل الدخول والمزامنة والرسائل والجلسات تحتاج اتصالاً. صدّر تقاريرك وسجلّك قبل إغلاق التبويب.','Sign-in, sync, messages and meetings need a connection. Export temporary reports and actions before closing this tab.')}</p>
 </div>`);
 if(standalone&&['offline-info','auth','guest','signup','account','slot','join','ask-invite','apply','withFriend','privacy'].includes(act))return modal(t('نسخة دون إنترنت','Offline copy'),offlineInfo());
 if(act.startsWith('adm-'))return ops.act(act,id);
 if(act.startsWith('tutor-'))return tutor.act(act,id);
 if(act.startsWith('em-'))return em.act(act,id);
 if(act.startsWith('map-'))return maps.act(act,id);
 if(act.startsWith('mg-'))return desk.act(act,id);
 if(act==='section-answer')return directoryUI.answer(id,el);
 if(act==='clear-search'){const input=$('#section-search');input.value='';directoryUI.search(input);input.focus();return}
 if((act==='more'||act==='account')&&isOwnerAccount(user)){try{await sync()}catch{off=true}chrome(url()[0]||'home');if(act==='account'&&!user)return logForm('login')}
 if(act==='more')return modal(t('المزيد','More'),`<div class="stack more-actions">
  ${adminLink()}${expertMapAllowed(user)?link('expert-maps',t('خرائطي الخاصة','My private roadmaps'),'BookOpen','btn soft'):''}
  ${link('saved',t('مكتبتي','My library'),'Bookmark','btn soft')}${link('plan',t('خطتي','My plan'),'Target','btn soft')}
  ${standalone?'':link('sessions',t('جلساتي','My sessions'),'CalendarDays','btn soft')+link('inbox',t('رسائلي','Messages'),'Send','btn soft')+link('downloads',t('التنزيلات والتحديثات','Downloads & updates'),'MonitorPlay','btn plain')+installButton()}
  ${btn('privacy',t('الخصوصية والبيانات','Privacy & data'),'ShieldCheck','bare')}
  ${!user&&!standalone?btn('guest',t('تجربة بدون إيميل','Try without email'),'UserRound','btn plain'):''}</div>`);
 if(act.startsWith('ask-'))return ask.action(act,id);
 if(act.startsWith('fw-'))return fw.act(act.slice(3),id);
 if(act==='calendar')return downloadCalendar(user?.bookings.find(b=>b.id===id));
 if(act==='print')return window.print();
 if(act==='copyBrief'||act==='shareCase')return lab.copy(act,id);
 if(act==='withFriend')return slotForm(id);
 if(act==='close')return dialog.close();
 if(act==='lang'){en=!en;save('eb-en',en);return render()}
 if(act==='privacy')return modal(t('الخصوصية والبيانات','Privacy & data'),`<div class="stack"><p>${t('مدرّب المنهج محلي. إذا اخترت نموذجاً سحابياً، يُرسل سؤالك مع موضوع الدراسة وآخر حوارين إلى المزوّد المعروض. لا تُرفق تقاريرك أو بيانات حسابك تلقائياً.','Course tutor runs locally. If you choose a cloud model, your question, learning topic and up to two prior exchanges go to the displayed provider. Reports and account details are never attached automatically.')}</p><p>${trialNote()}</p><p>${t('يمكنك مزامنة تقدم الخرائط وملاحظاتك وعلاماتك اختيارياً من مكتبتي. يحفظ المتصفح اللغة وتقدّم الزائر والملاحظات والعلامات المحلية. امسح الملاحظات من «مكتبتي» عند استخدام جهاز مشترك. قراءات Fieldwise وسجل الإدارة ونتائج الحاسبات مؤقتة في التبويب. احتفظ بملفات التصدير بمكان خاص. عند اختيار الحفظ بالحساب يُرسل التقرير إلى قاعدة البيانات الخاصة. يستخدم تسجيل الدخول ملف ارتباط محمياً. تحفظ Supabase بيانات الحساب والتعلّم والحجز. يرى طرفا الجلسة الاسم والموضوع والوقت. الرسائل الخاصة تُحفظ للمشاركين، ومحادثة الجلسة مؤقتة. لا تضع معلومات شخصية أو سرية في الحقول.','My library offers opt-in sync for roadmap progress, notes and bookmarks. Browser storage holds language, visitor results, bookmarks and notes. Clear notes in My library on shared devices. Fieldwise readings, action register and calculators are temporary in this tab. Keep exports private. Only saving to your account sends the report to the private database. A protected cookie manages sign-in. Supabase stores account, study and booking data. Both participants see names, topic and time. Direct messages are stored for participants. Room chat is temporary. Omit personal or confidential details.')}</p>${!user?btn('erase',t('مسح تقدّم الزائر','Clear visitor progress'),'','btn plain'):''}</div>`);
 if(act==='erase'){if(confirm(t('مسح التقدّم والملاحظات والعلامات ونتائج المحاكاة المحلية وإيقاف المزامنة هنا؟ تبقى نسخ الحساب المحفوظة.','Delete local progress, notes, bookmarks and simulation results and stop sync here? Saved account copies will remain.'))){local={};save('eb-learn',{});mirror.reset();cases.clear();lab.erase();maps.clear();shelf.clear();return render()}return}
 if(act==='account')return modal(esc(user.name),`<div class="stack">${adminLink()}${link('saved',t('مكتبتي','My library'),'Bookmark','btn soft')}${link('plan',t('خطتي','My plan'),'Target','btn soft')}${link('sessions',t('جلساتي','My sessions'),'CalendarDays','btn soft')}${ask.inboxLink()}${note(user.trial?trialNote():t('حساب دائم. سجّل الخروج عند استخدام جهاز مشترك.','Account session. Sign out on shared devices.'))}${btn('logout',t('تسجيل الخروج','Sign out'),'LogOut','btn plain red')}</div>`);
 if(act==='logout'){await api('logout',{});syncSequence++;ops.forget();user=null;lab.setUser(null);inviteCases.clear();conf.ai=false;conf.tutorLinked=false;tutor.identity();em.identity();dialog.close();return go('home')}
 if(act==='auth'||act==='guest'||act==='signup')return logForm(act==='auth'?'login':act==='guest'?'trial':act,id);
 if(act==='filter'){selected=id;return render()}
 if(act==='join')return join(id);
 if(act==='apply')return applyForm();
 if(act==='slot')return slotForm();
 if(act==='refresh'){
  const prior=user?.uid;
  await sync();
  if(prior===user?.uid&&el.closest?.('.net-banner')){
   el.closest('.net-banner').remove();chrome(url()[0]||'home');
   return toast(t('تم الاتصال','Connected'));
  }
  return render();
 }
 if(act==='copy'){
  const field=el.closest('.copy').querySelector('input');
  field.select();
  try{await navigator.clipboard.writeText(field.value);toast(t('تم نسخ الرابط','Link copied'))}
  catch{toast(t('الرابط محدّد. انسخه يدوياً.','Link selected. Copy it manually.'))}
  return;
 }
 if(['confirm','cancel','withdraw','complete'].includes(act)){
  if(['withdraw','cancel'].includes(act)&&!confirm(t('تأكيد الإلغاء؟','Confirm cancellation?')))return;
  user=await api(act,{id});await render();toast(t('تم تحديث المواعيد','Calendar updated'));return;
 }
 if(act==='audio'||act==='video'){call?.close();call=connect({id,video:act==='video',t,api,btn,message});return}
 if(act==='mute'||act==='camera')call?.toggle(act);
 if(act==='leave')return render();
}
async function submit(form){
 const {form:op,next}=form.dataset;
 if(op==='pilot-join')return pilot.submit(form);
 if(/^(adm|ka|cm|sa|te)-/.test(op||'')&&!ownerAccess())return;
 if(op==='engineering-sim'||op==='engineering-csv')return suite.submit(form);
 if(op==='context-chat')return contextChat.submit(form);
 if(op==='topic-save')return;
 if(op?.startsWith('adm-'))return ops.submit(form);
 if(op?.startsWith('tutor-'))return tutor.submit(form);
 if(op==='em-save')return em.submit();
 if(op==='map-check'||op==='map-skills')return maps.submit(form);
 if(op==='mg-task')return desk.submit(form);
 if(op==='chat'||op==='ask')return ask.submit(form);
 if(op?.startsWith('fw-'))return fw.submit(form);
 const a=Object.fromEntries(new FormData(form));
 if(['trial','signup','login'].includes(op)){
  const result=await api(op,{...a,lang:t('ar','en')});
  form.reset();
  if(result.verify)return modal(t('تحقّق من بريدك','Check your inbox'),note(t('إذا وصلك رابط التأكيد، افتحه ثم ارجع لهنا وسجّل الدخول. إذا كان لديك حساب، ادخل مباشرة.','If you receive a confirmation link, open it and return here to sign in. Existing users can sign in directly.'))+btn('auth',t('تسجيل الدخول','Sign in'),'','btn',next));
  await sync();await render();
  if(next==='join')return join('loop');
  if(next==='slot')return slotForm();
  if(next?.startsWith('slot-'))return slotForm(next.slice(5));
  if(next==='apply')return applyForm();
  return;
 }
 if(op==='practice')return lab.submit(form);
 if(op==='answer'){
  const x=lookup(url()[1]);if(!x)return;
  if(user){
   if(!user.enrolled.includes(x.c.id))user=await api('enroll',{course:x.c.id});
   user=await api('answer',{course:x.c.id,lesson:x.key,option:+a.option});
  }else{local[x.key]=+a.option===x.u.answer;save('eb-learn',local)}
  await render();$('.explain')?.scrollIntoView({block:'center'});return;
 }
 if(op==='slot'){
  const start=new Date(a.start);
  user=await api('slot',{start:start.toISOString(),end:new Date(+start+(+a.minutes)*60000).toISOString(),private:!a.public});
  const added=user.slots.find(s=>Date.parse(s.start)===+start);
  if(added&&form.dataset.activity){inviteCases.set(added.id,'/'+form.dataset.activity);ask.remember(added.id,form.dataset.activity)}
 }else user=await api(op,a);
 dialog.close();
 if(op==='book'||op==='slot')await go('sessions');else await render();
 toast(op==='book'?t('بانتظار تأكيد المضيف','Waiting for host confirmation'):t('تم الحفظ','Saved'));
}
async function guard(el,fn){
 if(busy)return;
 busy=true;el.disabled=true;el.setAttribute('aria-busy','true');
 if($('#formError'))$('#formError').textContent='';
 try{await fn()}catch(e){
  if(e.message==='sign_in'||e.message==='suspended'){ops.forget();user=null;lab.setUser(null);inviteCases.clear();await render()}
  else if(e.message==='staff_only'&&isOwnerAccount(user)){try{await sync()}catch{off=true}await render()}
  if(dialog.open)$('#formError').textContent=message(e);else toast(message(e));
 }finally{busy=false;el.disabled=false;el.removeAttribute('aria-busy')}
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[href$="/consult"]'))ask.rememberBooking();
 const el=e.target.closest('[data-act]');
 if(el)guard(el,()=>click(el.dataset.act,el.dataset.id,el));
 else if(e.target.closest('a')&&dialog.open)dialog.close();
});
document.addEventListener('keydown',e=>{
 if(e.isComposing)return;
 if(e.key==='Enter'&&e.target.id==='studio-query'){e.preventDefault();$('#studio-results a')?.click();return}
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!dialog.open){e.preventDefault();studio.search(false)}
});
document.addEventListener('submit',e=>{e.preventDefault();guard(e.submitter||e.target,()=>submit(e.target))});
document.addEventListener('input',e=>{
 if(e.target.id==='ex-signal')return cases.input(e.target);
 if(e.target.dataset?.mini)return adjustLab(e.target,!en);
 if(e.target.id?.startsWith('studio-'))return studio.input(e.target);
 if(e.target.id==='cm-search')return maps.content.search(e.target.value);
 if(e.target.id==='review-find'){const q=e.target.value.trim().toLowerCase();for(const g of document.querySelectorAll('.rm-review-group')){let any=false;for(const row of g.querySelectorAll('.rm-review-row')){row.hidden=!(g.querySelector('h2').textContent+' '+row.textContent).toLowerCase().includes(q);if(!row.hidden)any=true;}g.hidden=!any;}return;}
 if(e.target.id==='te-search'){for(const row of document.querySelectorAll('.te-row'))row.hidden=!row.textContent.toLowerCase().includes(e.target.value.toLowerCase());return}
 if(e.target.form?.id==='em-form')return em.input();
 if(e.target.id==='at-message')return tutor.input(e.target);
 if(['rm-search','rm-group','rm-state'].includes(e.target.id))return maps.search();
 if(e.target.id==='desk-search'||e.target.dataset?.calc||e.target.dataset?.template||e.target.form?.dataset.form==='mg-task')return desk.input(e.target);
 if(e.target.id==='section-search')return directoryUI.search(e.target);
 lab.listen(e.target);fw.listen(e.target);ask.capture(e.target);
 if(e.target.id==='currentInput'){
  current=+e.target.value;
  $('#needle').setAttribute('transform',`rotate(${(current-12)*16.25})`);
  $('#dialNum').textContent=scaled(current).toFixed(2);
  $('#current').textContent=current.toFixed(1)+' mA';
  $('#percent').textContent=+scaled(current,0,100).toFixed(1)+'%';
  $('#dialArc').setAttribute('stroke-dasharray',scaled(current,0,100)+' 100');
 }
});
document.addEventListener('change',e=>{if(e.target.id==='es-csv-file')return suite.file(e.target);if(e.target.id==='at-model')return tutor.input(e.target);if(e.target.id==='mg-restore')return desk.upload(e.target).catch(()=>toast(message('invalid')));if(e.target.matches('[data-fw-csv],[data-fw-import]'))fw.files(e.target)});
window.addEventListener('hashchange',()=>render(true));
window.addEventListener('pagehide',()=>{call?.close();ops.forget()});
// Don't leave a user list or a pending approval visible when switching accounts or tabs.
document.addEventListener('visibilitychange',async()=>{
 if(!ownerPages.has(url()[0])||!isOwnerAccount(user))return;
 if(document.hidden){
  ++version;ops.forget();dialog.close();dialog.innerHTML='';$('#main').innerHTML='';return;
 }
 const now=version;
 try{await sync()}catch{user=null;off=true}
 if(now===version&&ownerPages.has(url()[0]))await render();
});
window.addEventListener('pageshow',e=>{if(e.persisted&&!navigator.standalone)location.reload()});
async function poll(){
 if(!user||$('#section-search')?.value||!['sessions','home',''].includes(url()[0])||dialog.open||busy||document.hidden)return;
 const before=JSON.stringify(user),id=version;
 try{
  const r=await api('state');
  if(id!==version||dialog.open||busy)return;
  const changed=JSON.stringify(r.user)!==before||off;
  if(user?.uid!==r.user?.uid){lab.setUser(r.practice);inviteCases.clear()}
  user=r.user;conf={cloud:r.cloud,ai:r.ai,tutorLinked:r.tutorLinked};off=false;mirror.identity();
  if(changed||url()[0]==='sessions'&&user?.bookings.some(b=>b.status==='confirmed')&&!document.querySelector('.copy input:focus'))await render();
 }catch{if(!off){off=true;toast(message('offline'));if(isOwnerAccount(user)){ops.forget();chrome(url()[0]||'home');if(ownerPages.has(url()[0]))await render()}}}
}
if(/(?:access_token=|refresh_token=|error_description=|[?&]code=)/.test(location.href)){
 history.replaceState({},'',location.pathname);
 toast(t('ارجع لتسجيل الدخول باستخدام بريدك.','Return to sign in with your email.'));
}
if(installer)watchShell(window,ready=>{
 savedShell=ready;
 installer.shell(ready);
 const node=$('.shell-status');
 if(node)node.innerHTML=I(ready?'CheckCircle2':'Wifi',18)+shellStatus();
});
// Show the public workspace while the account service starts. Never wipe a draft
// that was opened during a slow connection.
const initialRoute=url()[0]||'home';
const localFirst=!tutorReturn&&!standalone&&['home','academy','specialty','equipment','diagrams','fieldwise','workspace','management','library','stage','field','roadmaps','roadmap'].includes(initialRoute);
const feedRequest=standalone?Promise.resolve():api('topic-feed').then(rows=>maps.install(rows)).catch(()=>{});
if(localFirst)await render();
const initialVersion=version;
try{await sync()}catch{off=true}
await feedRequest;
if(tutorReturn&&!standalone)await tutor.finish(tutorReturn);
if(!localFirst)await render();
else if(off){
 if(!$('.net-banner'))$('#main').insertAdjacentHTML?.('afterbegin',connectionNotice());
}else if(!$('#section-search')?.value&&!dialog.open){
 if(version===initialVersion&&!document.querySelector('#main input:focus,#main textarea:focus'))await render();
 else chrome(url()[0]||'home');
}
if(!standalone){
 setInterval(poll,9000);
 setInterval(ask.poll,5000);
}
