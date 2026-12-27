import {I} from './icons.mjs';
import {referencesFor,referenceCoverage,nodeLearning} from './references.mjs';
import {tutorCatalog} from './tutor-model.mjs';
import {sections,correct} from './mastery.mjs';

const day=86400000;
const target=id=>'roadmap/'+id;
const clean=x=>String(x).toLowerCase().normalize('NFKD').replace(/[\u064b-\u065f\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/[-_./]+/g,' ');
const symbols={engineering:'CircuitBoard',equipment:'Gauge',management:'BriefcaseBusiness',tools:'SlidersHorizontal',lessons:'GraduationCap',practice:'Target',field:'ClipboardList',library:'BookOpen'};
const catalog=tutorCatalog;
const searchable=new Map();
export function matches(m,query){
 if(!query.trim())return true;
 if(!searchable.has(m.id)){
  const text=[false,true].map(en=>{
   const x=catalog(en).byId.get(m.id);
   return [x.id,x.series,x.title,x.goal,x.keywords,...x.steps.map(s=>s.title)].join(' ');
  });
  searchable.set(m.id,clean(text.join(' ')));
 }
 return clean(query).split(/\s+/).every(word=>searchable.get(m.id).includes(word));
}

// Nothing entered in a question, report, or project form is stored in this book.
export function progressBook(viewer,storage=()=>localStorage,now=()=>Date.now()){
 const memory=new Map();
 let owner='',rows={},temporary=false;
 function account(){
  const key='eb-roadmaps-v1:'+String(viewer()?.uid||'guest');
  if(owner===key)return;
  owner=key;temporary=memory.has(key);
  if(temporary){rows=memory.get(key);return}
  try{
   const parsed=JSON.parse(storage().getItem(key));
   rows=parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};
  }catch{rows={};temporary=true}
 }
 function save(){
  try{storage().setItem(owner,JSON.stringify(rows));temporary=false;memory.delete(owner)}
  catch{temporary=true;memory.set(owner,rows)}
 }
 function state(m){
  account();
  const r=rows[m.id],total=m.steps.length+1;
  const count=Number.isInteger(r?.count)&&r.count>=0&&r.count<=total?r.count:0;
  const updated=Number.isFinite(r?.updated)?r.updated:0;
  const passed=count===total,due=passed&&now()-updated>=7*day;
  return {total,count,updated,passed,due};
 }
 function advance(m,index){
  const {count,passed}=state(m);
  if(passed||index!==count||index>=m.steps.length)return false;
  rows[m.id]={count:count+1,updated:now()};save();return true;
 }
 function check(m,raw){
  const {count,total}=state(m);
  if(count!==m.steps.length||!correct(m.check,raw))return false;
  rows[m.id]={count:total,updated:now()};save();return true;
 }
 function rewind(m,count){
  const current=state(m).count;
  if(!Number.isInteger(count)||count<0||count>=current)return;
  if(count)rows[m.id]={count,updated:now()};
  else delete rows[m.id];
  save();
 }
 function clear(){account();rows={};save()}
 return {state,advance,rewind,check,clear,temporary:()=>{account();return temporary}};
}
// A bounded diagnostic, deliberately separate from completion and certification.
export const skillDomains=[
 ['electrical','الكهرباء','Electrical',['construction-electrical-relay','commissioning-electrical-pms','commissioning-electrical-lab']],
 ['instrumentation','الأجهزة والتحكم','Instrumentation & control',['commissioning-instrumentation-instruments','commissioning-instrumentation-loops','operation-instrumentation-controls']],
 ['mechanical','الميكانيك','Mechanical',['operation-mechanical-pumps','operation-mechanical-compressors','operation-mechanical-turbines']],
 ['management','الإدارة والعقود','Management & contracts',['mg-schedule','mg-evaluate','mg-change']]
];
export function skillReport(catalog,answers){
 const rows=skillDomains.map(([id,ar,en,ids])=>{
  const questions=ids.map(key=>{
   const m=catalog.byId.get(key),raw=answers.get(key);
   return {m,answered:typeof raw==='string'&&raw.trim()!=='',passed:correct(m.check,raw)};
  });
  return {id,ar,en,questions,earned:questions.filter(q=>q.passed).length,total:questions.length};
 });
 return {rows,earned:rows.reduce((n,r)=>n+r.earned,0),total:rows.reduce((n,r)=>n+r.total,0),answered:rows.reduce((n,r)=>n+r.questions.filter(q=>q.answered).length,0)};
}
// The diagram uses the existing curriculum, not a second progression system.
// Engineering captions name the actual phenomenon behind each activity.
const engineeringNodes={
 relay:[['مبدأ CT ومسار الحماية','CT and protection path'],['مطابقة النسبة وسجلات الريليه','CT ratio and relay records']],
 pms:[['بنية PMS: الطلب والأمر والتأكيد','PMS: request, command and feedback'],['قراءة الإشارات وتسلسلها','Read and trace the signals']],
 lab:[['أهداف القياس ووحداته','Measurement purpose and units'],['تفسير بيانات الفحص','Interpret test data']],
 power:[['مسار القدرة ووحدات القياس','Power path and units'],['مقارنة قياسات التغذية','Compare supply measurements']],
 instruments:[['مدى القياس و4–20 mA','Measurement range and 4–20 mA'],['تحويل الإشارة إلى قيمة هندسية','Convert signal to engineering value']],
 loops:[['مسار الإشارة من Tag إلى I/O','Signal path from tag to I/O'],['مطابقة التوصيل مع سجل الحلقات','Match wiring to loop records']],
 controls:[['المدخلات والسماح والمخرجات','Inputs, permissives and outputs'],['قراءة المنطق والحالة الراجعة','Read logic and feedback']],
 valves:[['الأمر وموضع الصمام','Valve demand and travel'],['مقارنة الموضع المطلوب والمقاس','Compare demand and measured travel']],
 pumps:[['السحب والطرد وفرق الضغط','Suction, discharge and pressure rise'],['مقارنة قراءات المضخة','Compare pump readings']],
 compressors:[['مراحل الضغط وحالة التحميل','Compression stages and load state'],['مقارنة سجلات الضاغط','Compare compressor records']],
 turbines:[['السرعة والحمل ودرجة الحرارة','Speed, load and temperature'],['مقارنة قراءات التشغيل','Compare operating readings']],
 piping:[['رقم الخط والاتجاه والربط','Line identifier, direction and endpoints'],['مطابقة المخطط والسجل','Match drawing and register']]
};
export function graphLabels(m,en){
 const n=+!!en,branch=m.id.split('-').slice(-1)[0],specific=m.group==='engineering'&&engineeringNodes[branch];
 return m.steps.map((s,i)=>specific&&i<2?specific[i][n]:s.title);
}
export function graphNodes(m,v,en){
 return [...graphLabels(m,en),en?'Mastery check':'اختبار الإتقان'].map((title,i)=>({
  index:i,title,kind:i===m.steps.length?'assessment':'step',
  state:i<v.count?'done':i===v.count?'current':'upcoming',
  route:m.steps[i]?.route||''
 }));
}
export function routeMap(parts){
 const [page,a,b,c]=parts;
 if(page==='stage'&&c)return [a,b,c].join('-');
 if(page==='management'&&a)return a==='tools'?'tool-'+b:a==='register'?'register':'mg-'+a;
 if(page==='library'&&a)return 'note-'+a;
 if(page==='lesson')return 'lesson-'+a;
 if((page==='lab'||page==='review')&&a)return 'practice-'+a;
 if(page==='field')return 'field-'+(a||'logic');
 if(['inspection','record','reports'].includes(page))return 'reports';
 return '';
}

export function roadmaps({t,esc,btn,link,english,viewer,standalone,missing}){
 const book=progressBook(viewer);
 const data=()=>catalog(!!english());
 const $=s=>document.querySelector(s);
 const arrow=()=>I(t('ChevronLeft','ChevronRight'),18);
 const name=()=>t('خرائط الإتقان','Mastery roadmaps');
 const code=m=>target(m.id);
 const recall=m=>({
  engineering:t('أخفِ المثال. ارسم المسار واشرح ما يثبته كل سجل ومعلومة لا يمكن استنتاجها منه.','Hide the example. Sketch the system and name one fact each record proves and one it leaves open.'),
  management:t('بدّل أحد قيود الحالة. اشرح كيف يتغير القرار ومن يراجعه وما الدليل الذي تحتفظ به.','Change one constraint. Explain how the decision changes, who reviews it and which evidence to retain.'),
  tools:t('قدّر أثر تغيير مدخل واحد قبل إعادة الحساب، ثم فسّر أي فرق عن تقديرك.','Predict the effect of changing one input before recalculating. Explain any difference.'),
  equipment:t('أعد بناء سجل تجريبي بوسم مختلف وحدّد أي معلومة ناقصة تمنع تقييمه.','Reconstruct a sample row with a different tag and identify any missing information that prevents evaluation.'),
  practice:t('حل حالة ثانية دون تلميحات وفسّر كل جواب من الإجابات الثلاث.','Solve another case without hints and explain all three responses.'),
  lessons:t('علّم الفكرة لزميل بمثال من إنشائك وبيّن أين قد يخطئ المبتدئ.','Teach the idea to a colleague using your own example and identify a likely beginner mistake.'),
  field:t('غيّر قراءة واحدة في المثال الافتراضي، وافصل الملاحظة عن تفسيرها وحدّد الدليل اللازم.','Vary one fictional reading. Separate the observation from its interpretation and specify what evidence is needed.'),
  library:t('غيّر قيمة واحدة وأعد حل المسألة. تحقّق من النتيجة بحساب عكسي أو تقدير تقريبي.','Change one value and solve again. Check the result using a reverse calculation or an estimate.')
 })[m.group];
 const progress=m=>{const v=book.state(m);return '<bdi>'+v.count+' / '+v.total+'</bdi>'};
 const stats=m=>{const v=book.state(m);return `<progress value="${v.count}" max="${v.total}" aria-label="${esc(m.title)}"></progress>`};
 const notice=()=>book.temporary()?t('تعذّر الحفظ الدائم. التقدّم مؤقت في هذا التبويب.','Storage unavailable. Progress lasts for this tab only.'):t('يُحفظ تقدّم الخرائط في هذا المتصفح على هذا الجهاز فقط.','Roadmap progress is saved only in this browser on this device.');
 const status=m=>{
  const v=book.state(m);
  return v.due?t('حان وقت المراجعة','Review due'):v.passed?t('مكتمل','Completed'):v.count?t('قيد التعلّم','In progress'):t('ابدأ','Start');
 };
 let term='',filter='',group='',lastId='',priorUser,diagnostic=null,mapMode='graph',mapTopic='',mapSelection=null;
 function checkOwner(){
  if(priorUser!==viewer()?.uid){term='';filter='';group='';lastId='';diagnostic=null;mapMode='graph';mapTopic='';mapSelection=null;priorUser=viewer()?.uid}
 }
 function referencePanel(m,compact=false){
  const rows=referencesFor(m.id);
  if(!rows.length)return '';
  const labels={article:t('مقال متاح للقراءة','Public article'),guide:t('دليل أو وثائق','Public guide / documentation'),video:t('فيديو تعليمي','Learning video'),course:t('دورة · قد تتطلب تسجيل أو اشتراك','Course · registration or membership may be required'),catalog:t('كتالوج · قد يتطلب اشتراكاً','Catalog · membership may be required')};
  const contents=`<div class="rm-reference-list">${rows.map(r=>`<article class="rm-reference-card">
    <div class="rm-reference-meta"><bdi>${esc(r.provider)}</bdi><small>${labels[r.kind]}</small></div>
    <h3>${esc(r.title[+!!english()])}</h3><p>${esc(r.focus[+!!english()])}</p>
    <a class="btn soft" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${I('ArrowUpRight',17)} ${t('افتح المصدر الأصلي','Open original source')}</a>
   </article>`).join('')}</div>
   <p class="rm-note">${t('روابط خارجية تم التحقق من توفرها في نتائج البحث بتاريخ 27 ديسمبر 2026. الوصف إرشادي من ExpertBridge؛ لا ننقل المقال أو الدورة. قد تتغير إتاحة المصدر. للفحوصات الفعلية اتبع المرجع المعتمد وإجراءات السلامة.','External links located in search on 27 Dec 2026. ExpertBridge provides reading guidance; articles and courses remain on the source sites. Availability may change. For actual tests follow approved references and safety procedures.')}</p>`;
  const title=t('المصادر والمراجعة الخارجية','External review & references');
  return compact?`<details class="rm-reference-panel rm-reference-compact"><summary>${I('BookOpen',20)} ${title} <bdi>${rows.length}</bdi></summary>${contents}</details>`:
   `<section class="rm-reference-panel" id="rm-references"><h2 tabindex="-1">${I('BookOpen',22)} ${title}</h2><p>${t('ماذا تراجع من هذه المصادر لتتوسع في هذا الموضوع؟','What should you review to deepen your knowledge of this topic?')}</p>${contents}</section>`;
 }
 function banner(parts){
  checkOwner();
  const [page='home',a,b]=parts,route=parts.join('/');
  if(['roadmap','roadmaps'].includes(page))return '';
  const id=routeMap(parts),prev=lastId&&data().byId.get(lastId);
  const other=prev&&prev.id!==id&&prev.steps.some(s=>s.route===route);
  const current=id&&data().byId.get(id);
  const hub=({'':'',home:'',stage:'engineering',management:'management',library:'library',courses:'lessons',lab:'practice',plan:''});
  if(!current&&!other&&!Object.hasOwn(hub,page))return '';
  const side=other?link(code(prev),t('الرجوع إلى ','Back to ')+esc(prev.title),'ArrowUpRight','rm-back'):'';
  if(current){
   return `<div class="rm-links"><a class="rm-entry" href="#${code(current)}">${I('ListChecks')}<strong>${t('خريطة الإتقان','Roadmap')} · ${esc(current.title)}</strong><span>${progress(current)} ${arrow()}</span></a>${link('tutor/'+current.id,t('اسأل المساعد','Ask AI'),'Sparkles','rm-back')}${side}</div>${referencePanel(current,true)}`;
  }
  if(other)return `<div class="rm-links">${side}</div>`;
  const sub=page==='stage'&&a&&data().all.some(m=>m.id.startsWith(a+'-'+(b?b+'-':'')))?a+(b?'-'+b:''):hub[page];
  const destination='roadmaps'+(sub?'/'+sub:'');
  const resume=page==='plan'||page==='home'||!page?ongoing()[0]:null;
  return `<div class="rm-links"><a class="rm-entry" href="#${destination}">${I('ListChecks')}<strong>${name()}</strong><span>${t('خطوة بخطوة','Step by step')} ${arrow()}</span></a>${link('tutor',t('المساعد الذكي','AI tutor'),'Sparkles','rm-back')}${resume?link(code(resume),t('تابع · ','Resume · ')+esc(resume.title),'CirclePlay','rm-back'):''}</div>`;
 }
 function ongoing(){
  return data().all.filter(m=>{const v=book.state(m);return v.count&&!v.passed}).sort((a,b)=>book.state(b).updated-book.state(a).updated);
 }
 function byGroup(m,g){
  return !g||m.group===g||(m.group==='engineering'&&m.id.startsWith(g+'-'));
 }
 function option(k,text,value){
  return `<option value="${esc(k)}"${k===value?' selected':''}>${esc(text)}</option>`;
 }
 function list(){
  const labels=sections(t),all=data().all;
  const items=all.filter(m=>{
   if(!byGroup(m,group)||!matches(m,term))return false;
   const v=book.state(m);
   return !filter||filter==='new'&&!v.count||filter==='active'&&v.count&&!v.passed||filter==='done'&&v.passed||filter==='due'&&v.due;
  });
  if(!items.length)return `<div class="panel rm-empty"><p>${t('لم نجد خريطة بهذه الخيارات.','No roadmaps match these filters.')}</p>${btn('map-clear',t('إظهار الكل','Show all'),'RefreshCw','bare')}</div>`;
  return `<div class="rm-count" role="status">${t('النتائج','Results')} · ${items.length}</div>`+Object.entries(labels).map(([g,label])=>{
   const rows=items.filter(x=>x.group===g);
   if(!rows.length)return '';
   return `<section class="rm-group"><h2>${I(symbols[g],21)} ${label} <small>${rows.length}</small></h2><div class="rm-grid">${rows.map(m=>{
    const v=book.state(m);
    return `<a class="rm-card${v.passed?' rm-done':''}" href="#${code(m)}"><small>${esc(m.series)}</small><strong>${esc(m.title)} ${arrow()}</strong><span>${v.passed?I('CircleCheck',16):''}${status(m)} ${progress(m)}</span>${stats(m)}</a>`;
   }).join('')}</div></section>`;
  }).join('');
 }
 function hub(section=''){
  checkOwner();
  if(section==='skills')return skills();
  const {all}=data(),groups=sections(t);
  const phases=new Map();
  for(const m of all.filter(v=>v.group==='engineering')){
   const [phase,dept]=m.id.split('-');
   phases.set(phase,m.series.split(' · ')[0]);phases.set(phase+'-'+dept,m.series);
  }
  if(section&&!Object.hasOwn(groups,section)&&!phases.has(section))return missing();
  if(section&&section!==group){group=section;term='';filter=''}
  const current=ongoing(),due=all.filter(m=>book.state(m).due);
  const done=all.filter(m=>book.state(m).passed).length,resume=current[0]||due[0];
  return `<div class="rm" id="rm-hub">
   <section class="rm-hero"><div class="rm-copy">
    <span class="rm-overline">${I('ListChecks')} ExpertBridge × Fieldwise</span>
    <h1>${name()}</h1>
    <p>${t('اختَر موضوعاً، طبّق الخطوات، ثم اختبر نفسك بمثال جديد.','Pick a topic, work through the steps and test yourself on a new example.')}</p>
    <p class="rm-reference-coverage"><bdi>${referenceCoverage(all).covered}/${all.length}</bdi> ${t('موضوعاً مع مراجع خارجية','topics with external references')}</p>
    ${link('roadmaps/skills',t('تقييم المهارات','Skills assessment'),'Target','btn rm-resume')} ${link('tutor',t('المساعد الذكي','AI tutor'),'Sparkles','rm-back')}${resume?link(code(resume),(current.length?t('تابع · ','Resume · '):t('راجع · ','Review · '))+esc(resume.title),'CirclePlay','btn rm-resume'):''}
   </div><div class="rm-summary"><div><bdi>${done} / ${all.length}</bdi> ${t('مكتملة','completed')}</div><progress aria-label="${name()}" value="${done}" max="${all.length}"></progress><span>${current.length} ${t('قيد التعلّم','in progress')} · ${due.length} ${t('للمراجعة','due for review')}</span></div></section>
   <div class="rm-controls">
    <label>${t('ابحث بالعربية أو بالإنجليزية','Search in English or Arabic')}<span class="rm-find">${I('Search',19)}<input id="rm-search" type="search" maxlength="90" value="${esc(term)}" placeholder="${t('الريليه، PMS، العقود…','PMS, relay, contracts…')}"></span></label>
    <label>${t('القسم','Section')}<select id="rm-group">${option('',t('كل الأقسام','All sections'),group)}${Object.entries(groups).map(([k,v])=>option(k,v,group)).join('')}<optgroup label="${t('المراحل والتخصصات','Phases & disciplines')}">${[...phases].map(([k,v])=>option(k,v,group)).join('')}</optgroup></select></label>
    <label>${t('التقدّم','Progress')}<select id="rm-state">${[['',t('الكل','All')],['new',t('لم تبدأ','Not started')],['active',t('قيد التعلّم','In progress')],['done',t('مكتمل','Completed')],['due',t('حان وقت المراجعة','Review due')]].map(([k,v])=>option(k,v,filter)).join('')}</select></label>
    ${btn('map-clear',t('مسح','Clear'),'RefreshCw','bare')}
   </div><small class="rm-note">${notice()}</small><div id="rm-results">${list()}</div>
  </div>`;
 }
 function skills(){
  checkOwner();
  const back=link('roadmaps',name(),'ListChecks','btn soft');
  const question=m=>{
   const q=m.check;
   return `<fieldset class="rm-block"><legend>${esc(m.title)}</legend><p>${esc(q.ask)}</p>
   ${q.options?q.options.map((op,i)=>`<label class="option"><input type="radio" name="${m.id}" value="${i}" required><bdi>${esc(op)}</bdi></label>`).join(''):`<label class="rm-number">${t('إجابتك','Your answer')}<input name="${m.id}" inputmode="decimal" maxlength="22" required dir="ltr"><bdi>${esc(q.unit)}</bdi></label>`}</fieldset>`;
  };
  const result=diagnostic&&skillReport(data(),diagnostic);
  const body=result?`<section class="panel stack"><h2>${t('نتيجتك التشخيصية','Diagnostic result')} · <bdi>${result.earned}/${result.total}</bdi></h2>
   <p>${t('هذه عينة قصيرة من المعرفة، وليست درجة كفاءة مهنية.','This is a short knowledge sample, not a professional competency rating.')}</p>
   <div class="rm-grid">${result.rows.map(r=>`<section class="rm-card"><strong>${t(r.ar,r.en)} <bdi>${r.earned}/${r.total}</bdi></strong><progress value="${r.earned}" max="${r.total}" aria-label="${t(r.ar,r.en)}"></progress>
   ${r.questions.map(q=>`<div class="rm-skill-answer"><strong>${I(q.passed?'CircleCheck':'BookOpen',18)} ${esc(q.m.title)}</strong><p>${esc(q.m.check.why)}</p>${!q.passed?link(code(q.m),t('ادرس الخريطة','Study roadmap'),'ListChecks','btn soft')+' '+link('tutor/'+q.m.id,t('اسأل المساعد','Ask AI'),'Sparkles','rm-back')+(!standalone?link(q.m.mentor,t('اسأل خبير','Ask expert'),'UsersRound','rm-back'):''):''}</div>`).join('')}</section>`).join('')}</div>
   ${btn('map-skills-reset',t('أعد التقييم','Retake assessment'),'RefreshCw','btn soft')}</section>`:
   `<form class="stack" data-form="map-skills" autocomplete="off">${skillDomains.map(([id,ar,en,ids])=>`<section class="rm-group"><h2>${t(ar,en)}</h2><div class="rm-grid">${ids.map(id=>question(data().byId.get(id))).join('')}</div></section>`).join('')}<p class="rm-try" role="status"></p><button class="btn" type="submit">${t('اعرض النتيجة وخطة الدراسة','Show result and study plan')}</button></form>`;
  return `<article class="rm" id="rm-skills"><div class="rm-top">${back}</div><section class="rm-hero"><div class="rm-copy"><h1>${t('مركز تقييم المهارات','Skills assessment')}</h1><p>${t('12 سؤالاً تطبيقياً في أربعة تخصصات لتحديد الموضوعات التي تحتاج مراجعة. النتيجة مؤقتة ولا تغيّر تقدّمك.','12 applied questions across four disciplines identify topics to review. Results are temporary and do not change your progress.')}</p></div></section>${body}</article>`;
 }
 function search(){
  term=$('#rm-search').value;group=$('#rm-group').value;filter=$('#rm-state').value;
  $('#rm-results').innerHTML=list();
 }
 function nodeStudy(m,i){
  const material=nodeLearning(m,i),lang=+!!english();
  const type={article:t('مقال','Article'),guide:t('دليل / وثائق','Guide / documentation'),video:t('فيديو','Video'),course:t('دورة · قد تتطلب تسجيل','Course · registration may be required'),catalog:t('كتالوج · قد يتطلب اشتراك','Catalog · membership may be required')};
  return `<div class="rm-node-study" data-node-study="${i}"><div class="rm-node-explanation"><strong>${t('شرح مختصر','Brief explanation')}</strong><p>${esc(material.notes[lang])}</p></div>
   <div class="rm-node-resources"><strong>${I('BookOpen',17)} ${t('توسع في هذه العقدة','Learn more about this node')}</strong>
   ${material.sources.map(r=>`<a class="rm-node-source" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer"><span><bdi>${esc(r.provider)}</bdi> · ${type[r.kind]}</span><b>${esc(r.title[lang])}</b><small>${esc(r.focus[lang])}</small>${I('ArrowUpRight',17)}</a>`).join('')}
   <small class="rm-note">${t('المراجع مقترحة للمراجعة، وقد تغطي جزءاً من العقدة فقط. الدورات والفيديوهات بحسب إتاحة المصدر.','Suggested reading may cover only part of this node. Courses and videos depend on source availability.')}</small></div></div>`;
 }
 function stepCard(m,s,i,v){
  const done=i<v.count,active=i===v.count;
  const label=s.route.startsWith('roadmap/')?t('تدرّب على البند','Study this field'):s.route.startsWith('lab/')?t('حل الحالة','Open case'):s.route.startsWith('management/register')?t('افتح السجل','Open register'):s.route.startsWith('management/tools/')?t('جرّب الحاسبة','Try calculator'):t('افتح التطبيق العملي','Open activity');
  return `<li class="rm-step${active?' rm-now':''}${done?' rm-done':''}" ${active?'aria-current="step"':''}>
   <span class="rm-pin">${done?I('Check',18):i+1}</span>
   <div class="rm-block">
    <h2 tabindex="-1" id="rm-heading-${i}">${esc(graphLabels(m,!!english())[i])}</h2>
    <p>${esc(s.body)}</p>
    ${nodeStudy(m,i)}
    ${s.record?`<div class="rm-record" dir="auto">${esc(s.record)}</div>`:''}
    ${s.hint?`<details class="rm-hint"><summary>${t('قارن إجابتك بعد المحاولة','Check your reasoning after trying')}</summary><p dir="auto">${esc(s.hint)}</p></details>`:''}
    <div class="actions">
     ${s.route?link(s.route,label,'ArrowUpRight','btn soft'):''}
     ${active?btn('map-step',t('أكملت الخطوة','Mark step complete'),'Check','btn',i):''}
     ${done&&i===v.count-1?btn('map-undo',t('تراجع','Undo'),'RefreshCw','bare',i):''}
    </div>
   </div></li>`;
 }
 function assessment(m,v){
  const q=m.check,i=m.steps.length;
  const title=t('اختبر إتقانك','Mastery check');
  const question=`<form data-form="map-check" class="rm-form" autocomplete="off" data-id="${m.id}">
   <fieldset><legend>${esc(q.ask)}</legend>
   ${q.options?q.options.map((op,j)=>`<label class="option"><input type="radio" value="${j}" name="answer" required><bdi>${esc(op)}</bdi></label>`).join(''):
   `<label class="rm-number">${t('إجابتك','Your answer')}<input type="text" name="answer" inputmode="decimal" maxlength="22" dir="ltr" required><bdi>${esc(q.unit)}</bdi></label>`}
   </fieldset>
   <div role="status" class="rm-try"></div>
   <button type="submit" class="btn">${I('Target',18)} ${t('تحقّق من الإجابة','Check answer')}</button>
  </form>`;
  const complete=`<div class="rm-success">
   <strong>${I('CircleCheck')} ${t('إجابة صحيحة. أكملت الخريطة.','Correct. Roadmap complete.')}</strong>
   <p>${esc(q.ask)}</p><p><bdi>${esc(q.options?q.options[q.answer]:[q.answer,q.unit].join(' '))}</bdi> · ${esc(q.why)}</p>
   <strong>${I('CalendarClock')} ${v.due?t('حان وقت المراجعة','Review due'):t('راجع بعد أسبوع','Review in one week')}</strong><p>${recall(m)}</p>
   ${btn('map-repeat',t('أعد الاختبار','Retake check'),'RefreshCw','bare')}
  </div>`;
  return `<li class="rm-step ${v.passed?'rm-done':v.count===i?'rm-now':''}">
   <span class="rm-pin">${I(v.passed?'Check':'Target',19)}</span>
   <div class="rm-block"><h2 tabindex="-1" id="rm-heading-${i}">${title}</h2>
    ${nodeStudy(m,i)}
    ${v.passed?complete:v.count===i?question:`<p>${t('أكمل الخطوات بالتسلسل لفتح مسألة جديدة.','Complete the steps in order to unlock a new problem.')}</p>`}
   </div>
  </li>`;
 }
 function graph(m,v,next,related){
  const nodes=graphNodes(m,v,!!english());
  const selected=Number.isInteger(mapSelection)?mapSelection:Math.min(v.count,m.steps.length);
  const labels={done:t('مكتمل','Done'),current:t('الآن','Current'),upcoming:t('لاحقاً','Upcoming')};
  const iconFor=n=>n.state==='done'?'CircleCheck':n.kind==='assessment'?'Target':n.state==='current'?'CirclePlay':'BookOpen';
  const nodeButton=n=>`<button type="button" class="rm-graph-node rm-${n.state}${n.index===selected?' rm-selected':''}" data-act="map-select" data-id="${n.index}" aria-pressed="${n.index===selected}" ${n.state==='current'?'aria-current="step"':''}>
   <span class="rm-node-meta">${I(iconFor(n),17)} ${labels[n.state]}</span><strong>${esc(n.title)}</strong></button>`;
  const branchLabel=route=>route.startsWith('roadmap/')?t('خريطة فرعية','Sub-roadmap'):route.startsWith('lab/')?t('حالة عملية','Practice case'):route.startsWith('management/tools/')?t('أداة وحاسبة','Calculator'):route.startsWith('management/register')?t('سجل العمل','Work register'):route.startsWith('lesson/')?t('الدرس','Lesson'):route.startsWith('library/')?t('المسألة','Problem'):route.startsWith('stage/')?t('التطبيق الهندسي','Engineering activity'):t('التطبيق العملي','Practical activity');
  const branchLink=n=>n.route?link(n.route,branchLabel(n.route),'BookOpen','rm-graph-branch'):
    n.kind==='assessment'?link('tutor/'+m.id,t('مراجعة مع AI','Review with AI'),'Sparkles','rm-graph-branch'):'';
  const branch=(html,side)=>html?`<div class="rm-graph-side rm-side-${side}">${html}</div>`:'';
  const relatedNodes=[...(next?[next]:[]),...related];
  const panel=selected===m.steps.length?assessment(m,v):stepCard(m,m.steps[selected],selected,v);
  return `<div class="rm-map-layout">
   <section class="rm-map-board" id="rm-map-board" aria-label="${t('خريطة التعلّم التفاعلية','Interactive learning map')}">
    <div class="rm-map-legend"><span> <i class="rm-key done"></i>${labels.done}</span><span><i class="rm-key current"></i>${labels.current}</span><span><i class="rm-key upcoming"></i>${labels.upcoming}</span></div>
    <div class="rm-graph-row rm-root-row">
      ${branch(btn('map-reference',t('المراجع الخارجية','References'),'BookOpen','rm-graph-branch'),'start')}
      <div class="rm-graph-root"><small>${t('ابدأ من هنا','Start here')}</small><strong>${esc(m.title)}</strong></div>
      ${branch(link('tutor/'+m.id,t('المساعد الذكي','AI tutor'),'Sparkles','rm-graph-branch'),'end')}
    </div>
    <div class="rm-graph-spine">${nodes.map((n,i)=>`<div class="rm-graph-row"><span class="rm-graph-line" aria-hidden="true"></span>
      ${i%2===1?branch(branchLink(n,i),'start'):''}${nodeButton(n)}${i%2===0?branch(branchLink(n,i),'end'):''}
    </div>`).join('')}</div>
    ${relatedNodes.length?`<div class="rm-graph-finish"><div class="rm-graph-root rm-related-root">${t('واصل المسار','Continue learning')}</div><div class="rm-graph-children">${relatedNodes.map(x=>link(code(x),`<small>${x===next?t('الخطوة التالية','Up next'):t('موضوع مرتبط','Related topic')}</small><strong>${esc(x.title)}</strong><span>${esc(x.series)}</span>`,'','rm-child-node')).join('')}</div></div>`:''}
   </section>
   <section class="rm-map-inspector" id="rm-map-inspector" aria-label="${t('تفاصيل العقدة','Node details')}">
     <div class="rm-inspector-head"><span>${t('تفاصيل العقدة','Node details')}</span>${btn('map-top',t('الخريطة','Map'),'ListChecks','bare')}</div>
     <ol class="rm-line">${panel}</ol>
     <div class="rm-inspector-actions">${selected>0?btn('map-select',t('السابق','Previous'),'','btn soft',selected-1):''}${selected<m.steps.length?btn('map-select',t('التالي','Next'),'','btn soft',selected+1):''}</div>
     ${!standalone?link(m.mentor,t('اسأل خبيراً عن الموضوع','Ask a mentor about this topic'),'UsersRound','rm-back'):''}
     <small class="rm-note">${notice()}</small>
   </section>
  </div>`;
 }
 function detail(id){
  checkOwner();
  const {byId}=data(),m=byId.get(id);
  if(!m)return missing();
  lastId=id;
  const v=book.state(m),next=byId.get(m.next);
  if(mapTopic!==id){mapTopic=id;mapSelection=null;}
  if(!Number.isInteger(mapSelection)||mapSelection<0||mapSelection>m.steps.length)mapSelection=Math.min(v.count,m.steps.length);
  const related=[...new Set(m.related)].filter(key=>key!==m.next).map(key=>byId.get(key)).filter(Boolean);
  const label=x=>`<span><small>${esc(x.series)}</small>${esc(x.title)}</span>${arrow()}`;
  return `<article id="rm-detail" data-id="${id}" class="rm">
   <div class="row rm-top">${link('roadmaps',name(),t('ArrowRight','ArrowLeft'),'bare')}<div class="actions">${link(m.source,t('افتح الموضوع','Open topic'),'BookOpen','bare')}${link('tutor/'+m.id,t('اسأل المساعد','Ask AI'),'Sparkles','btn soft')}</div></div>
   <div class="rm-hero"><div class="rm-copy"><span class="rm-overline">${I(symbols[m.group])} ${esc(m.series)}</span>
    <h1>${esc(m.title)}</h1><p>${esc(m.goal)}</p></div>
    <div class="rm-summary"><div>${progress(m)} ${t('خطوات','steps')}</div>${stats(m)}
     ${v.passed?`<span>${status(m)}</span>`:btn('map-jump',v.count?t('تابع من هنا','Resume'):t('ابدأ التعلّم','Start learning'),'CirclePlay','bare')}
    </div>
   </div>
   <div class="rm-map-toolbar"><div><h2>${t('خريطة التعلّم','Learning map')}</h2><p>${t('اضغط أي عقدة لفتح تفاصيلها. أكمل العقد بالترتيب لتفعيل الاختبار.','Select a node for details. Complete nodes in order to unlock the assessment.')}</p></div><div class="rm-view-toggle" aria-label="${t('طريقة العرض','View mode')}"><button type="button" data-act="map-view" data-id="graph" aria-pressed="${mapMode==='graph'}">${I('CircuitBoard',18)} ${t('مخطط','Diagram')}</button><button type="button" data-act="map-view" data-id="list" aria-pressed="${mapMode==='list'}">${I('ListChecks',18)} ${t('قائمة','List')}</button></div></div>
   ${mapMode==='graph'?graph(m,v,next,related):`<div class="rm-cols"><ol class="rm-line">${m.steps.map((s,i)=>stepCard(m,s,i,v)).join('')}${assessment(m,v)}</ol>
   <aside class="rm-aside">
    ${!standalone?`<section class="panel"><h3>${t('عندك سؤال؟','Have a question?')}</h3><p>${t('افتح مسودة سؤال مرتبطة بالموضوع وراجعها قبل الإرسال.','Open a question about this topic and review it before sending.')}</p>${link(m.mentor,t('اسأل خبير','Ask a mentor'),'UsersRound','btn soft')}</section>`:''}
    ${next||related.length?`<section class="panel rm-related">
     ${next?`<h3>${t('الخطوة التالية','Up next')}</h3>${link(code(next),label(next),'','rm-row')}`:''}
     ${related.length?`<h3>${t('خرائط مرتبطة','Related roadmaps')}</h3>${related.map(x=>link(code(x),label(x),'','rm-row')).join('')}`:''}
    </section>`:''}
    <div class="rm-note">${notice()} ${t('للتعلّم الذاتي بأمثلة افتراضية فقط. لا تمنح هذه التمارين تصريح عمل أو شهادة مهنية.','Self-study with fictional examples. These exercises confer no professional certification or work authorization.')}</div>
   </aside></div>`}
   ${referencePanel(m)}
   <div class="rm-note rm-map-foot">${notice()} ${t('للتعلّم الذاتي بأمثلة افتراضية فقط؛ لا تمنح الخريطة شهادة أو تصريح عمل.','Self-study with fictional examples only; no certification or work authorization.')}</div>
   ${v.count?btn('map-reset',t('إعادة هذه الخريطة','Reset this roadmap'),'RefreshCw','bare'):''}
  </article>`;
 }
 function jump(m){
  const v=book.state(m);
  const h=$('#rm-heading-'+(mapMode==='graph'?mapSelection:Math.min(v.count,m.steps.length)));
  h?.focus({preventScroll:true});
  h?.scrollIntoView({block:'center'});
 }
 function refresh(m){
  mapSelection=Math.min(book.state(m).count,m.steps.length);
  $('#rm-detail').outerHTML=detail(m.id);
  jump(m);
 }
 function act(action,value){
  if(action==='map-skills-reset'){diagnostic=null;$('#rm-skills').outerHTML=skills();return;}
  if(action==='map-clear'){
   $('#rm-search').value='';$('#rm-state').value='';$('#rm-group').value='';search();$('#rm-search').focus();return;
  }
  const m=data().byId.get($('#rm-detail')?.dataset.id);
  if(!m)return;
  if(action==='map-reference'){const ref=$('#rm-references');ref?.querySelector('h2')?.focus({preventScroll:true});ref?.scrollIntoView({block:'start'});return}
  if(action==='map-top'){$('#rm-map-board')?.scrollIntoView({block:'start'});return}
  if(action==='map-view'&&['graph','list'].includes(value)){mapMode=value;$('#rm-detail').outerHTML=detail(m.id);$('#rm-detail').querySelector('.rm-view-toggle [aria-pressed="true"]')?.focus({preventScroll:true});return}
  if(action==='map-select'){
   const i=Number(value);if(!Number.isInteger(i)||i<0||i>m.steps.length)return;
   mapSelection=i;$('#rm-detail').outerHTML=detail(m.id);jump(m);return;
  }
  if(action==='map-jump'){mapSelection=Math.min(book.state(m).count,m.steps.length);$('#rm-detail').outerHTML=detail(m.id);return jump(m);}
  if(action==='map-step')book.advance(m,+value);
  else if(action==='map-undo')book.rewind(m,+value);
  else if(action==='map-repeat')book.rewind(m,m.steps.length);
  else if(action==='map-reset'&&confirm(t('مسح تقدّم هذه الخريطة فقط؟','Clear progress for this roadmap only?')))book.rewind(m,0);
  else return;
  refresh(m);
 }
 function submit(form){
  if(form.dataset.form==='map-skills'){
   checkOwner();
   const answers=new FormData(form),result=skillReport(data(),answers);
   if(result.answered!==result.total){form.querySelector('.rm-try').textContent=t('أجب عن جميع الأسئلة.','Answer every question.');return}
   diagnostic=answers;$('#rm-skills').outerHTML=skills();$('#rm-skills').scrollIntoView({block:'start'});return;
  }
  const m=data().byId.get(form.dataset.id);
  if(!m||book.state(m).count!==m.steps.length)return;
  const answer=new FormData(form).get('answer');
  if(book.check(m,answer))return refresh(m);
  const empty=!String(answer??'').trim();
  if(!empty)form.dataset.attempted=String(Number(form.dataset.attempted||0)+1);
  form.querySelector('.rm-try').textContent=empty?t('أدخل إجابة.','Enter an answer.'):Number(form.dataset.attempted)>1?t('راجع الطريقة. ','Check the reasoning. ')+m.check.why:
   m.check.options?t('جرّب مرة أخرى. حدّد الدليل الذي يدعم كل خيار.','Try again. Identify what evidence supports each option.'):t('جرّب مرة أخرى. راجع المعطيات والوحدات واكتب الرقم فقط.','Try again. Check the inputs and units, then enter only the number.');
 }
 return {hub,detail,act,submit,banner,search,clear:book.clear,state:book.state};
}
