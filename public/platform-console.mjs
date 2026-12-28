export function platformPanels({t,esc,btn,link}){
 const text=(name,label,value='',max=120,required=true,multi=false)=>`<label>${label}${multi?`<textarea name="${name}" maxlength="${max}" rows="5" ${required?'required':''}>${esc(value)}</textarea>`:`<input name="${name}" maxlength="${max}" value="${esc(value)}" ${required?'required':''}>`}</label>`;
 const select=(name,label,choices,current)=>`<label>${label}<select name="${name}">${choices.map(([v,l])=>`<option value="${v}" ${v===current?'selected':''}>${l}</option>`).join('')}</select></label>`;
 const check=(name,label,value)=>`<label class="platform-check"><input type="checkbox" name="${name}" ${value?'checked':''}> ${label}</label>`;
 const number=(name,label,value,min,max)=>`<label>${label}<input type="number" name="${name}" value="${Number(value)}" min="${min}" max="${max}" step="1" required></label>`;
 const form=(op,html,id='')=>`<form class="stack platform-form" data-form="adm-platform" data-op="${op}" data-id="${esc(id)}">${html}<button class="btn" type="submit">${({probe_infra:t('اختبار الاتصال','Test connection'),backup_infra:t('إنشاء نسخة','Create snapshot'),restore_infra:t('استعادة الإعدادات','Restore settings'),rollback_infra:t('استرجاع المسودة','Restore draft'),save_infra:t('حفظ المسودة','Save draft')})[op]||t('حفظ','Save')}</button></form>`;
 const panel=(title,body)=>`<section class="op-panel platform-panel"><h2>${title}</h2>${body}</section>`;
 const kinds=[['guide',t('دليل','Guide')],['course',t('درس إضافي','Supplemental lesson')],['quiz',t('تمرين وأسئلة','Practice questions')]];
 const categories=[['construction',t('الإنشاء','Construction')],['commissioning',t('التكليف','Commissioning')],['operation',t('التشغيل','Operation')],['management',t('الإدارة والعقود','Management & contracts')]];
 const plans=[['free','Free'],['pro','Pro'],['team','Team']];
 function editor(c={}){
  return form('save_content',select('kind',t('النوع','Type'),kinds,c.kind)+select('category',t('القسم','Department'),categories,c.category)+
   text('title_ar',t('العنوان بالعربية','Arabic title'),c.title_ar)+text('title_en','English title',c.title_en)+
   text('body_ar',t('المحتوى بالعربية','Arabic content'),c.body_ar,4000,true,true)+text('body_en','English content',c.body_en,4000,true,true)+
   check('published',t('نشر للمتعلمين','Publish for learners'),c.published),c.id);
 }
 function content(d,page){
  const rows=d.rows||[];
  return panel(t('إدارة المحتوى التعليمي','Learning content'),`<p>${t('أضف دروساً وأدلة وتمارين أصلية. المناهج الأساسية الحالية تبقى محفوظة.','Add original lessons, guides and practice questions. Existing core curricula remain intact.')}</p>
   ${link('resources',t('عرض مكتبة المتعلمين','View learner resources'),'BookOpen','btn plain')}
   ${link('content-manager',t('إدارة الأقسام والمواضيع','Manage sections & topics'),'ListChecks','btn')} ${link("edit-topic",t("تحرير الخرائط والاختبارات","Edit roadmaps and tests"),"BookOpen","btn")}<details class="platform-edit"><summary>${t('إضافة محتوى','Add content')}</summary>${editor()}</details>
   ${rows.slice(0,20).map(c=>`<details class="platform-edit"><summary><bdi>${esc(t(c.title_ar,c.title_en))}</bdi> · ${c.published?t('منشور','Published'):t('مسودة','Draft')}</summary>${editor(c)}</details>`).join('')}
   <div class="op-pages">${page?btn('adm-prev',t('السابق','Previous'),'','btn plain'):''}${rows.length>20?btn('adm-next',t('التالي','Next'),'','btn plain'):''}</div>`);
 }
 function stat(label,value){return `<div class="op-stat"><strong>${esc(value??0)}</strong><b>${label}</b></div>`}
 function ai(d){
  const c=d.config;
  return panel(t('الذكاء الاصطناعي','AI controls'),`<div class="op-metrics">${stat(t('طلبات اليوم','Requests today'),d.today)}${stat('OpenAI',d.engines.openai)}${stat('OpenRouter',d.engines.router)}</div>
   <p><bdi>${esc(d.runtime?.cloudModel||'OpenAI')}</bdi> · ${d.runtime?.cloudConfigured?t('مهيأ بالخادم','Configured on server'):t('غير مهيأ بالخادم','Not configured on server')} · <bdi>${esc(d.runtime?.personalModel||'openrouter/free')}</bdi></p><p>${t('هذه الحدود للطلبات الفعلية للمزوّد. مفتاح المنصة والنموذج يظلان في إعدادات الخادم؛ لا تعرض اللوحة المفاتيح. لا توجد تكلفة محسوبة هنا.','Limits apply to provider requests. Platform model and key remain in server configuration; no secrets are shown. Billing costs are not measured here.')}</p>
   ${form('save_ai',check('cloud_ai',t('السماح باستخدام OpenAI للمالك حصراً','Allow platform OpenAI for owner only'),c.cloud_ai)+check('personal_ai',t('السماح بحساب OpenRouter الشخصي المجاني','Allow personal free OpenRouter'),c.personal_ai)+number('daily_limit',t('الحد اليومي لكل مستخدم','Daily per-user ceiling'),c.daily_limit,1,1000))}`);
 }
 function subscriptions(d){
  return panel(t('الخطط والاشتراكات','Plans & subscriptions'),`<p>${t('إدارة يدوية للخطط فقط. لا بوابة دفع ولا تحصيل ولا قيود وصول مدفوعة تلقائياً.','Manual plan management only. No payment gateway, charges or automatic paywall.')}</p>
   <div class="platform-grid">${d.plans.map(p=>`<article class="platform-edit"><h3>${esc(p.code.toUpperCase())}</h3><p>${t('تعيينات يدوية','Manual assignments')}: ${esc(d.assigned[p.code]||0)}</p>
   ${form('save_plan',`<input type="hidden" name="code" value="${esc(p.code)}">`+number('price_iqd',t('السعر المرجعي بالدينار العراقي','Reference price (IQD)'),p.price_iqd,0,p.code==='free'?0:100000000)+check('available',t('متاحة للتعيين اليدوي','Available for manual assignment'),p.available))}</article>`).join('')}</div>
   <p>${link('admin/members',t('تعيين خطة من قسم المستخدمين','Assign a plan from Users'),'UsersRound','btn plain')}</p>`);
 }
 function settings(d){return panel(t('إعدادات المنصة','Platform settings'),`<p>${t('يظهر الإعلان في مكتبة الموارد. لا تغيّر هذه الإعدادات حساب المالك أو إعدادات تسجيل الدخول.','Announcements appear in the resources library. These settings do not modify owner access or authentication.')}</p>
   ${form('save_settings',text('announcement_ar',t('الإعلان بالعربية','Arabic announcement'),d.config.announcement_ar,500,false,true)+text('announcement_en','English announcement',d.config.announcement_en,500,false,true))}`)}
 function analytics(d){return panel(t('إحصائيات النشاط الفعلي','Actual activity analytics'),`<div class="op-metrics">${[
  [t('سجلات تقدم الدروس','Lesson progress records'),d.lesson_records],[t('تقارير الفحص','Inspection reports'),d.inspections],
  [t('التدريبات','Practice records'),d.practice_records],[t('المناقشات','Discussions'),d.discussions],
  [t('المحتوى المنشور الإضافي','Published resources'),d.content],[t('طلبات المزوّد المحجوزة','Reserved provider requests'),d.ai_requests]
 ].map(([l,v])=>stat(l,v)).join('')}</div><h3>${t('طلبات الذكاء الاصطناعي في آخر 30 يوماً','AI requests in the last 30 days')}</h3>
 ${(d.daily_ai||[]).map(r=>`<div class="op-course"><bdi>${esc(r.date)}</bdi><b>${esc(r.count)}</b><progress value="${Number(r.count)}" max="${Math.max(1,...d.daily_ai.map(x=>x.count))}"></progress></div>`).join('')||`<p>${t('لا طلبات مسجلة بعد.','No recorded requests yet.')}</p>`}`)}
 function infrastructure(d){
  const curr=d.drafts[0]||{},rt=d.runtime||{},hosts=[['render','Render'],['railway','Railway'],['vps','VPS'],['aws','AWS'],['gcp','Google Cloud']];
  const status=(ok)=>ok?t('مهيأ','Configured'):t('غير مهيأ','Not configured');
  const provider=(url,label)=>`<a class="btn plain" href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  return panel(t('إدارة البنية التحتية','Infrastructure management'),`<div class="op-metrics">${stat(t('قاعدة البيانات','Database'),rt.databaseConnected?t('متصلة','Connected'):'—')}${stat(t('الاستضافة','Hosting'),rt.hosting||'—')}${stat(t('مفتاح قاعدة البيانات','Database key'),status(rt.dbKeyConfigured))}${stat('OpenAI',status(rt.cloudKeyConfigured))}</div>
   <p>${t('الإعدادات الفعلية محفوظة في الخادم. الخطط التالية مسودات فقط؛ لا تغيّر الاتصال أو تفصل الخدمة.','Live credentials stay on the server. The plans below are drafts only; they never change routing or disconnect service.')}</p>
   <div class="platform-grid">${provider('https://supabase.com/dashboard',t('إدارة Supabase والنسخ الكاملة','Supabase & full backups'))}${provider('https://dashboard.render.com/',t('إدارة Render والأسرار','Render & secrets'))}${provider('https://github.com/sd361/expertbridge-ai',t('GitHub والإصدارات','GitHub & releases'))}${provider('https://platform.openai.com/api-keys',t('مفاتيح OpenAI','OpenAI keys'))}</div>
   <article class="platform-edit"><h3>${t('خطة الانتقال — لا تؤثر على الإنتاج','Migration draft — no production changes')}</h3>
   ${form('save_infra',text('db_ref',t('معرّف مشروع Supabase البديل (20 حرفاً)','Target Supabase project ref (20 characters)'),curr.db_ref,20,false)+select('hosting',t('الاستضافة البديلة','Target hosting'),hosts,curr.hosting||'render')+text('host',t('اسم المضيف بدون https أو مسار','Target hostname, no scheme or path'),curr.host,100,false))}
   <details><summary>${t('الخطط السابقة والرجوع لمسودة','Draft history and rollback')}</summary>${d.drafts.map(x=>`<div class="platform-edit"><bdi>${esc(x.hosting)} · ${esc(x.db_ref)} · ${esc(x.host)}</bdi><p>${esc(x.created_at)}</p>${form('rollback_infra','<p>'+t('استرجاع المسودة فقط','Restore draft only')+'</p>',x.id)}</div>`).join('')||'—'}</details></article>
   <article class="platform-edit"><h3>${t('اختبار اتصال قاعدة بديلة','Test target database connection')}</h3><p>${t('اختبار واجهة الموارد العامة فقط. لا يتم حفظ المفتاح ولا إرسال بيانات المستخدمين أو مفتاح الإنتاج.','Tests the public resources API only. Key is not stored; no user data or production credentials are sent.')}</p>
   ${form('probe_infra',text('db_ref',t('معرّف المشروع','Project ref'),curr.db_ref,20)+`<label>${t('المفتاح العام فقط (sb_publishable_)','Publishable key only (sb_publishable_)')}<input type="password" autocomplete="off" name="public_key" maxlength="220" required></label>`)}</article>
   <article class="platform-edit"><h3>${t('نسخ واستعادة إعدادات التطبيق','Application settings recovery')}</h3><p>${t('نسخة للإعلانات وسياسة AI وأسعار الخطط فقط، داخل قاعدة البيانات الحالية. لا تشمل الحسابات، الأسرار أو المحتوى. قبل الاستعادة تُحفظ الإعدادات الحالية تلقائياً.','Snapshots cover announcements, AI policy and plan prices only, in the current database. Accounts, secrets and content are excluded. Restore automatically saves the previous settings first.')}</p>
   ${form('backup_infra','<p>'+t('إنشاء نسخة إعدادات الآن','Create a configuration snapshot now')+'</p>')}
   ${d.snapshots.map(x=>`<details class="platform-edit"><summary>${esc(x.created_at)}</summary>${form('restore_infra',text('confirm',t('اكتب RESTORE للتأكيد','Type RESTORE to confirm'),'',7),x.id)}</details>`).join('')}</article>
   <article class="platform-edit"><h3>${t('جرد البيانات الحالية','Current data inventory')}</h3><div class="op-metrics">${Object.entries(d.inventory).map(([k,v])=>stat(({accounts:t('الحسابات','Accounts'),owners:t('المالكون','Owners'),courses:t('الدورات','Courses'),content:t('المحتوى','Content'),reports:t('التقارير','Reports'),bookings:t('الحجوزات','Bookings')})[k]||k,v)).join('')}</div>
   <p>${t('للترحيل الكامل: أنشئ نسخة مزوّد مستقلة، استعدها في مشروع منفصل، افحص الحسابات والصلاحيات والمحتوى والأعداد، واختبر الخادم البديل. لا توقف القديم قبل اجتياز الاختبارات.','For a full migration: create an independent provider backup, restore it to a separate project, validate auth, roles, content and counts, and test the alternate server. Do not stop the old service before verification.')}</p>
   ${provider('https://github.com/sd361/expertbridge-ai/blob/main/docs/infrastructure.md',t('دليل الترحيل والاستعادة','Migration and recovery runbook'))}</article>`);
 }
 function releases(d){
  return panel(t('إدارة إصدارات الأجهزة','Application releases'),`<p>${t('سجل الإصدارات وروابط GitHub. حالة النشر يحددها المالك بعد تحقق البناء والتوقيع؛ لا يتم تثبيت تحديث تلقائياً.','Release catalog and GitHub links. Publish only after verifying the build and signature; this does not install updates automatically.')}</p>
   <a href="https://github.com/sd361/expertbridge-ai/actions" class="btn plain" target="_blank" rel="noopener noreferrer">GitHub Actions</a>
   ${d.rows.map(r=>`<details class="platform-edit"><summary><bdi>${esc(r.platform)} · ${esc(r.version)} · ${esc(r.stage)}</bdi></summary>
   ${form('save_release',`<input type="hidden" name="platform" value="${esc(r.platform)}">`+text('version',t('الإصدار','Version'),r.version,14)+select('stage',t('حالة الإصدار','Release status'),[['draft',t('مسودة غير منشورة','Unpublished draft')],['preview',t('تجريبي','Preview')],['stable',t('مستقر بعد التحقق','Verified stable')]],r.stage)+text('download_url',t('رابط GitHub للإصدار أو البناء','GitHub release or run URL'),r.download_url,300,false)+text('notes_ar',t('ملاحظات بالعربية','Arabic notes'),r.notes_ar,300,false,true)+text('notes_en','English notes',r.notes_en,300,false,true))}</details>`).join('')}`);
 }
 function assignment(id){return form('assign_plan',select('code',t('الخطة','Plan'),plans,'free'),id)}
 function payload(f){
  const a=new FormData(f),op=f.dataset.op,id=f.dataset.id,body={op};
  if(id)body.id=id;
  const keys={save_release:['platform','stage','version','download_url','notes_ar','notes_en'],save_infra:['db_ref','hosting','host'],probe_infra:['db_ref','public_key'],restore_infra:['confirm'],save_content:['kind','category','title_ar','title_en','body_ar','body_en','published'],save_ai:['cloud_ai','personal_ai','daily_limit'],save_plan:['code','price_iqd','available'],assign_plan:['code'],save_settings:['announcement_ar','announcement_en']};
  for(const k of keys[op]||[])body[k]=['published','cloud_ai','personal_ai','available'].includes(k)?a.has(k):['daily_limit','price_iqd'].includes(k)?Number(a.get(k)):String(a.get(k)??'');
  return body;
 }
 return {content,ai,subscriptions,settings,analytics,infrastructure,releases,assignment,payload};
}
