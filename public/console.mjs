import {platformPanels} from './platform-console.mjs';
import {I} from './icons.mjs';

const sections=['overview','members','content','ai','applications','bookings','subscriptions','analytics','events','settings','infrastructure','releases'];
const glyphs=['ChartNoAxesCombined','UsersRound','BookOpen','SlidersHorizontal','UserRoundPlus','CalendarDays','ClipboardList','ChartNoAxesCombined','ShieldCheck','Settings','SlidersHorizontal','Download'];
const filters={
 members:['all','member','expert','unverified','reviewer','suspended','owner'],
 applications:['all','pending','submitted','reviewing','approved','rejected'],
 bookings:['all','upcoming','requested','confirmed','completed','cancelled']
};

export function operatorConsole({t,esc,btn,link,viewer,api,modal,toast,render,cat,missing,preview=false}){
 const platform=platformPanels({t,esc,btn,link});
 let identity='',section='',page=0,query='',filter='all',items=[],decision=null,serial=0;
 function forget(){
  serial++;jump='';identity='';section='';items=[];decision=null;page=0;filter='all';query='';
 }
 const staff=()=>!viewer()?.trial&&['owner','reviewer'].includes(viewer()?.staff);
 const owner=()=>viewer()?.staff==='owner';
 const ref=u=>u?.uid+'|'+u?.staff;
 const date=(value,withTime=true)=>new Intl.DateTimeFormat(t('ar-IQ-u-nu-latn','en-GB'),{
  day:'numeric',month:'short',year:'numeric',...(withTime?{hour:'2-digit',minute:'2-digit'}:{})
 }).format(new Date(value));
 const words=()=>({
  releases:t('إصدارات التطبيقات','App releases'),save_release:t('تحديث سجل الإصدار','Update release'),infrastructure:t('البنية التحتية','Infrastructure'),save_infra:t('حفظ خطة الربط','Save infrastructure draft'),rollback_infra:t('استرجاع خطة','Restore draft'),backup_infra:t('نسخ الإعدادات','Configuration backup'),restore_infra:t('استعادة الإعدادات','Restore configuration'),content:t('المحتوى','Content'),ai:t('الذكاء الاصطناعي','AI'),subscriptions:t('الاشتراكات','Subscriptions'),analytics:t('الإحصائيات','Analytics'),settings:t('الإعدادات','Settings'),
  save_content:t('حفظ المحتوى','Save content'),save_ai:t('ضبط الذكاء الاصطناعي','AI policy'),save_settings:t('حفظ الإعدادات','Settings update'),save_plan:t('تعديل الخطة','Plan update'),assign_plan:t('تعيين خطة','Assign plan'),saved:t('محفوظ','Saved'),
  overview:t('نظرة عامة','Overview'),members:t('المستخدمون','Users'),applications:t('طلبات الخبراء','Applications'),
  bookings:t('الحجوزات','Bookings'),events:t('الحماية وسجل الإجراءات','Security & activity'),owner:t('مالك المنصة','Owner'),
  reviewer:t('مراجع الخبراء','Reviewer'),member:t('مستخدم','Member'),suspended:t('موقوف','Suspended'),
  pending:t('بانتظار القرار','Awaiting decision'),submitted:t('طلب جديد','New'),reviewing:t('قيد المراجعة','In review'),
  rejected:t('مرفوض','Declined'),approved:t('معتمد','Approved'),unverified:t('بريد غير مؤكد','Unverified email'),
  all:t('الكل','All'),expert:t('خبير','Expert'),requested:t('بانتظار التأكيد','Requested'),confirmed:t('مؤكد','Confirmed'),
  completed:t('مكتمل','Completed'),cancelled:t('ملغي','Cancelled'),upcoming:t('قادمة','Upcoming'),
  listed:t('ظاهر في الدليل','Listed'),hidden:t('مخفي من الدليل','Unlisted'),
  activate:t('تفعيل المالك','Owner activation'),suspend:t('إيقاف الحساب','Suspend account'),resume:t('رفع الإيقاف','Restore access'),
  appoint:t('تعيين مراجع','Assign reviewer'),remove:t('سحب صلاحية المراجع','Remove reviewer'),
  review:t('بدء المراجعة','Start review'),decline:t('رفض الطلب','Decline'),reopen:t('إعادة فتح الطلب','Reopen'),
  approve:t('اعتماد ونشر','Approve and list'),hide:t('إخفاء من الدليل','Unlist'),list:t('إظهار في الدليل','List mentor'),
  cancel:t('إلغاء الحجز','Cancel booking')
 });
 const label=k=>words()[k]||'—';
 const badge=k=>`<span class="op-status op-${esc(k)}">${label(k)}</span>`;
 const back=()=>link('home',t('الأقسام الهندسية','Engineering'),'House','btn plain');
 function locked(){
  const u=viewer();
  return `<section class="op-panel op-locked"><span class="op-glyph">${I('LockKeyhole',25)}</span>
   <small dir="ltr">ExpertBridge</small><h1>${t('إدارة المنصة','Platform administration')}</h1>
   <p>${!u?t('سجّل الدخول بحساب المالك أو مراجع الخبراء. إنشاء حساب جديد يمنح صلاحيات مستخدم عادي فقط.','Sign in with an owner or reviewer account. New accounts start as ordinary members.'):
    u.trial?t('حساب الضيف مخصّص للتجربة. سجّل الخروج للدخول بحساب إداري.','Guests have study access. Sign out to use a staff account.'):
    t('الحساب الحالي ما عنده صلاحية إدارة. إذا تم تعيينك مؤخراً، حدّث الصلاحيات.','This account has no staff access. If you were just assigned a role, refresh your access.')}</p>
    <div class="op-actions">${!u?btn('auth',t('تسجيل الدخول','Sign in'),'KeyRound'):u.trial?btn('logout',t('تسجيل الخروج','Sign out'),'LogOut'):btn('refresh',t('تحديث الصلاحيات','Refresh access'),'RefreshCw')}${back()}</div></section>`;
 }
 function heading(){
  const tabs=sections.map((k,i)=>(!owner()&&k!=='applications'||preview&&!['overview','members','applications','bookings','events'].includes(k))?'':`<a href="#admin/${k}" ${k===section?'aria-current="page"':''}>${I(glyphs[i],17)}${label(k)}</a>`).join('');
  return `<div class="op-heading"><div><div class="op-kicker">${I('ShieldCheck',17)}${label(viewer().staff)}</div><h1>${t('إدارة المنصة','Platform administration')}</h1></div>
   ${owner()&&!preview?link('content-manager',t('إدارة الأقسام والمواضيع','Manage sections & topics'),'ListChecks','btn'):''}
   ${owner()&&!preview?link('curriculum-review',t('مراجعة المحتوى','Curriculum review'),'ListChecks','btn soft'):''}
   ${owner()&&!preview?link('knowledge-agent',t('خبير المعرفة','Knowledge expert'),'BookOpen','btn soft'):''}
   ${owner()&&!preview?link('site-agent',t('وكيل إدارة الموقع','Site assistant'),'Sparkles','btn'):''}
   ${btn('adm-refresh',t('تحديث','Refresh'),'RefreshCw','btn plain')}</div>
   <nav class="op-tabs" aria-label="${t('إدارة المنصة','Platform administration')}">${tabs}</nav>`;
 }
 function overview(d){
  const numbers=[
   ['members',d.members,t('الحسابات','Accounts'),t('بريد مؤكد','Verified')+' · '+d.verified,'UsersRound'],
   ['applications',d.pending,t('طلبات بانتظار القرار','Pending applications'),t('خبير متاح','Listed mentors')+' · '+d.experts,'UserRoundPlus'],
   ['bookings',d.upcoming,t('حجوزات قادمة','Upcoming sessions'),t('مكتمل','Completed')+' · '+d.completed,'CalendarClock'],
   ['members',d.paused,t('حسابات موقوفة','Suspended accounts'),t('مراجعة الوصول','Review access'),'LockKeyhole']
  ];
  const top=numbers.map(([target,n,title,hint,ic],i)=>`<button type="button" class="op-stat" data-act="adm-jump" data-id="${target}/${['all','pending','upcoming','suspended'][i]}">
    <span class="op-stat-top"><span class="op-glyph">${I(ic,20)}</span>${I(t('ChevronLeft','ChevronRight'),16)}</span>
    <strong>${esc(n)}</strong><b>${title}</b><span>${esc(hint)}</span></button>`).join('');
  const total=d.days.reduce((s,a)=>s+a.count,0),max=Math.max(...d.days.map(a=>a.count),1);
  const bars=d.days.map(day=>{
   const dt=new Date(day.date+'T12:00:00Z');
   const lab=dt.toLocaleDateString(t('ar-IQ-u-nu-latn','en-GB'),{timeZone:'UTC',weekday:'short'});
   return `<div class="op-day" title="${esc(day.date)}"><b>${esc(day.count)}</b><div><i style="height:${Math.round(day.count*100/max)}%"></i></div><span>${esc(lab)}</span></div>`;
  }).join('');
  const peak=Math.max(1,...d.courses.map(c=>c.learners));
  return `<div class="op-metrics">${top}</div>
    <div class="op-pair"><section class="op-panel op-chart"><h2>${t('التسجيلات الجديدة','New accounts')}</h2>
     <p>${t('آخر 7 أيام بتوقيت بغداد','Last 7 days in Baghdad')} · ${total}</p>
     <div class="op-plot">${bars}</div></section>
    <section class="op-panel op-study"><h2>${t('التسجيل في الدورات','Course enrollment')}</h2>
     <p>${t('المتعلمون المسجّلون في دورة واحدة على الأقل','Learners enrolled in at least one course')} · ${esc(d.enrolled)}</p>
     ${d.courses.map(c=>`<div class="op-course"><bdi>${esc(t(c.title_ar,c.title_en))}</bdi><b>${esc(c.learners)}</b>
       <progress value="${Number(c.learners)}" max="${peak}" aria-label="${esc(t(c.title_ar,c.title_en))}"></progress></div>`).join('')}
    </section></div>
   <div class="op-panel op-guide"><span class="op-glyph">${I('ClipboardList',22)}</span>
    <div><h3>${d.pending?t('راجع طلبات الخبراء','Review mentor applications'):t('اكتملت مراجعة الطلبات الحالية','No pending applications')}</h3>
    <p>${t('تحقّق من المؤهلات واتفق مع الخبير على الاسم والوصف قبل إظهاره في الدليل.','Verify qualifications and agree on a public name and headlines before listing a mentor.')}</p></div>
    ${link('admin/applications',label('applications'),t('ArrowLeft','ArrowRight'),'btn soft')}</div>`;
 }
 function controls(){
  if(section==='events')return `<div class="platform-edit"><strong>${t('ضوابط الحماية','Security controls')}</strong><p>${t('صلاحيات المالك مستقلة عن الحسابات العادية. تعتمد الإدارة على جلسة مؤكدة، ويبقى سجل القرارات محفوظاً. إدارة المفاتيح وتأكيد البريد وسياسة كلمات المرور تتم من Supabase وRender.','Owner privileges are separate from ordinary accounts. Administration requires a verified session and decisions are audited. Keys, email verification and password policy are managed in Supabase and Render.')}</p></div><p class="op-hint">${t('سجلّ زمني لقرارات الإدارة فقط. تظهر الأوقات حسب توقيت جهازك.','Only staff decisions are logged here. Times use your device time zone.')}</p>`;
  const hint=section==='members'?t('الاسم أو البريد الإلكتروني','Name or email'):section==='applications'?t('اسم المتقدّم','Applicant name'):t('اسم أحد الطرفين','Participant name');
  return `<form class="op-tools" data-form="adm-find" role="search">
   <label class="op-search">${I('Search',17)}<input type="search" name="query" aria-label="${hint}" maxlength="80" value="${esc(query)}" placeholder="${hint}" autocomplete="off"></label>
   <select name="filter" aria-label="${t('تصفية','Filter')}">${filters[section].map(k=>`<option value="${k}"${k===filter?' selected':''}>${label(k)}</option>`).join('')}</select>
   <button class="btn" type="submit">${t('بحث','Search')}</button>
   ${query||filter!=='all'?btn('adm-reset',t('مسح','Clear'),'X','bare'):''}</form>`;
 }
 function row(r){
  const action=(op,css='btn plain')=>btn('adm-'+op,label(op),'',css,r.id);
  const left=text=>`<div class="op-identity"><strong><bdi>${esc(text||'—')}</bdi></strong></div>`;
  const when=`<time>${esc(date(r.created||r.start))}</time>`;
  if(section==='members'){
   const may=r.id!==viewer().uid&&r.role!=='owner';
   const buttons=!may?'':r.role==='suspended'?action('resume','btn soft'):r.role==='reviewer'?action('remove'):
    (r.verified?action('appoint'):'')+action('suspend','btn plain op-danger');
   return `<article class="op-row">
     <div>${left(r.name)}<bdi class="op-sub">${esc(r.email)}</bdi>${when}</div>
     <div class="op-flags">${badge(r.role)}${r.expert?badge('expert'):''}${!r.verified?badge('unverified'):''}</div>
     <div class="op-actions">${buttons}${!preview?btn('adm-plan',t('تعيين خطة','Assign plan'),'','btn plain',r.id):''}</div></article>`;
  }
  if(section==='applications'){
   const open=['submitted','reviewing'].includes(r.status);
   const buttons=r.own?'':r.status==='rejected'?action('reopen'):!open?(owner()&&!r.paused?action(r.listed?'hide':'list'):''):
    (r.status==='submitted'?action('review','btn soft'):!r.paused&&r.verified?action('approve','btn'):'')+action('decline','btn plain op-danger');
   return `<article class="op-row"><div>${left(r.name)}<span class="op-sub">${esc(cat(r.category))}</span>${when}</div>
    <div class="op-flags">${badge(r.status)}${r.paused?badge('suspended'):''}${!r.verified?badge('unverified'):''}
      ${r.status==='approved'?badge(r.listed?'listed':'hidden'):''}</div>
    <div class="op-actions">${r.own?`<small>${t('يتطلب مراجعاً آخر','Another reviewer must decide')}</small>`:buttons}</div>
    <details><summary>${t('قراءة المؤهلات الخاصة','Read private qualifications')}</summary><p dir="auto">${esc(r.qualifications)}</p></details></article>`;
  }
  if(section==='bookings'){
   return `<article class="op-row"><div><strong>${esc(date(r.start))}</strong>
   <div class="op-sub">${t('المتعلم','Learner')} · <bdi>${esc(r.learner)}</bdi></div>
   <div class="op-sub">${t('المضيف','Host')} · <bdi>${esc(r.mentor)}</bdi></div></div>
   <div class="op-flags">${badge(r.status)}${r.private?`<small>${t('جلسة خاصة','Private session')}</small>`:''}</div>
   <div class="op-actions">${r.cancellable?action('cancel','btn plain op-danger'):''}</div></article>`;
  }
  return `<article class="op-row op-log"><div>${left(label(r.operation))}<span class="op-sub"><bdi>${esc(r.actor)}</bdi></span></div>
    <div class="op-flags">${r.prior?badge(r.prior)+I(t('ArrowLeft','ArrowRight'),14):''}${badge(r.outcome)}</div>
    <div>${when}<small dir="ltr">#${esc(String(r.target).slice(0,8))}</small></div></article>`;
 }
 function list(d){
  const noRows=query||filter!=='all'?t('ماكو نتائج تطابق البحث. جرّب تغيير التصفية.','No results. Try changing the filters.'):t('ماكو سجلات بهذا القسم حالياً.','No records in this section yet.');
  return `<section class="op-panel op-list"><h2>${label(section)}</h2>${controls()}
   ${d.rows.map(row).join('')||`<div class="op-empty">${I('ClipboardList',28)}<p>${noRows}</p></div>`}
   ${page||d.more?`<div class="op-pages">${page?btn('adm-prev',t('السابق','Previous'),'','btn plain'):''}
    <span>${t('صفحة','Page')} ${page+1}</span>${d.more?btn('adm-next',t('التالي','Next'),'','btn plain'):''}</div>`:''}</section>`;
 }
 function warn(op){
  return ({
   appoint:t('يقدر المراجع يقرأ مؤهلات المتقدّمين ويوافق على نشر ملفات الخبراء أو يرفض الطلبات. ما عنده وصول لقائمة الحسابات أو الحجوزات.','Reviewers can read private qualifications, publish mentor profiles and decline applications. They cannot view the users or bookings lists.'),
   remove:t('راح يفقد صلاحية مراجعة طلبات الخبراء. يبقى حسابه العادي شغال.','This user will lose application review access and keep a normal account.'),
   suspend:t('يتوقف الوصول للحساب ويختفي الخبير من الدليل. تبقى البيانات والحجوزات محفوظة. راجع الجلسات القادمة بشكل منفصل.','This blocks account access and unlists the mentor. Data and existing bookings stay intact. Review upcoming sessions separately.'),
   resume:t('يرجع الوصول كمستخدم عادي. لإعادة الخبير إلى الدليل، افتح طلبه المعتمد.','Restores member access. To list a mentor again, reopen their approved entry in Applications.'),
   review:t('يتغيّر وضع الطلب إلى قيد المراجعة. تحقق من الخبرة قبل الاعتماد.','This puts the application in review. Verify experience before approval.'),
   decline:t('راح يظهر الرفض لصاحب الطلب. تقدر تعيد فتحه لاحقاً.','The applicant will see the decision. You can reopen it later.'),
   reopen:t('يرجع الطلب إلى قيد المراجعة بدون نشر أي معلومات.','This returns the application to review without publishing anything.'),
   cancel:t('ينلغى الموعد للطرفين، وقد يصبح الوقت متاحاً للحجز مجدداً. هذا الإجراء ما ينرجع.','This cancels the session for both people. The slot may become available again. This cannot be undone.'),
   hide:t('لن يظهر الخبير في الدليل ولن يستقبل طلبات عامة جديدة. تبقى المواعيد الحالية محفوظة.','Hides the listing and stops new public requests. Existing bookings stay intact.'),
   list:t('يرجع الملف المعتمد للدليل ويصير متاحاً لاستقبال طلبات جديدة.','Restores the approved listing and permits new public requests.'),
   approve:t('اكتب الاسم والوصف المتفق عليهما للنشر فقط. تبقى مؤهلات الطلب خاصة.','Enter only the agreed public profile. The original application stays private.')
  })[op];
 }
 function review(op,id){
  const r=items.find(x=>x.id===id);
  if(!r||!warn(op))throw Error('admin_changed');
  decision={op,id,expected:r.role||r.status,viewer:viewer().uid};
  const title=section==='bookings'?date(r.start)+' · '+r.learner+' / '+r.mentor:r.name;
  const field=(name,title,min,max,dir)=>`<label>${title}<input required dir="${dir}" name="${name}" autocomplete="off" minlength="${min}" maxlength="${max}" pattern="[^&lt;&gt;@]+"></label>`;
  modal(label(op),`<form class="stack op-confirm" data-form="adm-confirm">
    <div><strong><bdi>${esc(title||'—')}</bdi></strong>
    ${section==='members'?`<div><bdi>${esc(r.email)}</bdi></div>`:''}
    ${section==='applications'?`<div>${esc(cat(r.category))}</div>`:''}</div>
    <p>${warn(op)}</p>
    ${op==='approve'?field('display',t('الاسم العلني','Public name'),2,60,'auto')+
     field('ar',t('الوصف بالعربية','Arabic headline'),3,100,'rtl')+
     field('en',t('الوصف بالإنجليزية','English headline'),3,100,'ltr')+
     `<label class="op-consent"><input type="checkbox" name="consent" required>${t('تحققت من المؤهلات وحصلت على موافقة الخبير على نشر هذه البيانات.','I verified the qualifications and have consent to publish this profile.')}</label>`:''}
    <div class="op-actions"><button type="submit" class="btn ${['suspend','decline','cancel','remove'].includes(op)?'op-stop':''}">${label(op)}</button>
    ${btn('close',t('رجوع','Back'),'','btn plain')}</div></form>`);
 }
 function errorBox(){
  return `<div class="op-panel op-locked">${I('LockKeyhole',25)}<h2>${t('أعد التحقق من الصلاحية','Check your access')}</h2>
   <p>${t('تعذّر التحقق من جلسة الإدارة. حدّث الاتصال أو سجّل الدخول مجدداً.','Unable to verify your staff session. Refresh your access or sign in again.')}</p>
   <div class="op-actions">${btn('refresh',t('تحديث','Refresh'),'RefreshCw')}${back()}</div></div>`;
 }
 async function route(target,extra=false){
  if(!staff()){forget();return locked()}
  const next=target||(owner()?'overview':'applications');
  if(extra||!sections.includes(next)||(!owner()&&next!=='applications'))return missing();
  const me=viewer();
  if(ref(me)!==identity){forget();identity=ref(me)}
  if(next!==section){section=next;page=0;filter='all';query=''}
  const ticket=++serial;
  items=[];decision=null;
  try{
   const data=await api('admin',{op:section,viewer:me.uid,page,query,filter});
   if(serial!==ticket||identity!==ref(viewer()))return '';
   items=data.rows||[];
   return `<div class="ops">${heading()}${section==='overview'?overview(data):Object.hasOwn(platform,section)?platform[section](data,page):list(data)}
    <div class="op-foot">${I('ShieldCheck',16)}${preview?t('بيانات افتراضية في هذا التبويب فقط.','Sample data for this tab only.'):t('لا تعرض اللوحة المحادثات الخاصة أو محتوى تقارير الفحص.','Private messages and report content stay outside this console.')}</div></div>`;
  }catch(e){
   if(serial!==ticket)return '';
   forget();return errorBox();
  }
 }
 let jump='';
 function takeJump(target){
  if(!jump)return;
  const [tab,choice]=jump.split('/');jump='';
  if(target===tab&&staff()&&owner()){section=tab;filter=choice;page=0;query=''}
 }
 async function act(action,id){
  const op=action.slice(4);
  if(!staff()||identity!==ref(viewer()))throw Error('staff_only');
  if(op==='refresh')return render();
  if(op==='jump'){jump=id;location.hash='admin/'+id.split('/')[0];return}
  if(op==='prev'||op==='next'){page=Math.max(0,page+(op==='prev'?-1:1));return render()}
  if(op==='reset'){page=0;filter='all';query='';return render()}
  if(op==='plan'&&owner()&&!preview&&items.some(r=>r.id===id))return modal(label('assign_plan'),platform.assignment(id));
  review(op,id);
 }
 async function submit(form){
  if(!staff()||identity!==ref(viewer()))throw Error('staff_only');
  if(form.dataset.form==='adm-platform'){
   if(!owner()||preview)throw Error('staff_only');
   const ticket=serial;const result=await api('admin',{...platform.payload(form),viewer:viewer().uid});
   if(serial!==ticket)return;
   if(!result.ok)throw Error('admin_changed');
   if(form.dataset.op==='probe_infra'){
    form.querySelector('[name="public_key"]').value='';
    toast(result.reachable?t('نجح اختبار واجهة الموارد؛ يلزم اختبار المصادقة والترحيل قبل الانتقال','Resource API reachable; authentication and migration checks still required'):t('فشل اختبار الاتصال أو واجهة الموارد','Connection or resource API check failed'));return;
   }
   await render();toast(t('تم الحفظ وتسجيل التغيير','Saved and audited'));return;
  }
  const fields=new FormData(form);
  if(form.dataset.form==='adm-find'){
   query=String(fields.get('query')||'').trim();filter=fields.get('filter')||'all';page=0;
   return render();
  }
  if(!decision||decision.viewer!==viewer().uid)throw Error('staff_only');
  const body={...decision};
  if(body.op==='approve')Object.assign(body,{display:fields.get('display'),ar:fields.get('ar'),en:fields.get('en'),consent:fields.has('consent')});
  const ticket=serial;
  try{
   const result=await api('admin',body);
   if(!result.ok)throw Error('admin_changed');
  }catch(e){
   if(ticket!==serial)return;
   if(['staff_only','suspended','sign_in','state'].includes(e.message)){
    forget();await render();
    if(e.message==='state')throw Error('admin_changed');
   }
   throw e;
  }
  if(ticket!==serial)return;
  decision=null;
  await render();
  toast(preview?t('تم التغيير في المعاينة فقط','Changed in preview only'):t('تم حفظ القرار وتسجيله','Saved to the activity log'));
 }
 return {staff,forget,route:async(target,extra)=>{takeJump(target);return route(target,extra)},act,submit};
}
