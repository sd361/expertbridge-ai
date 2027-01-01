import {I} from './icons.mjs';
import {tutorCatalog} from './tutor-model.mjs';
import {menuItems,effectiveSection,isVisible} from './content-structure.mjs';
import {tools,academyTools} from './controls.mjs';

const calculators=[...tools,...academyTools];
const normalize=q=>String(q??'').normalize('NFKC').toLowerCase()
 .replace(/[\u064b-\u065f\u0640]/g,'').replace(/[آأإ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
 .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[^\p{L}\p{N}]+/gu,' ').trim()
 .replace(/(^| )ال(?=[\u0621-\u064a])/g,'$1').replace(/كيبل/g,'كابل');
const terms=q=>[...new Set(normalize(q).split(' ').filter(Boolean))];
export function indexEntry(to,title,subtitle,aliases='',detail='',icon='BookOpen'){
 return {to,title,subtitle,icon,primary:normalize(title),alt:normalize(aliases),detail:normalize([subtitle,detail].join(' '))};
}
export function ranked(rows,query){
 const keys=terms(query);
 if(!keys.length)return rows;
 const phrase=keys.join(' ');
 return rows.map(row=>{
  let score=row.primary===phrase?200:row.alt===phrase?180:row.primary.startsWith(phrase)?90:row.primary.includes(phrase)?60:row.alt.includes(phrase)?45:0;
  if(row.to==='roadmaps/pms-study'&&['pms','نظام اداره قدره','power management system'].includes(phrase))score+=200;
  if(row.to==='roadmaps/management-evm'&&['evm','earned value','قيمه مكتسبه'].includes(phrase))score+=200;
  for(const k of keys){
   const has=(s)=>(' '+s+' ').includes(' '+k+' ');
   if(has(row.primary))score+=30;
   else if(has(row.alt))score+=25;
   else if(row.primary.includes(k)||row.alt.includes(k))score+=15;
   else if(has(row.detail))score+=6;
   else if(row.detail.includes(k))score+=2;
   else return null;
  }
  return {row,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score).map(x=>x.row);
}

// Only the browser has access to this notebook. Never include it in prompts or reports.
export function createShelf(viewer,storage=()=>localStorage,onChange=()=>{}){
 let current='',rows=new Map();
 const volatile=new Map();
 const key=()=>'eb-notebook-v1:'+String(viewer()?.uid||'guest');
 function sync(){
  const who=key();
  if(who===current)return;
  current=who;rows=volatile.get(who)||new Map();
  if(volatile.has(who))return;
  try{
   const entries=JSON.parse(storage().getItem(who));
   if(Array.isArray(entries))for(const r of entries){
    if(r&&typeof r.id==='string'&&typeof r.note==='string'&&Number.isFinite(r.updated))
     rows.set(r.id,{id:r.id,note:r.note.slice(0,2000),pinned:r.pinned===true,updated:r.updated});
   }
  }catch{}
 }
 function write(silent=false){
  if(!silent)onChange();
  try{
   if(rows.size)storage().setItem(current,JSON.stringify([...rows.values()]));else storage().removeItem(current);
   volatile.delete(current);return true;
  }catch{volatile.set(current,rows);return false}
 }
 function get(id){sync();return {...(rows.get(id)||{id,note:'',pinned:false,updated:0})}}
 function change(id,patch){
  const r=get(id);
  if(typeof patch.note==='string')r.note=patch.note.trim().slice(0,2000);
  if(typeof patch.pinned==='boolean')r.pinned=patch.pinned;
  r.updated=Math.max(Date.now(),r.updated+1);
  if(!r.pinned&&!r.note)rows.delete(id);else rows.set(id,r);
  return write();
 }
 return {reload:()=>{current='';sync()},snapshot:()=>{sync();return [...rows.values()]},adopt:items=>{sync();rows=new Map(items.map(x=>[x.id,x]));write(true)},get,change,key,temporary:()=>volatile.has(key()),clear:()=>{sync();rows.clear();return write()}};
}

export function createStudio({mirror,maps,t,esc,link,btn,english,standalone,modal,toast,shelf,render}){
 const arrow=()=>I(t('ChevronLeft','ChevronRight'),17);
 const libraryName=()=>t('مكتبتي','My library');
 const localNote=()=>mirror?.enabled()?t('المزامنة مفعّلة. تُرسل تغييراتك إلى حسابك. لا تكتب معلومات خاصة.','Sync is on. Changes are sent to your account. Leave out private information.'):t('تُحفظ الملاحظات والعلامات محلياً بشكل افتراضي. تجنّب تسجيل معلومات خاصة أو بيانات الموقع.','Bookmarks and notes stay in this browser by default. Leave out private or site information.');
 const topics=()=>{
  const design=maps.layout(),visible=new Set(menuItems(design,t).filter(x=>isVisible(x.id,design)).map(x=>x.id));
  return maps.topics().filter(m=>visible.has(effectiveSection(m,design)));
 };
 const row=(to,title,icon,small='')=>`<a class="st-row" href="#${to}">${I(icon,21)}<span><strong dir="auto">${esc(title)}</strong>${small?`<small dir="auto">${esc(small)}</small>`:''}</span>${arrow()}</a>`;
 const group=(title,body)=>`<section class="st-group"><h2>${title}</h2><div>${body}</div></section>`;
 const pageHeader=(title,subtitle,action='')=>`<header class="st-head"><div><h1>${title}</h1><p>${subtitle}</p></div>${action}</header>`;
 const subjects=()=>[
  ['generator-protection',t('حمايات المولد','Generator protection'),'ShieldCheck','operation','87G 32 40 relay ريلي'],
  ['pms-study',t('نظام إدارة القدرة PMS','Power management system (PMS)'),'Bolt','operation','PMS'],
  ['turbine-study',t('التوربين الغازي','Gas turbine'),'Gauge','operation','GT turbine التوربينات الغازية'],
  ['management-evm',t('إدارة القيمة المكتسبة','Earned value management'),'ChartNoAxesCombined','management','EVM earned value CPI SPI قيمه مكتسبه']
 ].filter(x=>isVisible(x[3],maps.layout())&&(x[0]!=='pms-study'||!maps.pmsPath||maps.pmsPath().core.length||maps.pmsPath().extra.length));
 const calcName=x=>x.name[+english()];
 function history(ms){
  return ms.map(m=>({m,v:maps.state(m)})).filter(x=>x.v.count).sort((a,b)=>b.v.updated-a.v.updated);
 }
 function home(){
  const design=maps.layout(),ms=topics(),recent=history(ms);
  const ready=maps.readiness(),done=ready.filter(m=>maps.state(m).passed),first=ready.find(m=>!maps.state(m).passed);
  const active=recent.find(x=>!x.v.passed),review=recent.find(x=>x.v.due);
  const basic=first&&done.length&&(!active||Math.max(...done.map(m=>maps.state(m).updated))>active.v.updated);
  const last=basic?null:active||(!first?review:null);
  const start=!last&&!!first&&!done.length;
  const resume=last?'roadmap/'+last.m.id:first?(start?'roadmaps/ready':'roadmaps/'+first.id):'academy';
  const title=last?last.m.title:start?(design.heading||t('من المخطط إلى الموقع','From drawing to job site')):first?first.title:t('اختر مسارك التالي','Choose your next path');
  const sub=last?(last.v.passed?t('حان وقت مراجعة هذا الموضوع.','This topic is due for review.'):last.m.steps[last.v.count]?.title||t('اختبار إتقان الموضوع','Topic assessment')):start?t('ابدأ بأساسيات العمل في المشاريع، ثم اختر تخصصك.','Learn the essentials of project work, then choose a specialty.'):first?t('أساسيات العمل في الموقع','Site essentials'):t('تصفّح المواضيع من الأكاديمية.','Browse subjects in the academy.');
  const step=last?[last.v.count,last.v.total]:first&&done.length?[done.length,ready.length]:null;
  const door=(to,title,detail,icon)=>`<a href="#${to}" class="ea-tile"><span class="ea-icon">${I(icon,24)}</span><span><strong>${title}</strong><small>${detail}</small></span>${arrow()}</a>`;
  return `<div class="studio st-home"><section class="st-hero"><div>
    <span class="st-kicker">${I(step?'BookOpenCheck':'GraduationCap',18)} ${last?.v.passed?t('مراجعة','Review'):step?t('تابع من حيث توقفت','Continue learning'):t('الأكاديمية الهندسية','Engineering academy')}</span>
    <h1 dir="auto">${esc(title)}</h1><p dir="auto">${esc(sub)}</p>
    ${step?`<div class="st-meter"><progress value="${step[0]}" max="${step[1]}" aria-label="${t('التقدم','Progress')}"></progress><bdi>${step.join(' / ')}</bdi></div>`:''}
    <div class="st-hero-links">${link(resume,(last?.v.passed?t('مراجعة الموضوع','Review topic'):step?t('متابعة التعلّم','Continue learning'):first?t('ابدأ بالأساسيات','Start with the basics'):t('تصفّح الأكاديمية','Browse academy'))+I(t('ArrowLeft','ArrowRight'),18),'','st-start')}${link('plan',t('خطتي','My plan'),'Target','st-quiet')}</div>
   </div></section>
   <section class="st-catalog ea-home">
    <div class="ea-title"><h2>${t('ماذا تريد أن تتعلّم؟','What would you like to learn?')}</h2>${btn('studio-search',t('بحث','Search'),'Search','bare')}</div>
    <div class="ea-grid">
    ${door('academy',t('مراحل المشروع','Project stages'),t('من الأساسيات إلى الصيانة والإدارة','From fundamentals to maintenance and management'),'GraduationCap')}
    ${door('specialty',t('المسارات التخصصية','Specialist paths'),t('التوربينات والحمايات وPMS وغيرها','Turbines, protection, PMS and more'),'Target')}
    ${door('equipment',t('دورة حياة المعدّات','Equipment lifecycle'),t('تتبّع معدّة من التصميم إلى تحليل العطل','Follow an asset from design to fault analysis'),'CircuitBoard')}
    ${door('fieldwise','Fieldwise AI',t('الفحص والتشخيص وإعداد التقارير','Inspection, diagnosis and reporting'),'ClipboardList')}
    </div></section></div>`;
 }
 function workspace(){
  return `<div class="studio">${pageHeader(t('المختبر الهندسي','Engineering lab'),t('اختر تجربة أو افتح مخططاً لتتبّع وظيفة كل عنصر.','Run a scenario or trace the parts of a diagram.'),link('fieldwise','Fieldwise AI','ClipboardList','btn soft'))}
   <div class="st-pairs">
   ${group(t('المحاكاة والسيناريوهات','Simulations and scenarios'),row('sim/pms',t('فقد التوليد واحتياطي القدرة','PMS · Loss of generation'),'Bolt')+row('sim/protection',t('تحليل حالة حماية','Protection investigation'),'ShieldCheck')+row('sim/turbine',t('قراءات التوربين الغازي','Gas turbine readings'),'Gauge')+row('activities/practice',t('تمارين عملية','Practical exercises'),'ListChecks'))}
   ${group(t('مخططات تفاعلية','Interactive diagrams'),row('diagrams/sld',t('مخطط الخط الواحد SLD','Single-line diagram · SLD'),'CircuitBoard')+row('diagrams/pid',t('مخطط الأنابيب والأجهزة P&ID','Piping and instrumentation · P&ID'),'SlidersHorizontal')+row('roadmaps/generator-protection',t('دوائر حماية المولد','Generator protection circuits'),'ShieldCheck'))}
   ${group(t('الحسابات وتحليل البيانات','Calculations and data analysis'),row('engineering-lab',t('الحاسبات الهندسية','Engineering calculators'),'Gauge')+row('field-analysis',t('تحليل قراءات CSV','Analyse CSV readings'),'ChartNoAxesCombined')+row('activities/library',t('مكتبة التمارين','Practice library'),'LibraryBig'))}
   ${group(t('المشاريع والعقود','Projects and contracts'),row('management/tools/earned',t('حاسبة القيمة المكتسبة','Earned value calculator'),'ChartNoAxesCombined')+row('management/register',t('سجل المتابعة','Action register'),'ClipboardList')+row('activities/management',t('النماذج وأدوات الإدارة','Templates and management tools'),'BriefcaseBusiness'))}
   </div><details class="st-calcs"><summary>${t('جميع حاسبات المشاريع','All project calculators')} (${calculators.length})</summary><div>${calculators.map(x=>row('management/tools/'+x.id,calcName(x),x.icon)).join('')}</div></details></div>`;
 }
 function fieldwiseHub(){
  return `<div class="studio">${pageHeader('Fieldwise AI',t('ابدأ بالتشخيص أو وثّق ما وجدته في تقرير فحص.','Start with diagnosis or document your findings in an inspection report.'),link('tutor',t('اسأل المساعد','Ask the tutor'),'Sparkles','btn soft'))}
   <div class="st-pairs">
   ${group(t('التشخيص والفحص','Diagnosis and inspection'),row('field',t('التشخيص الموجّه','Guided diagnosis'),'Gauge',t('راجع الأعراض والأدلة المتاحة','Review symptoms and evidence'))+(isVisible('equipment',maps.layout())?row('roadmaps/path-equipment',t('فحوصات المعدّات','Equipment tests'),'CircuitBoard'):'')+row('inspection',t('قائمة فحص وتقرير','Checklist and report'),'ListChecks',t('اختر الفرع وسجّل نتيجة كل بند','Select a discipline and record each result')))}
   ${group(t('التحليل والمتابعة','Analysis and follow-up'),row('reports',t('تقارير الفحص','Inspection reports'),'ClipboardList')+row('field-analysis',t('تحليل القراءات CSV','Analyse readings · CSV'),'ChartNoAxesCombined')+(standalone?'':row('experts',t('تواصل مع خبير','Contact an expert'),'UsersRound')))}
   </div><p class="ea-hint">${t('للتدريب والمراجعة فقط. استخدم بيانات افتراضية خالية من معلومات الموقع والبيانات الشخصية.','For training and review only. Use fictional data without site or personal information.')}</p></div>`;
 }
 function saved(){
  const ms=topics(),recent=history(ms),pins=ms.map(m=>({m,r:shelf.get(m.id)})).filter(x=>x.r.pinned||x.r.note).sort((a,b)=>b.r.updated-a.r.updated);
  const list=recent.filter(x=>!x.v.passed||x.v.due);
  return `<div class="studio">${pageHeader(libraryName(),localNote(),link('plan',t('خطتي','My plan'),'Target','btn soft'))}
   ${shelf.temporary()?`<p role="alert">${warning()}</p>`:''}
   <div class="st-pairs">${group(t('المحفوظات والملاحظات','Bookmarks and notes'),pins.map(({m,r})=>`<div class="st-entry">${row('roadmap/'+m.id,m.title,r.pinned?'Bookmark':'NotebookPen',r.note)}<div>${btn('studio-note',t('تحرير الملاحظة','Edit note'),'SquarePen','bare',m.id)}${r.pinned?btn('studio-pin',t('إزالة العلامة','Unbookmark'),'X','bare',m.id):''}</div></div>`).join('')||`<p class="st-empty">${t('افتح موضوعاً واضغط على «حفظ» أو اكتب ملاحظة لتجدها هنا.','Open a topic and bookmark it or add a note to find it here.')}</p>${row('academy',t('استكشف الأكاديمية','Explore the academy'),'LibraryBig')}`)}
   ${group(t('المتابعة والمراجعة','Continue and review'),list.map(({m,v})=>row('roadmap/'+m.id,m.title,v.due?'RefreshCw':'BookOpen',v.due?t('حان وقت المراجعة','Due for review'):t('خطوات مكتملة','Steps completed')+' · '+v.count+'/'+v.total)).join('')||row('roadmaps/ready',t('أساسيات العمل في الموقع','Site essentials'),'GraduationCap'))}</div>
   ${pins.length?btn('studio-clear',t('مسح كل المحفوظات والملاحظات','Clear all bookmarks and notes'),'','bare'):''}</div>`;
 }


 function makeIndex(pick){
  const design=maps.layout(),items=menuItems(design,t).filter(x=>isVisible(x.id,design)),names=new Map(items.map(x=>[x.id,x.name]));
  const native=tutorCatalog(english()),other=tutorCatalog(!english());
  const rows=[];
  if(!pick){
   const hubs=[['workspace',t('المختبر الهندسي','Engineering lab'),'حاسبات lab simulations','Gauge'],['fieldwise','Fieldwise AI','التشخيص الفحص التقارير checklist reports','ClipboardList'],['diagrams/sld',t('مخطط الخط الواحد','Single-line diagram'),'SLD الرسم الكهربائي','CircuitBoard'],['diagrams/pid',t('مخطط الأنابيب والأجهزة','Piping and instrumentation'),'P&ID PID الأنابيب','SlidersHorizontal']];
   for(const [route,title,tags,icon] of [...hubs,...maps.paths.findEntries()])rows.push(indexEntry(route,title,route.startsWith('case/')?t('حالة تطبيقية','Case study'):t('دليل المنصة','Platform guide'),tags,'',icon));
   rows.push(...subjects().map(([id,title,icon,,tags])=>indexEntry('roadmaps/'+id,title,t('مسار متخصص','Specialist path'),tags,'',icon)));
   for(const m of items)rows.push(indexEntry('roadmaps/path-'+m.id,m.name,t('قسم','Subject'),m.id,'','LibraryBig'));
   for(const x of calculators)rows.push(indexEntry('management/tools/'+x.id,calcName(x),t('حاسبة','Calculator'),x.name.join(' '),x.id==='earned'?'EVM CPI SPI EV':'',x.icon));
   for(const m of maps.readiness())rows.push(indexEntry('roadmaps/'+m.id,m.title,t('أساسيات الموقع','Site essentials'),'',m.question));
  }
  for(const m of topics()){
   if(pick&&(!native.byId.has(m.id)||m.edited?.replace))continue;
   const alt=m.edited?null:other.byId.get(m.id);
   const keywords=[m.edited?'':m.keywords,m.steps.map(s=>s.title),alt?.keywords,alt?.steps.map(s=>s.title),m.goal,alt?.goal,m.id];
   rows.push(indexEntry((pick?'tutor/':'roadmap/')+m.id,m.title,[...new Set([names.get(effectiveSection(m,design)),...m.series.split(' · ')].filter(Boolean))].join(' · '),alt?.title,keywords));
  }
  return rows;
 }
 let index=[],picking=false,limit=12,noteOwner='',originalNote='';
 function showResults(){
  const input=document.getElementById('studio-query');
  const results=ranked(index,input.value),hasQuery=!!input.value.trim();
  const list=document.getElementById('studio-results');
  document.getElementById('studio-count').textContent=hasQuery?results.length+' '+t('نتيجة','results'):t('اقتراحات','Suggestions');
  list.innerHTML=(!hasQuery&&picking?row('tutor',t('تلقائي من السؤال','Auto-detect from question'),'Sparkles'):'')+
   (results.slice(0,limit).map(x=>row(x.to,x.title,x.icon,x.subtitle)).join('')||
    `<p class="st-empty">${t('جرّب اسم المعدّة أو اختصاراً مثل PMS.','Try the equipment name or an acronym like PMS.')}</p>`)+
   (results.length>limit?btn('studio-more',t('عرض المزيد','Show more'),'Plus','bare'):'');
 }
 function search(pick){
  picking=pick;index=makeIndex(pick);limit=12;
  const label=t('ابحث باسم الموضوع أو الاختصار','Search by topic or abbreviation');
  modal(pick?t('اختر موضوع الدراسة','Choose a study topic'):t('البحث في المنصة','Search ExpertBridge'),`<div class="st-search-panel"><input type="search" id="studio-query" dir="auto" aria-label="${label}" aria-controls="studio-results" autocomplete="off" maxlength="120" placeholder="${label}"><small id="studio-count" role="status"></small><div id="studio-results"></div></div>`);
  showResults();document.getElementById('studio-query').focus();
 }
 function input(el){
  if(el.id==='studio-query'){limit=12;showResults();document.getElementById('studio-results').scrollTop=0}
  if(el.id==='studio-filter'){
   const q=terms(el.value),root=el.closest('.study-path');
   let count=0;
   for(const part of root.querySelectorAll('.st-lane')){
    if(!('original' in part.dataset))part.dataset.original=String(part.open);
    let n=0;
    const heading=part.querySelector('summary strong').textContent;
    for(const a of part.querySelectorAll('a')){
     const id=a.getAttribute('href').split('/').at(-1);
     const alternate=a.hasAttribute('data-edited')?'':tutorCatalog(!english()).byId.get(id)?.title||'';
     const s=normalize([heading,a.querySelector('strong').textContent,a.dataset.keywords,id,alternate].join(' '));
     a.hidden=!q.every(k=>s.includes(k));if(!a.hidden)n++;
    }
    part.querySelector('summary small').textContent=String(n);
    part.hidden=!n;part.open=q.length?!!n:part.dataset.original==='true';count+=n;
    if(!q.length)delete part.dataset.original;
   }
   root.querySelector('#studio-count').textContent=count+' '+t('موضوع','topics');
   for(const section of root.querySelectorAll('.construction-index,.st-lanes'))section.hidden=!section.querySelector('.st-lane:not([hidden])');
  }
 }
 const warning=()=>t('تعذّر الحفظ الدائم. التغيير متاح مؤقتاً في هذه الصفحة فقط.','Storage unavailable. Changes are temporary on this page.');
 function act(action,id,el){
  if(action==='studio-search'||action==='studio-pick')return search(action==='studio-pick');
  if(action==='studio-more'){
   const start=document.querySelectorAll('#studio-results a').length;
   limit+=12;showResults();document.querySelectorAll('#studio-results a')[start]?.focus();return;
  }
  if(action==='studio-clear'){
   if(confirm(mirror?.enabled()?t('حذف جميع الملاحظات والعلامات من هذا الجهاز والحساب المتزامن؟','Delete ALL notes and bookmarks here and on your synced account?'):t('مسح كل علاماتك وملاحظاتك من هذا المتصفح؟','Clear all your bookmarks and notes in this browser?'))){
    const ok=shelf.clear();if(!ok)toast(warning());return render();
   }return;
  }
  const m=topics().find(x=>x.id===id);
  if(!m)return;
  const current=shelf.get(id);
  if(action==='studio-note'){
   noteOwner=shelf.key();originalNote=current.note;
   modal(t('ملاحظتي','My note'),`<div class="stack"><label for="studio-text">${esc(m.title)}</label><textarea id="studio-text" dir="auto" rows="6" maxlength="2000" autocomplete="off">${esc(current.note)}</textarea><small>${localNote()}</small><div class="actions">${btn('studio-save',t('حفظ الملاحظة','Save note'),'Check','btn',id)}${current.note?btn('studio-delete',t('حذف الملاحظة','Delete note'),'','bare',id):''}</div></div>`);
   document.getElementById('studio-text').focus();return;
  }
  let ok,label;
  if(action==='studio-pin'){
   ok=shelf.change(id,{pinned:!current.pinned});
   label=current.pinned?t('أزيلت العلامة','Bookmark removed'):t('حُفظ في مكتبتي','Bookmarked');
  }else if(action==='studio-save'||action==='studio-delete'){
   if(noteOwner!==shelf.key()){document.getElementById('dialog').close();return toast(t('تغيّر الحساب. افتح الموضوع من جديد.','Account changed. Open this topic again.'))}
   const note=action==='studio-delete'?'':document.getElementById('studio-text').value.trim();
   if(current.note!==originalNote&&!confirm(t('تغيّرت الملاحظة أثناء التحرير. هل تريد استبدال النسخة الأحدث بمسودتك؟','The saved note changed while editing. Replace the newer note with your draft?')))return;
   if(!note&&current.note&&!confirm(t('حذف هذه الملاحظة؟','Delete this note?')))return;
   if(!note&&!current.note){document.getElementById('studio-text').focus();return}
   ok=shelf.change(id,{note});label=note?t('حُفظت الملاحظة','Note saved'):t('حُذفت الملاحظة','Note deleted');
   document.getElementById('dialog').close();
  }else return;
  toast(ok?label:warning());
  // Keep the reader position and any partially completed exercise intact.
  const bar=document.querySelector('#rm-detail .st-actions');
  if(bar){
   bar.innerHTML=notebookButtons(id,shelf,btn,t);
   bar.querySelector(action==='studio-pin'?'[data-act="studio-pin"]':'[data-act="studio-note"]')?.focus({preventScroll:true});
   return;
  }
  return render();
 }
 return {home,workspace,fieldwiseHub,saved,act,input,search,makeIndex};
}
export function notebookButtons(id,shelf,btn,t){
 const r=shelf.get(id);
 return btn('studio-pin',r.pinned?t('محفوظ','Saved'):t('حفظ','Bookmark'),r.pinned?'Check':'Bookmark','bare',id)+btn('studio-note',r.note?t('ملاحظتي','My note'):t('ملاحظة','Note'),'NotebookPen','bare',id);
}
