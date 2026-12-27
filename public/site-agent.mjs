const themes=['default','ocean','emerald','indigo'];
export function layoutOf(doc){
 const d=doc?.layout||{};
 const sections=(Array.isArray(d.sections)?d.sections:[]).filter(s=>/^collection-[a-f0-9-]{36}$/.test(s?.id)&&typeof s.name==='string'&&Array.isArray(s.ids)).slice(0,20).map(s=>({id:s.id,name:s.name.slice(0,80),ids:[...new Set(s.ids.filter(id=>typeof id==='string'&&/^[a-z0-9-]{2,95}$/.test(id)))].slice(0,40)}));
 return {theme:themes.includes(d.theme)?d.theme:'default',heading:typeof d.heading==='string'?d.heading.slice(0,90):'',compact:d.compact===true,sections};
}
export function siteIntent(raw){
 const s=raw.trim().replace(/[.؟!]+$/,'').trim(),v=s.toLowerCase().replace(/[إأآ]/g,'ا').replace(/[\u064b-\u065f]/g,'');
 const add=s.match(/^(?:أضف|اضف|أنشئ|انشئ|انشأ|سوي|ضيف|اعمل|create|add)\s+(?:قسم(?:اً|ا)?|section)\s*(?:جديد|باسم|لـ)?\s*[:：]?\s*(.+)$/i);
 if(add&&add[1].trim())return {op:'section',value:add[1].trim()};
 const h=s.match(/^(?:غير|غيّر|عدل|عدّل|اجعل|خلّي|خلي|set)\s+(?:عنوان الرئيسية|عنوان الصفحة الرئيسية|عنوان الموقع|heading)\s*(?:إلى|الى|:|to)\s*(.+)$/i);
 if(h)return {op:'heading',value:h[1].trim()};
 if(/احصائ|نشاط|تحليل الاستخدام|analytics|activity/.test(v))return {op:'analytics'};
 if(/راجع|مراجعة|افحص|دقق|audit|review/.test(v)&&/خرا|محتو|مواضيع|دروس|map|content/.test(v))return {op:'audit'};
 for(const [p,value] of [[/الخبراء|experts/,'applications'],[/المستخدمين|الاعضاء|users/,'members'],[/الاستضافة|البنية التحتية|infrastructure/,'infrastructure'],[/الاشتراك|subscriptions/,'subscriptions'],[/الحجوزات|bookings/,'bookings'],[/الاصدارات|releases/,'releases']])if(p.test(v))return {op:'open',value};
 if(/^(?:ابحث عن|افتح موضوع|عدل موضوع|edit topic|find) /.test(v))return {op:'find',value:s.split(/\s+/).slice(v.startsWith('find ')?1:2).join(' ')};
 if(/تصميم|لون|الوان|واجهة|ثيم|الرئيسية|theme|design|layout/.test(v)){
  if(/مضغوط|مختصر|compact/.test(v))return {op:'compact',value:true};
  if(/واسع|موسع|spacious/.test(v))return {op:'compact',value:false};
  for(const [p,value] of [[/اخضر|زمرد|green|emerald/,'emerald'],[/ازرق|كحلي|بحري|blue|ocean/,'ocean'],[/بنفسجي|نيلي|indigo|purple/,'indigo'],[/افتراضي|اصلي|default/,'default']])if(p.test(v))return {op:'theme',value};
 }
 return {op:'help'};
}
export function siteAgent({t,btn,link,esc,owner,viewer,api,config,langKey,editAPI,install,topics,missing,audit,study}){
 const key='site-layout-v1';
 let state=null;
 const id=()=>viewer()?.uid+'-'+langKey();
 const action=(op,label,value='')=>btn('sa-'+op,label,'','btn soft',value);
 const options=()=>[['غيّر التصميم إلى كحلي','Use ocean theme'],['تصميم أخضر','Green theme'],['تصميم نيلي','Indigo theme'],['تصميم مضغوط','Compact layout'],['تصميم واسع','Spacious layout'],['راجع الخرائط','Audit maps'],['حلل النشاط','Activity analytics'],['إدارة المستخدمين','Users'],['إدارة الخبراء','Experts']];
 async function page(){
  state=null;if(!owner())return missing();
  const who=id(),r=await editAPI({id:key,op:'read'});
  if(!owner()||id()!==who)return missing();
  const layout=layoutOf(r.doc);
  state={who,rev:r.history[0]?.rev||0,live:layout,draft:structuredClone(layout)};
  return `<article class="rm stack sa">${link('admin',t('إدارة المنصة','Administration'),'ShieldCheck','bare')}<section class="te-agent stack"><h1>${t('وكيل إدارة الموقع','Site assistant')}</h1>${link('knowledge-agent',t('خبير المعرفة والذاكرة الخاصة','Knowledge expert & private memory'),'BookOpen','btn soft')}<p>${t('التعديلات تخص لغة الواجهة الحالية. راجع المعاينة ثم وافق على النشر.','Changes apply to the current language. Review before publishing.')}</p>
  <label>${t('الأمر','Command')}<textarea id="sa-input" rows="2" maxlength="250" placeholder="${t('أنشئ قسم الصيانة الوقائية','Create section Preventive maintenance')}"></textarea></label>
  ${config?.().ai||config?.().tutorLinked?`<label>${t('فهم الأمر','Command interpretation')}<select id="sa-model"><option value="local">${t('محلي','Local')}</option>${config().ai?'<option value="openai">OpenAI</option>':''}${config().tutorLinked?'<option value="router">OpenRouter</option>':''}</select></label><small>${t('اختيار نموذج يرسل نص الأمر فقط. لا تكتب معلومات خاصة.','Only the command is sent to the selected model. Omit private information.')}</small>`:''}
  ${btn('sa-run',t('نفّذ الأمر','Run command'),'Sparkles')}
  <div class="actions">${options().map(([ar,en])=>action('example',t(ar,en),t(ar,en))).join('')}</div>
  <small>${t('جرّب أيضاً «غيّر عنوان الرئيسية إلى أكاديمية الهندسة» أو «ابحث عن الريليه».','Try “Set heading to Engineering Academy” or “Find relay”.')}</small></section>
  <div id="sa-result" role="status"></div><div id="sa-preview"></div>
  <section class="panel stack"><h2>${t('الأقسام المخصصة','Custom sections')}</h2><div id="sa-sections">${sectionRows()}</div>${link('edit-topic/new',t('إنشاء موضوع مستقل','Create a topic'),'BookOpen','bare')}</section>
  <details class="panel"><summary>${t('استعادة تصميم سابق','Restore layout')}</summary>${action('reset',t('التصميم الأصلي بلا أقسام مخصصة','Original layout without custom sections'))}${r.history.map(x=>action('restore','#'+x.rev+' · '+x.edited.slice(0,16),x.rev)).join('')}</details></article>`;
 }
 function sectionRows(){return state.draft.sections.map(s=>`<div class="rd-bar"><b>${esc(s.name)}</b>${action('edit',t('ترتيب المواضيع','Arrange topics'),s.id)}${action('remove',t('إزالة القسم فقط','Remove collection only'),s.id)}</div>`).join('')||t('اكتب «أنشئ قسم» ثم اسم القسم.','Type “Create section” followed by its name.')}
 function preview(){
  const d=state.draft;
  document.querySelector('#sa-sections').innerHTML=sectionRows();
  const out=document.querySelector('#sa-preview');
  out.innerHTML=`<div class="panel stack"><h2>${t('معاينة قبل النشر','Preview before publishing')}</h2><p>${esc(d.theme)} · ${d.sections.length} ${t('أقسام مخصصة','collections')}</p><div inert class="sa-sample" data-palette="${d.theme}" data-tight="${d.compact}">${study('',d).replaceAll(' id="path-',' data-sample="path-')}</div><div class="actions">${btn('sa-publish',t('موافقة ونشر','Approve and publish'),'Check')}${action('cancel',t('تجاهل التغييرات','Discard changes'))}</div></div>`;
 }
 function picker(s){
  const all=topics(),out=document.querySelector('#sa-result');
  out.innerHTML=`<section class="panel stack"><h2>${esc(s.name)}</h2><p>${t('اختر المواضيع بترتيب الدراسة. يمكنك تغيير الترتيب قبل النشر.','Select topics in study order. Reorder before publishing.')}</p><select id="sa-select" aria-label="${t('المواضيع','Topics')}">${all.filter(m=>!s.ids.includes(m.id)).map(m=>`<option value="${esc(m.id)}">${esc(m.series+' · '+m.title)}</option>`).join('')}</select>${action('append',t('أضف إلى القسم','Add to section'),s.id)}${s.ids.map((k,i)=>`<div class="rd-bar"><span>${i+1} · ${esc(all.find(x=>x.id===k)?.title||k)}</span>${action('up','↑',s.id+'/'+i)}${action('down','↓',s.id+'/'+i)}${action('drop',t('إزالة','Remove'),s.id+'/'+i)}</div>`).join('')}${action('preview',t('اعرض التعديل','Preview changes'))}</section>`;
 }
 async function act(op,value){
  const st=state;if(!st||!owner()||st.who!==id())return;
  const out=document.querySelector('#sa-result'),input=document.querySelector('#sa-input'),panel=document.querySelector('#sa-preview'),d=st.draft;
  const valid=()=>state===st&&owner()&&id()===st.who&&out.isConnected;
  if(op==='publish'){
   if(d.sections.some(s=>!s.ids.length)){out.textContent=t('أضف موضوعاً لكل قسم قبل النشر.','Add at least one topic to each section.');return}
   if(!confirm(t('نشر هذا التصميم والأقسام للطلاب؟','Publish this layout and collections?')))return;
   const r=await editAPI({op:'published',id:key,rev:st.rev,doc:{title:'Site layout',nodes:[{type:'layout'}],layout:d}});
   if(!valid())return;
   st.rev=r.rev;st.live=structuredClone(d);
   panel.innerHTML='';out.textContent=t('تم النشر. حدّث الصفحة لتحميل النسخة.','Published. Reload to refresh.');
   const rows=await api('topic-feed');if(!valid())return;install(rows);
   out.innerHTML=`<div class="panel">${t('تم النشر','Published')} #${r.rev} ${link('home',t('عرض الرئيسية','View home'),'House','bare')} ${link('admin',t('ارجع للوحة ثم افتح الوكيل لتحديث سجل النسخ','Reopen the assistant from the console to refresh history'),'','bare')}</div>`;return
  }
  if(op==='cancel'){st.draft=structuredClone(st.live);panel.innerHTML='';out.innerHTML='';document.querySelector('#sa-sections').innerHTML=sectionRows();return}
  if(op==='restore'||op==='reset'){
   const doc=op==='reset'?null:(await editAPI({op:'read',id:key,version:Number(value)})).doc;
   if(!valid())return;st.draft=layoutOf(doc);out.innerHTML='';return preview()
  }
  if(op==='preview'){out.innerHTML='';return preview()}
  const [sid,pos]=String(value||'').split('/'),s=d.sections.find(x=>x.id===sid);
  if(s){
   panel.innerHTML='';
   if(op==='remove'){d.sections=d.sections.filter(x=>x!==s);out.innerHTML='';return preview()}
   if(op==='append'){const k=document.querySelector('#sa-select')?.value;if(k&&!s.ids.includes(k)&&s.ids.length<40)s.ids.push(k)}
   const i=Number(pos);
   if(op==='drop')s.ids.splice(i,1);
   if(op==='up'&&i>0)s.ids.splice(i-1,0,...s.ids.splice(i,1));
   if(op==='down'&&i<s.ids.length-1)s.ids.splice(i+1,0,...s.ids.splice(i,1));
   return picker(s)
  }
  if(op==='example')input.value=value;
  let cmd=siteIntent(input.value);
  const engine=document.querySelector('#sa-model')?.value;
  if(op==='run'&&engine&&engine!=='local'){
   const raw=input.value.trim();
   const answer=await api('editor-agent',{viewer:viewer().uid,command:raw,engine,scope:'site'});
   if(!valid()||raw!==input.value.trim())return;
   cmd=siteIntent(answer.instruction);
  }
  if(cmd.op==='analytics'){
   const a=await api('admin',{op:'analytics',viewer:viewer().uid});if(!valid())return;
   out.innerHTML=`<section class="panel stack"><h2>${t('سجلات النشاط','Activity records')}</h2><p>${t('الدروس','Lessons')} ${Number(a.lesson_records)} · ${t('التدريب','Practice')} ${Number(a.practice_records)} · ${t('المناقشات','Discussions')} ${Number(a.discussions)} · ${t('تقارير الفحص','Inspections')} ${Number(a.inspections)}</p><p>${!a.lesson_records&&!a.practice_records?t('لا توجد سجلات تعلم كافية. ابدأ بتجربة مسار قصير مع مجموعة تجريبية.','Start with a small pilot. There are too few learning records.'):Number(a.practice_records)<Number(a.lesson_records)?t('سجلات التمارين أقل من الدروس. جرّب إبراز التمرين بعد الشرح وقارن النشاط لاحقاً.','Practice records trail lesson records. Highlight practice and review later.'):t('راجع عينة من نتائج التمارين قبل رفع مستوى الصعوبة.','Review a sample of exercise results before increasing difficulty.')}</p>${link('admin/analytics',t('التفاصيل','Details'),'','bare')}</section>`;return
  }
  if(cmd.op==='open'){out.innerHTML=link('admin/'+cmd.value,t('فتح القسم لاتخاذ القرار بنفسك','Open console for manual review'),'ShieldCheck');return}
  if(cmd.op==='audit'||cmd.op==='find'){
   const rows=topics().map(m=>({m,issues:cmd.op==='audit'?audit(m):[]})).filter(({m,issues})=>cmd.op==='audit'?issues.length:(m.title+' '+m.series+' '+m.id).toLowerCase().includes(cmd.value.toLowerCase()));
   out.innerHTML=`<section class="panel"><h2>${rows.length} / ${topics().length}</h2><p>${t('الفحص يقيس طول الشرح واكتمال التمارين والمصادر. الدقة الهندسية تحتاج مراجعة بشرية.','Checks explanation length, exercises and references. Technical accuracy needs human review.')}</p>${rows.map(({m,issues})=>link('edit-topic/'+m.id,esc(m.series+' · '+m.title+' — '+issues.join('، ')),'','te-row')).join('')}</section>`;return
  }
  if(cmd.op==='section'){
   if(d.sections.length>=20||cmd.value.length>80||d.sections.some(x=>x.name===cmd.value)){out.textContent=t('راجع الاسم أو عدد الأقسام.','Check section name or limit.');return}
   const item={name:cmd.value,id:'collection-'+crypto.randomUUID(),ids:[]};d.sections.push(item);panel.innerHTML='';document.querySelector('#sa-sections').innerHTML=sectionRows();return picker(item)
  }
  if(['theme','heading','compact'].includes(cmd.op)){d[cmd.op]=typeof cmd.value==='string'?cmd.value.slice(0,90):cmd.value;out.innerHTML='';return preview()}
  out.textContent=t('اختر أمراً من الأمثلة أو اكتب «أنشئ قسم» متبوعاً بالاسم.','Pick a suggestion or type “Create section” followed by a name.');
 }
 return {page,act};
}
