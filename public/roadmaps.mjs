import {miniLab} from './mini-labs.mjs';
import {notebookButtons} from './studio.mjs';
import {managementGroups,managementTemplate,evmSeniorIds,evmCaseCsv} from './management-academy.mjs';
import {circuitDiagram,circuitContent,circuitText} from './protection-circuits.mjs';
import {generatorGroups} from './generator-protection.mjs';
import {primerFor} from './learning-primers.mjs';
import {learningVisual} from './learning-visuals.mjs';
import {sourceLesson,sourceLessonText} from './reference-lessons.mjs';
import {lessonDepth} from './lesson-depth.mjs';
import {coreExplanation} from './deep-lessons.mjs';
import {contentManager} from './content-manager.mjs';
import {pmsIds} from './pms-curriculum.mjs';
import {menuItems,topicsInSection,learningSection,isPmsTopic,isVisible,effectiveSection} from './content-structure.mjs';
import {expertSupplement} from './expert-supplements.mjs';
import {knowledgeAgent,KNOWLEDGE_ID} from './knowledge-agent.mjs';
import {siteAgent,layoutOf} from './site-agent.mjs';
import {editorAgent} from './editor-agent.mjs';
import {makeCase,findArea} from './practice.mjs';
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
   const x=catalog(en).byId.get(m.id)||m;
   return [x.id,x.series,x.title,x.goal,x.keywords,...x.steps.map(s=>s.title)].join(' ');
  });
  searchable.set(m.id,clean(text.join(' ')));
 }
 return clean(query).split(/\s+/).every(word=>searchable.get(m.id).includes(word));
}

// Nothing entered in a question, report, or project form is stored in this book.
export function progressBook(viewer,storage=()=>localStorage,now=()=>Date.now(),onChange=()=>{}){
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
 function save(silent=false){
  if(!silent)onChange();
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
 return {reload:()=>{owner='';account()},snapshot:()=>{account();return {...rows}},adopt:next=>{account();rows=next;save(true)},state,advance,rewind,check,clear,temporary:()=>{account();return temporary}};
}
// A bounded diagnostic, deliberately separate from completion and certification.
export const skillDomains=[
 ['electrical','الكهرباء','Electrical',['construction-electrical-relay','commissioning-electrical-power','commissioning-electrical-lab']],
 ['instrumentation','الأجهزة والتحكم','Instrumentation & control',['commissioning-instrumentation-instruments','commissioning-instrumentation-loops','operation-instrumentation-controls']],
 ['mechanical','الميكانيك','Mechanical',['operation-mechanical-pumps','operation-mechanical-compressors','operation-mechanical-turbines']],
 ['management','الإدارة والعقود','Management & contracts',['mg-schedule','mg-evaluate','mg-change']]
];
export function skillReport(catalog,answers){
 const rows=skillDomains.map(([id,ar,en,ids])=>{
  const questions=ids.filter(key=>catalog.byId.has(key)).map(key=>{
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
 if(m.edited||m.advanced||m.constructionGuide||m.pmsStudy||m.turbineStudy||m.generatorStudy)return m.steps.map(s=>s.title);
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

export function roadmaps({onStudyChange,shelf,t,esc,btn,link,english,viewer,standalone,missing,api,config=()=>({})}){
 const book=progressBook(viewer,undefined,undefined,onStudyChange);
 let editions=[],cache=null;
 const owner=()=>!standalone&&viewer()?.staff==='owner'&&!viewer()?.trial;
 const langKey=()=>english()?'en':'ar';
 const agent=editorAgent({t,btn,esc,link,api,owner,viewer,config,nodeFields});
 const controlsFor=id=>owner()?link('edit-topic/'+id,t('تعديل الموضوع','Edit topic'),'BookOpen','btn soft'):'';
 const entries=()=>editions.filter(x=>x.lang===langKey());
 const layout=()=>layoutOf(entries().find(x=>x.id==='site-layout-v1'&&x.state==='published')?.doc);
 const manager=siteAgent({t,btn,link,esc,owner,viewer,api,config,langKey,editAPI:a=>editAPI(a),install,topics:()=>data().all,missing,study,audit:m=>{
  const alerts=[];
  if(m.steps.some((s,i)=>(m.edited?s.notes||'':english()?nodeLearning(m,i).notes[1]:readingRows(m,i,nodeLearning(m,i)).map(r=>r[1]).join(' ')).length<140))alerts.push(t('شرح أقل من 140 حرفاً','Explanation under 140 characters'));
  if(m.steps.some(s=>!s.body?.trim()))alerts.push(t('تمرين ناقص','Missing exercise'));
  if(m.steps.some((s,i)=>!customSources(s.links).length&&!customSources(m.edited?.sources).length&&(m.edited?.replace||!referencesFor(m.edited?.base||m.id).length)))alerts.push(t('مصدر ناقص','Missing reference'));
  return alerts;
 }});
 const content=contentManager({t,btn,link,esc,owner,viewer,api,langKey,editAPI:a=>editAPI(a),install,topics:()=>data().all,layout,missing});
 const knowledge=knowledgeAgent({t,btn,link,esc,owner,viewer,api,config,editAPI:a=>editAPI(a),install,items:knowledgeItems,missing,langKey});
 const base=()=>catalog(!!english());
 const safeURL=s=>{try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}};
 function customSources(s){
  return String(s||'').split('\n').map(line=>line.trim()).filter(Boolean).map(line=>{
   const [address,...words]=line.split(/\s+/),url=safeURL(address);if(!url)return null;
   const host=new URL(url).hostname,label=words.join(' ')||host;
   return {url,title:[label,label],provider:host,kind:/youtu|vimeo/.test(host)?'video':'article',focus:['اختيار الإدارة','Editor selection']};
  }).filter(Boolean)
 }
 function data(){
  if(cache?.lang===langKey())return cache;
  const src=base(),byId=new Map(src.byId);
  for(const x of entries()){
   if(x.state!=='published'){byId.delete(x.id);continue}
   const d=x.doc,m=src.byId.get(x.id)||src.byId.get(d?.base);
   if(!m||x.id.startsWith('ready-')||!Array.isArray(d.nodes)||!d.nodes.length||!d.check)continue;
   const fresh=!src.byId.has(x.id);
   byId.set(x.id,{...m,id:x.id,title:d.title,goal:d.goal,edited:d,check:d.check,steps:d.nodes.map(n=>({...n,route:m.steps[n.original]?.route||''})),...(fresh?{next:null,related:[m.id],custom:true}:{})});
  }
  cache={lang:langKey(),byId,all:[...byId.values()].sort((a,b)=>(a.edited?.rank||0)-(b.edited?.rank||0))};return cache
 }
 function install(rows){editions=Array.isArray(rows)?rows:[];cache=null;searchable.clear()}
 const editAPI=a=>api('topic-edit',{...a,lang:langKey(),viewer:viewer()?.uid});
 const originalList=()=>[...base().all,...baseReady()];
 function seed(m){
  const r=m.id.startsWith('ready-');
  const nodes=r?[{title:m.title,body:m.body,notes:[sourceLessonText(m,0,english()),m.body,lessonDepth(m,0,english())].filter(Boolean).join("\n\n"),original:0}]:m.steps.map((s,i)=>{const mat=nodeLearning(m,i);return {...s,original:i,title:graphLabels(m,english())[i],notes:[sourceLessonText(m,i,english()),english()?mat.notes[1]:readingRows(m,i,mat).map(row=>row.join(' — ')).join('\n\n'),...(!m.advanced&&!m.turbineStudy&&!m.pmsStudy&&!m.constructionGuide&&m.group==='engineering'?[coreExplanation(m.id.split('-').at(-1),i)?.[+!!english()]]:[]),lessonDepth(m,i,english()),circuitText(m.id,i,english())].filter(Boolean).join('\n\n')}});
  return {base:m.id,title:m.title,goal:m.goal||'',nodes,check:{...m.check,ask:m.question||m.check.ask,why:m.why||m.check.why},rank:0,sources:'',expert:'',price:''}
 }
 function knowledgeItems(){
  return [...data().all,...readyItems()].flatMap(m=>{
   const d=m.edited||seed(m),ready=m.id.startsWith('ready-'),extra=m.edited?null:expertSupplement(m.id,!!english());
   const added=extra?[extra.note,extra.question,extra.answer].join('\n'):'';
   return d.nodes.map((n,i)=>({id:m.id,index:i,title:m.title,step:n.title||m.title,explanation:[n.notes||n.body||'',i===0?added:''].filter(Boolean).join('\n\n'),section:m.series||t('جاهزية المشروع','Project readiness'),route:(ready?'roadmaps/':'roadmap/')+m.id,
    text:[m.goal,n.notes,n.body,n.record,n.hint,i===0?added:''].filter(Boolean).join('\n\n'),
    sources:[...customSources(n.links),...customSources(d.sources),...(!m.edited?sourceLesson(m,i,english()):[]),...(d.replace?[]:referencesFor(ready?m.related:d.base||m.id))].filter(s=>safeURL(s.url)).slice(0,4).map(s=>({url:safeURL(s.url),label:s.title[+!!english()]||s.provider}))}));
  });
 }
 async function editor(id,version){
  if(!owner()||id==='site-layout-v1'||id===KNOWLEDGE_ID)return missing();
  const all=originalList();
  if(!id){
   const rows=(await editAPI({op:'list'})).filter(x=>x.lang===langKey());
   const index=new Map(all.map(m=>[m.id,{title:m.title,series:m.series||t('الجاهزية','Readiness')}]));
   for(const x of rows)if(x.id!=='site-layout-v1'&&x.id!==KNOWLEDGE_ID)index.set(x.id,{...index.get(x.id),...x});
   return `<section class="rm panel stack">${link('admin/content',t('لوحة الإدارة','Console'),'','bare')}<h1>${t('تحرير الخرائط','Edit roadmaps')}</h1>${link('content-manager',t('إدارة الأقسام','Manage sections'),'ListChecks','btn soft')}${link('edit-topic/new',t('إضافة موضوع','New topic'),'BookOpen')}<input id="te-search" placeholder="${t('ابحث عن موضوع','Find a topic')}">${[...index].map(([key,m])=>`<a class="te-row" href="#edit-topic/${esc(key)}">${esc(m.series)} · ${esc(m.title)} <small>${esc(m.state||'')}</small></a>`).join('')}</section>`
  }
  const fresh=id==='new',key=fresh?'custom-'+crypto.randomUUID():id;
  const m=all.find(x=>x.id===id),ready=id.startsWith('ready-');
  const [record,experts]=await Promise.all([fresh?{history:[]}:editAPI({op:'read',id:key,...(version?{version:Number(version)}:{})}),api('experts').catch(()=>[])]);
  if(!owner()||(!fresh&&!m&&!record.doc))return missing();
  const menu=menuItems(layout(),t),placement=fresh&&menu.some(x=>x.id===version)?version:'';
  const suitable=placement?base().all.find(x=>(x.group==='engineering'?x.id.split('-')[0]:x.group)===placement):null;
  const d=record.doc||(fresh?{title:'',goal:'',base:suitable?.id||all[0].id,placement,nodes:[{}],check:{options:['',''],answer:0}}:seed(m));
  const field=(name,label,value='',multi=false,required=false)=>`<label>${label}${multi?`<textarea name="${name}" rows="4" maxlength="6000" ${required?'required':''}>${esc(value)}</textarea>`:`<input name="${name}" value="${esc(value)}" maxlength="350" ${required?'required':''}>`}</label>`;
  const q=d.check;
  return `<form class="rm stack panel te" data-form="topic-save" data-key="${esc(key)}" data-rev="${record.history[0]?.rev||0}">
  ${link('edit-topic',t('كل المواضيع','All topics'),'','bare')}${link('content-manager',t('إدارة الأقسام والمواضيع','Manage sections & topics'),'ListChecks','bare')}<h1>${t('محرّر الموضوع · العربية','Topic editor · English')}</h1>
  ${agent.panel()}
  <p>${t('كل لغة لها نسخة مستقلة. اختيار نسخة سابقة يحمّلها للمراجعة، ثم اضغط نشر لاستعادتها.','Each language has separate editions. Open a previous revision and publish to restore it.')}</p>
  <details><summary>${t('سجل النسخ','Revision history')} (${record.history.length})</summary>${record.history.map(x=>link('edit-topic/'+key+'/'+x.rev,esc('#'+x.rev+' · '+x.state+' · '+x.edited.slice(0,16)),'','bare')).join('')}</details>
  ${field('title',t('عنوان الموضوع','Topic title'),d.title,false,true)}
  ${!m?`<label>${t('يتبع قسم وتخصص','Inherit section and specialty')}<select name="base">${base().all.map(b=>`<option value="${b.id}" ${d.base===b.id?'selected':''}>${esc(b.series+' · '+b.title)}</option>`).join('')}</select></label>`:`<input type="hidden" name="base" value="${esc(key)}">`}
  ${fresh?`<label>${t('مكان عرض الموضوع','Display section')}<select name="placement"><option value="">${t('حسب التخصص المختار','Use inherited specialty')}</option>${menu.map(x=>`<option value="${esc(x.id)}" ${d.placement===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></label>`:`<input type="hidden" name="placement" value="${esc(d.placement||'')}">`}
  ${ready?'':field('goal',t('الهدف','Goal'),d.goal,true)+'<label>'+t('ترتيب العرض، الأصغر أولاً','Order, lowest first')+'<input name="rank" type="number" value="'+Number(d.rank||0)+'"></label>'}
  <div id="te-nodes" class="stack">${d.nodes.map((n,i)=>nodeFields(n,ready)).join('')}</div>
  ${ready?'':btn('te-add',t('أضف خطوة','Add step'),'','btn soft')}
  ${field('sources',t('مصادر إضافية · رابط HTTPS ثم عنوانه، سطر لكل مقال أو فيديو','Extra sources · HTTPS URL then title, one per line'),d.sources,true)}
  ${ready?'':`<label><input type="checkbox" name="replace" ${d.replace?'checked':''}>${t('إخفاء المراجع الافتراضية واستخدام الروابط المدخلة فقط','Replace default references')}</label>`}
  <fieldset class="stack"><legend>${t('اختبار الإتقان' ,'Assessment')}</legend>${field('ask',t('السؤال','Question'),q.ask,true,true)}
  ${q.options?q.options.map((v,i)=>field('choice',t('خيار ','Option ')+(i+1),v,false,true)).join('')+`<label>${t('الجواب الصحيح','Correct answer')}<select name="answer">${q.options.map((_,i)=>`<option value="${i}" ${i===q.answer?'selected':''}>${i+1}</option>`).join('')}</select></label>`:field('unit',t('الوحدة','Unit'),q.unit)+'<label>'+t('النتيجة الرقمية','Numeric result')+'<input type="number" step="any" name="answer" required value="'+Number(q.answer)+'"></label>'}
  ${field('why',t('تفسير الإجابة','Answer rationale'),q.why,true,true)}</fieldset>
  <label>${t('الخبير المعتمد · اختر خبيراً من نفس التخصص','Approved mentor in this specialty')}<select name="expert"><option value="">${t('دليل التخصص','Specialty directory')}</option>${d.expert&&!experts.some(e=>e.user_id===d.expert)?`<option selected value="${esc(d.expert)}">${t('غير متاح حالياً','Currently unavailable')}</option>`:''}${experts.map(e=>`<option value="${esc(e.user_id)}" ${e.user_id===d.expert?'selected':''}>${esc(e.display_name+' · '+e.category)}</option>`).join('')}</select></label>
  <label>${t('سعر استرشادي بالدينار العراقي · لا تحصيل','Indicative price in IQD · no charge')}<input name="price" type="number" min="0" max="100000000" value="${esc(d.price||'')}"></label>
  <div class="actions">${[['preview','معاينة','Preview'],['draft','حفظ مسودة','Save draft'],['published','نشر','Publish'],['hidden','إخفاء','Hide'],['archived','حذف للأرشيف','Archive'],...(m?[['original','إرجاع الأصل','Reset to original']]:[])].map(([op,a,b])=>btn('te-'+op,t(a,b),'',op==='published'?'btn':'btn soft')).join('')}</div>
  <div id="te-status" role="status"></div></form>`;
 }
 function nodeFields(n={},ready=false){
  const area=(k,l,v,req=false)=>`<label>${l}<textarea rows="3" name="${k}" maxlength="6000" ${req?'required':''}>${esc(v||'')}</textarea></label>`;
  return `<fieldset class="stack te-node" data-original="${Number(n.original??-1)}"><legend>${t('خطوة','Step')}</legend>
  ${ready?'':`<input aria-label="${t('عنوان الخطوة','Step title')}" name="caption" required maxlength="180" value="${esc(n.title||'')}">`}
  ${area('notes',t('الشرح','Explanation'),n.notes,true)}
  ${ready?'':area('links',t('مصادر الخطوة · رابط HTTPS لكل سطر','Step links · one HTTPS URL per line'),n.links)+area('body',t('التمرين','Exercise'),n.body,true)+area('record',t('بيانات المثال','Case record'),n.record)+area('hint',t('تلميح','Hint'),n.hint)+`<div class="actions">${btn('te-up','↑','','btn soft')}${btn('te-down','↓','','btn soft')}${btn('te-remove',t('حذف الخطوة','Remove step'),'','bare')}</div>`}</fieldset>`;
 }
 async function editAction(op,el){
  if(!owner())return;
  const who=viewer()?.uid+'-'+langKey(),f=el.closest('form'),box=f.querySelector('#te-nodes'),node=el.closest('.te-node'),out=f.querySelector('#te-status');
  if(['propose','accept','discard'].includes(op))return agent.run(op,f);
  if(['add','up','down','remove'].includes(op))queueMicrotask(()=>agent.targets(f));
  if(op==='add'){if(box.children.length<24)box.insertAdjacentHTML('beforeend',nodeFields());return}
  if(op==='up'){if(node.previousElementSibling)box.insertBefore(node,node.previousElementSibling);return}
  if(op==='down'){node.nextElementSibling?.after(node);return}
  if(op==='remove'){if(box.children.length>1)node.remove();return}
  if(op==='published'&&!f.reportValidity())return;
  if(!String(f.querySelector('[name=title]')?.value||'').trim()&&['draft','published'].includes(op)){out.textContent=t('أدخل عنوان الموضوع أولاً.','Enter a topic title first.');return}
  const fd=new FormData(f),get=k=>String(fd.get(k)||'').trim(),options=fd.getAll('choice');
  const nodes=[...box.children].map(row=>{const v=k=>row.querySelector('[name="'+k+'"]')?.value.trim()||'';return {title:v('caption')||get('title'),notes:v('notes'),links:v('links'),body:v('body'),record:v('record'),hint:v('hint'),original:Number(row.dataset.original)}});
  const doc={title:get('title'),goal:get('goal'),rank:Number(get('rank')),base:get('base'),placement:get('placement'),replace:fd.has('replace'),sources:get('sources'),expert:get('expert'),price:get('price'),nodes,check:{ask:get('ask'),why:get('why'),answer:Number(get('answer')),...(options.length?{options}:{unit:get('unit')})}};
  const scope=base().byId.get(doc.base)||base().byId.get(baseReady().find(x=>x.id===doc.base)?.related);
  if(doc.expert&&op==='published'&&!(await api('experts')).some(x=>x.user_id===doc.expert&&x.category===findArea(scope.mentor.split('/')[1])?.category)){out.textContent=t('اختر خبيراً متاحاً من تخصص الموضوع أو دليل التخصص','Choose an available specialist in this category or the directory');return}
  if([doc.sources,...nodes.map(n=>n.links)].some(value=>customSources(value).length!==value.split('\n').filter(x=>x.trim()).length)){out.textContent=t('تحقق من روابط HTTPS','Check HTTPS links');return}
  if(op==='preview'){out.innerHTML='<h2>'+esc(doc.title)+'</h2>'+nodes.map(n=>'<h3>'+esc(n.title)+'</h3><p>'+esc(n.notes)+'</p><p>'+esc(n.body)+'</p>').join('')+'<p>'+esc(doc.sources)+'</p><strong>'+esc(doc.check.ask)+'</strong>';return}
  if(op!=='draft'&&!confirm(t('تأكيد تغيير النسخة الظاهرة للطلاب؟','Change the learner-facing version?')))return;
  try{
   const id=f.dataset.key,res=await editAPI({op,id,rev:Number(f.dataset.rev),doc});if(!owner()||viewer()?.uid+'-'+langKey()!==who||!f.isConnected)return;f.dataset.rev=res.rev;
   if(op!=='draft'){const feed=await api('topic-feed');if(!owner()||viewer()?.uid+'-'+langKey()!==who||!f.isConnected)return;install(feed);}
   out.textContent=t('تم الحفظ · النسخة ','Saved revision ')+res.rev;
   out.appendChild(document.createElement('br'));out.insertAdjacentHTML('beforeend',link('edit-topic/'+id,t('تحديث سجل النسخ','Refresh history'),'','bare'));
  }catch(e){out.textContent=e.message==='stale_report'?t('توجد نسخة أحدث. افتح الموضوع من جديد قبل الحفظ.','Newer revision exists. Reopen before saving.'):t('تعذّر تأكيد الحفظ. راجع الاتصال وحجم النص والصلاحيات.','Save not confirmed. Check connection, size and permissions.')}
 }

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
 const notice=()=>book.temporary()?t('تعذّر الحفظ الدائم. التقدّم مؤقت في هذا التبويب.','Storage unavailable. Progress lasts for this tab only.'):standalone?t('تقدّم هذه النسخة محلي.','This edition stores progress locally.'):t('تُحفظ الخطوات محلياً. المزامنة اختيارية من مكتبتي.','Steps are stored locally. Sync is optional in My library.');
 const status=m=>{
  const v=book.state(m);
  return v.due?t('حان وقت المراجعة','Review due'):v.passed?t('مكتمل','Completed'):v.count?t('قيد التعلّم','In progress'):t('ابدأ','Start');
 };
 let term='',filter='',group='',lastId='',priorUser,diagnostic=null,mapMode='graph',mapTopic='',mapSelection=null,mapPane='reading',mapToc=false;
 function checkOwner(){
  if(priorUser!==viewer()?.uid){term='';filter='';group='';lastId='';diagnostic=null;mapMode='graph';mapTopic='';mapSelection=null;mapPane='reading';mapToc=false;priorUser=viewer()?.uid}
 }
 function reviewInfo(m){
  const d=m.edited||seed(m),ready=m.id.startsWith('ready-'),extra=expertSupplement(m.id,!!english());
  const refs=[...customSources(d.sources),...d.nodes.flatMap(n=>customSources(n.links)),...(!m.edited?d.nodes.flatMap((_,i)=>sourceLesson(m,i,english())):[]),...(d.replace?[]:referencesFor(ready?m.related:d.base||m.id))];
  const criteria=[
   {label:t('شرح مفصل (140 حرفاً على الأقل لكل عقدة)','Detailed explanation (140+ characters per node)'),ok:d.nodes.every(n=>String(n.notes||n.body||'').trim().length>=140)},
   {label:t('تمرين أو اختبار أساسي','Original exercise or assessment'),ok:!!d.check?.ask&&!!d.check?.why},
   {label:t('مرجع للقراءة','Reading reference'),ok:refs.length>0},
   {label:t('إضافة وسؤال تطبيقي مخصصان','Topic-specific supplement and challenge'),ok:!!extra&&!m.edited}
  ];
  return {criteria,extra,edited:!!m.edited};
 }
 function reviewPanel(m){
  const {extra,edited}=reviewInfo(m);if(!extra||edited)return '';
  return `<section class="rm-expert-review" aria-label="${t('مراجعة تخصصية','Specialist review')}"><h2>${I('BookOpen',21)} ${t('مراجعة تخصصية · تعمّق في الفهم','Specialist review · deepen your understanding')}</h2><p>${esc(extra.note)}</p><h3>${t('اختبر تفكيرك الهندسي','Challenge your reasoning')}</h3><p>${esc(extra.question)}</p><details><summary>${t('أظهر الإجابة والتفسير','Reveal answer and reasoning')}</summary><p>${esc(extra.answer)}</p></details><small>${t('سؤال إضافي للتدريب الذاتي، لا يغيّر تقدّمك أو نتيجة الاختبار. المحتوى تعليمي وليس اعتماداً هندسياً أو إجراء تشغيل.','Optional self-study question; does not alter progress or assessment. Educational content, not engineering approval or an operating procedure.')}</small></section>`;
 }
 function reviewPage(){
  if(!owner())return missing();
  const all=[...data().all,...readyItems()],groups=new Map();
  for(const m of all){const key=m.series||t('جاهزية المشروع','Project readiness');if(!groups.has(key))groups.set(key,[]);groups.get(key).push(m);}
  const count=all.filter(m=>expertSupplement(m.id)&&!m.edited).length;
  return `<section class="rm panel stack rm-review-index">${link('admin/content',t('لوحة المالك','Owner console'),'','bare')}<h1>${t('مراجعة المحتوى الهندسي','Curriculum review')}</h1><p>${count} / ${all.length} ${t('موضوعاً له إضافة تخصصية وسؤال إضافي','topics with a specialist supplement and additional question')}</p><p class="rm-note">${t('هذا تقييم بنيوي لكل موضوع حسب توفر الشرح والاختبار والمراجع والإضافة. ليس تدقيقاً مستقلاً من جهة اعتماد. الموضوعات المعدّلة تحتاج مراجعة جديدة؛ عدد المعايير المتحققة لا يقيس صحة كل معلومة هندسية.','Structural review per topic of explanation, assessment, references and supplement. Not independent accreditation. Edited topics need re-review; the criterion count does not establish engineering accuracy.')}</p><input id="review-find" aria-label="${t('بحث عن موضوع','Find topic')}" placeholder="${t('ابحث باسم الموضوع أو الاختصاص','Find by topic or section')}">${[...groups].map(([key,items])=>`<section class="rm-review-group"><h2>${esc(key)} <small>${items.length}</small></h2>${items.map(m=>{
   const r=reviewInfo(m),score=r.criteria.filter(c=>c.ok).length,ready=m.id.startsWith('ready-');
   return `<details class="rm-review-row"><summary><span>${esc(m.title)}</span><bdi>${score}/4</bdi></summary><ul>${r.criteria.map(c=>`<li>${c.ok?'✓':'○'} ${esc(c.label)}</li>`).join('')}</ul>${r.edited?`<p>${t('معدّل من المالك — يلزم مراجعة جديدة.','Owner-edited — fresh review needed.')}</p>`:r.extra?`<p>${esc(r.extra.note)}</p><p><b>${esc(r.extra.question)}</b></p><p>${esc(r.extra.answer)}</p>`:`<p>${t('لا توجد إضافة مخصصة بعد.','No topic-specific supplement yet.')}</p>`}<div class="rd-bar">${link((ready?'roadmaps/':'roadmap/')+m.id,t('فتح الموضوع','Open topic'),'BookOpen','bare')}${controlsFor(m.id)}</div></details>`;
  }).join('')}</section>`).join('')}</section>`;
 }
 function referencePanel(m,compact=false){
  const rows=m.edited?[...customSources(m.edited.sources),...(m.edited.replace?[]:referencesFor(m.edited.base))]:referencesFor(m.id);
  if(!rows.length)return '';
  const labels={article:t('مقال متاح للقراءة','Public article'),guide:t('دليل أو وثائق','Public guide / documentation'),video:t('فيديو تعليمي','Learning video'),course:t('دورة · قد تتطلب تسجيل أو اشتراك','Course · registration or membership may be required'),catalog:t('كتالوج · قد يتطلب اشتراكاً','Catalog · membership may be required')};
  const contents=`<div class="rm-reference-list">${rows.map(r=>`<article class="rm-reference-card">
    <div class="rm-reference-meta"><bdi>${esc(r.provider)}</bdi><small>${labels[r.kind]}</small></div>
    <h3>${esc(r.title[+!!english()])}</h3><p>${esc(r.focus[+!!english()])}</p>
    <a class="btn soft" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${I('ArrowUpRight',17)} ${t('افتح المصدر الأصلي','Open original source')}</a>
   </article>`).join('')}</div>
   <p class="rm-note">${t('روابط خارجية ظهرت في نتائج البحث بتاريخ 27–28 ديسمبر 2026. الوصف إرشادي من ExpertBridge؛ لا ننقل المقال أو الدورة. قد تتغير إتاحة المصدر. للفحوصات الفعلية اتبع المرجع المعتمد وإجراءات السلامة.','External links located in search on 27–28 Dec 2026. ExpertBridge provides reading guidance; articles and courses remain on the source sites. Availability may change. For actual tests follow approved references and safety procedures.')}</p>`;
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
  if(g==='pms-track')return isPmsTopic(m);
  if(g&&isPmsTopic(m))return false;
  return !g||m.group===g||(m.group==='engineering'&&(m.edited?.base||m.id).startsWith(g+'-'));
 }
 function option(k,text,value){
  return `<option value="${esc(k)}"${k===value?' selected':''}>${esc(text)}</option>`;
 }
 function list(){
  const labels={...sections(t),'pms-track':t('مسار PMS الاختياري','Optional PMS path')},all=data().all;
  const items=all.filter(m=>{
   if(!byGroup(m,group)||(!matches(m,term)&&!clean(m.title).includes(clean(term))))return false;
   const v=book.state(m);
   return !filter||filter==='new'&&!v.count||filter==='active'&&v.count&&!v.passed||filter==='done'&&v.passed||filter==='due'&&v.due;
  });
  if(!items.length)return `<div class="panel rm-empty"><p>${t('لم نجد خريطة بهذه الخيارات.','No roadmaps match these filters.')}</p>${btn('map-clear',t('إظهار الكل','Show all'),'RefreshCw','bare')}</div>`;
  return `<div class="rm-count" role="status">${t('النتائج','Results')} · ${items.length}</div>`+Object.entries(labels).map(([g,label])=>{
   const rows=items.filter(x=>(isPmsTopic(x)?'pms-track':x.group)===g);
   if(!rows.length)return '';
   return `<section class="rm-group"><h2>${I(g==='pms-track'?'Bolt':symbols[g],21)} ${label} <small>${rows.length}</small></h2><div class="rm-grid">${rows.map(m=>{
    const v=book.state(m);
    return `<a class="rm-card${v.passed?' rm-done':''}" href="#${code(m)}"><small>${esc(m.series)}</small><strong>${esc(m.title)} ${arrow()}</strong><span>${v.passed?I('CircleCheck',16):''}${status(m)} ${progress(m)}</span>${stats(m)}</a>`;
   }).join('')}</div></section>`;
  }).join('');
 }
 const baseReady=()=>entryCourse.map(([key,related,...fields],i)=>{
  const [title,body,question,right,wrong,why]=fields.map(f=>f.split('|')[+!!english()]||f);
  const answer=[1,0,0,1,0,1,1,0,1,0,0,1][i];
  return {id:'ready-'+key,slot:i,related,title,body,question,why,steps:[],check:{options:answer?[wrong,right]:[right,wrong],answer}};
 });
 const readyItems=()=>baseReady().flatMap(m=>{const x=entries().find(r=>r.id===m.id);if(!x)return [m];if(x.state!=='published')return [];const d=x.doc;return [{...m,title:d.title,edited:d,body:d.nodes[0].notes,question:d.check.ask,why:d.check.why,check:d.check}]});
 function readyPage(section){
  const items=readyItems(),done=items.filter(x=>book.state(x).passed).length;
  const index=items.findIndex(x=>x.id===section),current=items[index];
  if(section!=='ready'&&!current)return missing();
  const dest=x=>'roadmaps/'+x.id;
  const groups=[t('أول يوم بالموقع','First day on site'),t('المخططات والبيانات','Drawings and data'),t('متابعة التنفيذ','Tracking construction'),t('التنسيق والتسليم','Coordination and handover')];
  const back=link('roadmaps/ready',t('كل مواضيع الجاهزية','Readiness topics'),'ListChecks','bare');
  const top=`<div class="rm rd-wrap" id="rd-page">${current?back:link('academy',t('الأقسام','Sections'),'GraduationCap','bare')}<header class="rd-head"><div><small>${current?groups[Math.floor(current.slot/3)]:t('أساسيات مشتركة لكل التخصصات','Core skills for all disciplines')}</small><h1>${current?esc(current.title):t('قبل دخول المشروع','Project readiness')}</h1></div><div><bdi>${done} / ${items.length}</bdi><progress aria-label="${t('التقدم','Progress')}" max="${items.length}" value="${done}"></progress></div></header>`;
  const foot=`<p class="rm-note">${notice()} ${t('تدريب افتراضي. اتبع إجراءات مشروعك وتعريف الموقع والتفويض المطلوب لكل مهمة.','Fictional training. Follow local procedures, induction and required authorizations.')}</p></div>`;
  if(!current){
   const next=items.find(x=>!book.state(x).passed);
   return top+`<div class="rd-bar">${next?link(dest(next),t(done?'تابع من آخر تقدّم':'ابدأ المسار',done?'Continue':'Start'),'CirclePlay','btn'):link('stage/construction',t('انتقل إلى الإنشاء','Continue to construction'),'ArrowUpRight','btn')}</div><div class="rd-grid study-tree">${groups.map((g,k)=>`<section><h2>${g}</h2>${items.filter(x=>Math.floor(x.slot/3)===k).map((x,j)=>`<a href="#${dest(x)}"><b>${book.state(x).passed?I('CircleCheck',20):3*k+j+1}</b><span>${esc(x.title)}</span>${arrow()}</a>`).join('')}</section>`).join('')}</div>`+foot;
  }
  const passed=book.state(current).passed,next=items[index+1];
  const depth=current.edited?'':lessonDepth(current,0,english());
  const guide=current.id==="ready-induction"?'https://www.hse.gov.uk/construction/safetytopics/site-rules-induction.htm':current.id==='ready-permit'?'https://www.hse.gov.uk/comah/sragtech/techmeaspermit.htm':'';
  return top+controlsFor(current.id)+`<article class="rd-lesson">${customSources(current.edited?.sources).map(r=>`<a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title[0])}</a>`).join(" ")}<p>${esc(current.body)}</p>${depth?`<section class="rm-node-explanation"><strong>${t('التفسير والتطبيق العملي','Detailed practical explanation')}</strong><p dir="auto">${esc(depth)}</p></section>`:''}<details class="reader-disclosure"><summary>${t('المراجع','References')}</summary>${citedLesson(current,0)}${(guide?[{url:guide,title:['دليل HSE','HSE guide']}]:referencesFor(current.related).slice(0,2)).map(r=>`<a class="rm-node-source" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title[+!!english()])} ↗</a>`).join('')}</details><details class="reader-disclosure"><summary>${t('تمرين إضافي واستشارة خبير','Additional practice and expert support')}</summary>${offer({...base().byId.get(current.related),edited:current.edited},0,current.id)}${reviewPanel(current)}</details><h2>${esc(current.question)}</h2><div class="rd-options">${current.check.options.map((x,j)=>btn('map-ready',esc(x),'','btn soft',index+'-'+j)).join('')}</div><div id="rd-answer" role="status">${passed?esc(current.why):''}</div><div class="rd-bar">${index?link(dest(items[index-1]),t('السابق','Previous'),'','bare'):''}${next?link(dest(next),t('الموضوع التالي','Next topic'),'','btn'):back}</div>${link('roadmap/'+current.related,t('تعمّق في الموضوع','Related roadmap')+' · '+esc(base().byId.get(current.related).title),'BookOpen','bare')}${guide?`<a class="bare" href="${guide}" target="_blank" rel="noopener noreferrer">HSE ↗</a>`:''}</article>`+foot;
 }
 function study(section='',design=layout()){
  if(section==='management'&&!design.orders[section]?.length&&!menuItems(design,t).some(x=>x.parent==='management')&&isVisible(section,design))return managementIndex();
  const topics=data().all;
  const items=menuItems(design,t),groups=items.map(x=>[x.id,x.name]);
  const rows=g=>learningSection(g,topics,design);
  const route=g=>'roadmaps/path-'+g;
  const tile=([g,title])=>{const ms=rows(g);return `<a href="#${route(g)}"><strong>${esc(title)}</strong><small>${ms.length} ${t('موضوع','topics')}</small></a>`};
  const roots=items.filter(x=>!x.parent&&isVisible(x.id,design)),phases=new Set(['construction','commissioning','operation','management']);
  if(!section){
   const renderTiles=arr=>arr.map(x=>tile([x.id,x.name])).join('');
   return `<div class="studio st-academy" id="path-content"><header class="st-head"><div><h1>${esc(design.heading||t('الأكاديمية','Academy'))}</h1><p>${t('اختر قسماً لرؤية المسار، أو ابحث عن درس مباشرة.','Choose a subject to see its path, or search for a lesson.')}</p></div>${owner()?link('content-manager',t('إدارة الأقسام والمواضيع','Manage sections & topics'),'ListChecks','btn soft'):''}</header>
   <div class="st-shortcuts">${link('roadmaps/ready',t('أساسيات الموقع','Site essentials'),'GraduationCap','btn')}${link('saved',t('مكتبتي','My library'),'Bookmark','btn plain')}${link('roadmaps',t('فهرس المواضيع','Topic index'),'ListChecks','btn plain')}${link('roadmaps/skills',t('تقييم المهارات','Skills assessment'),'Target','btn plain')}</div>
   <h2>${t('مسارات المشروع','Project paths')}</h2><div class="st-grid">${renderTiles(roots.filter(x=>phases.has(x.id)))}</div>
   ${optionalPaths(design)}
   <h2>${t('التخصصات والمهارات','Subjects and skills')}</h2><div class="st-grid">${renderTiles(roots.filter(x=>!phases.has(x.id)))}</div>
   <div class="st-shortcuts">${link('career',t('الاستعداد المهني','Career readiness'),'BriefcaseBusiness','bare')}${!standalone?link('resources',t('الموارد الإضافية','Additional resources'),'BookOpen','bare'):''}</div></div><div id="path-results" hidden></div>`;
  }
  const groupInfo=groups.find(([g])=>g===section);if(!groupInfo||!isVisible(section,design))return missing();
  const item=items.find(x=>x.id===section),children=items.filter(x=>x.parent===section&&isVisible(x.id,design));
  const subSections=children.length?`<section class="stack"><h2>${t('الأقسام الفرعية','Subsections')}</h2><div class="study-tiles">${children.map(x=>tile([x.id,x.name])).join('')}</div></section>`:'';
  const lanes=new Map(),customOrder=!!design.orders[section]?.length,construction=section==='construction'&&!customOrder;
  const available=rows(section),guides=construction?available.filter(m=>m.constructionGuide):[];
  for(const m of available.filter(m=>!construction||!m.constructionGuide)){
   const lane=customOrder?t('الترتيب المخصص','Custom topic order'):section.startsWith('collection-')?groupInfo[1]:m.group==='engineering'?m.series.split(' · ').at(-1):['practice','field','library','tools'].includes(section)?groupInfo[1]:m.group==='equipment'?base().byId.get((m.edited?.base||m.id).split('-').slice(0,2).join('-'))?.title||m.series:m.series;
   if(!lanes.has(lane))lanes.set(lane,[]);lanes.get(lane).push(m);
  }
  const guideLanes=new Map();
  for(const m of guides){const label=m.series.split(' · ').at(-1);if(!guideLanes.has(label))guideLanes.set(label,[]);guideLanes.get(label).push(m);}
  const branch=([label,list],i)=>`<details class="st-lane" ${i===0&&list.length<=12?'open':''}>
    <summary><strong>${esc(label)}</strong><small>${list.length}</small></summary>
    ${list.map((m,j)=>{const state=book.state(m);return `<a href="#${code(m)}" ${m.edited?'data-edited':''}><b>${state.passed?I('CircleCheck',18):String(j+1).padStart(2,'0')}</b><strong>${esc(m.title)}</strong>${state.count?`<small><bdi>${state.count}/${state.total}</bdi></small>`:arrow()}</a>`}).join('')}
   </details>`;
  const guideBlock=construction&&guides.length?`<section class="construction-index st-guide"><h2>${t('دليل مهندس الموقع','Site engineer guide')}</h2><p>${t('من اختيار المعدّة إلى الاستلام والتنصيب والفحص.','From selection to receipt, installation and inspection.')}</p>${[...guideLanes].map(branch).join('')}</section>`:'';
  return `<article class="rm study-path reader-catalog st-path">${link(item.parent?route(item.parent):'academy',t('الأقسام','Subjects'),'GraduationCap','bare')}<h1>${esc(groupInfo[1])}</h1>${owner()?link('content-manager',t('تعديل الأقسام والمواضيع','Manage sections & topics'),'ListChecks','btn soft'):''}${subSections}
   ${available.length?`<div class="st-filter"><input type="search" id="studio-filter" maxlength="100" placeholder="${t('ابحث داخل القسم','Find a topic in this subject')}" aria-label="${t('ابحث داخل القسم','Filter subjects')}"><small id="studio-count" role="status">${available.length} ${t('موضوع','topics')}</small></div>`:''}
   ${guideBlock}${lanes.size?`<section class="st-lanes">${guideBlock?`<h2>${t('المسارات الهندسية','Engineering paths')}</h2>`:''}${[...lanes].map((r,i)=>branch(r,guideBlock?i+1:i)).join('')}</section>`:''}
   <div class="st-shortcuts">${['operation','construction','commissioning'].includes(section)?link('roadmaps/generator-protection',t('مسار حماية المولدات المتكامل','Generator Protection Engineering'),'BookOpen','btn soft'):''}${available.some(m=>m.turbineStudy)?link('roadmaps/turbine-study',t('مسار التوربين الغازي الكامل وبنك الأسئلة','Complete gas turbine study path & question bank'),'BookOpen','btn soft'):''}${['management','library','practice','lessons'].includes(section)?link('activities/'+section,t('كل الأنشطة والأدوات','All activities and tools'),'BookOpen','bare'):''}</div></article>`;
 }
 function quote(id,idx){
  const ready=readyItems().find(x=>x.id===id),m=ready?base().byId.get(ready.related):data().byId.get(id);
  if(!m||!/^\d+$/.test(idx)||Number(idx)>m.steps.length)return null;
  return {expert:(ready||m).edited?.expert,mentor:m.mentor,back:ready?'roadmaps/'+id:code(m),title:ready?.title||m.title+' · '+(graphLabels(m,!!english())[Number(idx)]||t('اختبار الإتقان','Mastery check'))};
 }
 function offer(m,i,topic=m.id){
  return standalone?'':`<div class="study-offer">${m.edited?.price?`<strong>${t("سعر استرشادي","Indicative rate")} · ${esc(m.edited.price)} IQD</strong>`:""}${link(m.mentor+'/quote/'+topic+'/'+i,t('اطلب سعر مكالمة مدفوعة مع خبير','Request a paid call quote'),'Video','btn soft')}<small>${t('استفسار عن السعر والمدة فقط. لا حجز أو دفع تلقائي.','Ask for price and duration. No automatic booking or charge.')}</small></div>`;
 }
 function managementIndex(){
  const {byId}=data(),design=layout(),groups=managementGroups.map(g=>({...g,maps:g.ids.map(id=>byId.get(id)).filter(m=>m&&isVisible(effectiveSection(m,design),design))})).filter(g=>g.maps.length);
  const standard=groups.flatMap(g=>g.maps),known=new Set(standard.map(m=>m.id)),extras=topicsInSection('management',data().all,design).filter(m=>!known.has(m.id)),all=[...standard,...extras],done=all.filter(m=>book.state(m).passed).length;
  return `<article class="rm study-path reader-catalog mg-academy">${link('academy',t('الأقسام','Sections'),'GraduationCap','bare')}<h1>${t('أكاديمية إدارة المشاريع والعقود','Project, Contract & Commercial Management Academy')}</h1><p>${t('من إعداد مشروع EPC صناعي افتراضي إلى التسليم والحساب النهائي. اختر المسار، ثم اتبع الدروس والتطبيقات بالترتيب.','From initiating a fictional industrial EPC project to turnover and final account. Choose your track and work through its lessons and exercises.')}</p><div class="mg-academy-summary"><strong>${done}/${all.length} ${t('موضوع مكتمل','topics completed')}</strong><progress value="${done}" max="${Math.max(1,all.length)}"></progress>${link('activities/management',t('الحاسبات والنماذج وسجل المتابعة','Calculators, templates & action register'),'ClipboardList','btn soft')}</div>${owner()?link('content-manager',t('تعديل الأقسام والمواضيع','Manage sections & topics'),'ListChecks','btn soft'):''}${link('roadmaps/management-evm',t('مسار Earned Value Management المتقدم','Advanced Earned Value Management pathway'),'ChartNoAxesCombined','btn soft')}<nav class="mg-academy-nav" aria-label="${t('مسارات الأكاديمية','Academy tracks')}">${groups.map(g=>`<a href="#roadmaps/management-academy-${g.id}">${esc(g.label[+!!english()])} <small>${g.maps.length}</small></a>`).join('')}</nav>${extras.length?`<section class="study-tree"><section><h2>${t('مواضيع إضافية','Additional topics')}</h2>${extras.map(m=>`<a href="#${code(m)}"><b>${I('BookOpen',18)}</b><strong>${esc(m.title)}</strong></a>`).join('')}</section></section>`:''}</article>`;
 }
 function evmMasterIndex(){
  const design=layout(),ids=['mg-earned','mg-earned-evm-analysis',...evmSeniorIds],maps=ids.map(id=>data().byId.get(id)).filter(m=>m&&isVisible(effectiveSection(m,design),design));
  if(!maps.length)return missing();
  const done=maps.filter(m=>book.state(m).passed).length;
  return `<article class="rm study-path reader-catalog mg-academy"><nav>${link('roadmaps/management-academy-cost',t('ضبط الكلفة والقيمة المكتسبة','Cost control & earned value'),'BookOpen','bare')}</nav><h1>Earned Value Management</h1><p>${t('مسار تطبيقي لمدير المشروع والعقود: من بناء الميزانية المرجعية إلى تقرير الأداء الشهري لمشروع EPC صناعي افتراضي. كل القيم تدريبية بوحدات نقدية افتراضية.','A manager-level pathway from performance baseline to monthly review of a fictional industrial EPC project. All values are fictional budget units.')}</p><div class="mg-academy-summary"><strong>${done}/${maps.length} ${t('موضوع مكتمل','topics completed')}</strong><progress value="${done}" max="${maps.length}"></progress><div class="actions">${link('management/tools/evm-scenarios',t('حاسبة EAC وTCPI متعددة الفرضيات','EAC and TCPI scenarios'),'Gauge','btn soft')}${link('management/tools/earned-schedule',t('حاسبة Earned Schedule','Earned Schedule calculator'),'CalendarClock','btn soft')}<a class="btn soft" download="epc-evm-case.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent(evmCaseCsv())}">${t('بيانات مشروع التدريب CSV','Training project CSV')}</a></div></div><div class="study-tree"><section><h2>${t('مسار الدراسة','Study sequence')}</h2>${maps.map(m=>`<a href="#${code(m)}"><b>${book.state(m).passed?I('CircleCheck',18):I('BookOpen',18)}</b><span><strong>${esc(m.title)}</strong><small>${book.state(m).count}/${book.state(m).total}</small></span></a>`).join('')}</section></div></article>`;
 }
 function managementTrack(id){
  const g=managementGroups.find(g=>g.id===id);if(!g)return missing();
  const design=layout(),maps=g.ids.map(id=>data().byId.get(id)).filter(m=>m&&isVisible(effectiveSection(m,design),design));
  return `<article class="rm study-path reader-catalog">${link('roadmaps/management-academy',t('أكاديمية الإدارة والعقود','Management Academy'),'BookOpen','bare')}<h1>${esc(g.label[+!!english()])}</h1>${id==='cost'?link('roadmaps/management-evm',t('مسار Earned Value Management المتقدم','Advanced Earned Value Management pathway'),'ChartNoAxesCombined','btn soft'):''}<p>${t('ابدأ بالأساسيات ثم ادرس التطبيقات المتخصصة؛ اضغط على الموضوع لفتح خريطته.','Start with foundations, then work through specialist applications. Select a topic to open its roadmap.')}</p><div class="study-tree"><section><h2>${t('مسار التعلّم','Learning pathway')}</h2>${maps.map(m=>`<a href="#${code(m)}"><b>${book.state(m).passed?I('CircleCheck',18):I('BookOpen',18)}</b><span><strong>${esc(m.title)}</strong><small>${esc(m.series.split(' · ').at(-1))} · ${book.state(m).count}/${book.state(m).total} ${t('مكتمل','complete')}</small></span></a>`).join('')}</section></div></article>`;
 }
 function generatorIndex(){
  const {byId}=data(),groups=generatorGroups.map(g=>({...g,maps:g.ids.map(id=>byId.get(id)).filter(m=>m&&isVisible(effectiveSection(m,layout()),layout()))})).filter(g=>g.maps.length);
  return `<article class="rm study-path reader-catalog">${link('roadmaps/path-operation',t('التشغيل','Operation'),'','bare')}<h1>${t('حماية المولدات','Generator Protection Engineering')}</h1><p>${t('مسار من القياس والريليات إلى حماية الاستاتور والروتور والتنسيق والاختبارات. اختر الدرس أو تابع بالترتيب.','From measurement fundamentals through stator and rotor protection, coordination and functional testing. Choose a lesson or follow the sequence.')}</p><div class="study-tree">${groups.map(g=>`<section><h2>${esc(g.label[+!!english()])}</h2>${g.maps.map(m=>`<a href="#${code(m)}"><b>${book.state(m).passed?I('CircleCheck',18):I('BookOpen',18)}</b><span><strong>${esc(m.title)}</strong><small>${book.state(m).count}/${book.state(m).total} ${t('مكتمل','complete')}</small></span></a>`).join('')}</section>`).join('')}</div></article>`;
 }
 function turbineIndex(){
  const list=data().all.filter(m=>m.turbineStudy&&isVisible(effectiveSection(m,layout()),layout()));
  return `<article class="rm study-path reader-catalog">${link('academy',t('الأقسام','Sections'),'GraduationCap','bare')}<h1>${t('التوربين الغازي · من الأساسيات إلى الخبرة','Gas turbine · fundamentals to advanced')}</h1><p>${t('بنك أسئلة هندسية مع تفسير وأمثلة ومراجع عامة وتمارين. اتبع المسار بالترتيب أو اختر أي موضوع.','Engineering question bank with explanations, examples, public references and exercises. Follow the sequence or choose any topic.')}</p><div class="study-tree"><section><h2>${t('مسار التوربين الغازي','Gas turbine study path')}</h2>${list.map((m,i)=>`<a href="#${code(m)}"><b>${book.state(m).passed?I('CircleCheck',18):i+1}</b><span><strong>${esc(m.title)}</strong><small>${book.state(m).count}/${book.state(m).total} ${t('مكتمل','complete')}</small></span></a>`).join('')}</section></div></article>`;
 }
 // Keep source ids (including the original phase prefixes) so bookmarks, sync
 // and owner edits continue to resolve. Availability follows the owner layout.
 function pmsPath(design=layout()){
  const {all,byId}=data();
  const visible=m=>m&&isVisible(effectiveSection(m,design),design);
  const core=pmsIds.map(id=>byId.get(id)).filter(visible);
  const extra=all.filter(m=>isPmsTopic(m)&&!pmsIds.includes(m.id)&&visible(m));
  return {core,extra,done:core.filter(m=>book.state(m).passed).length};
 }
 function optionalPaths(design){
  const {core,extra,done}=pmsPath(design);
  const turbines=data().all.filter(m=>m.turbineStudy&&isVisible(effectiveSection(m,design),design));
  const tile=(id,title,icon,count,total)=>`<a href="#roadmaps/${id}" class="st-card"><span>${I(icon,22)}</span><strong>${title}</strong><small>${id==='pms-study'?t('اختياري · ','Optional · '):''}<bdi>${count} / ${total}</bdi> ${t('مكتمل','completed')}</small></a>`;
  const cards=[
   core.length||extra.length?tile('pms-study',t('نظام إدارة القدرة PMS','Power management system (PMS)'),'Bolt',done,core.length):'',
   turbines.length?tile('turbine-study',t('التوربين الغازي','Gas turbine'),'Gauge',turbines.filter(m=>book.state(m).passed).length,turbines.length):''
  ].join('');
  return cards?`<h2>${t('مسارات تخصصية','Specialist paths')}</h2><div class="st-specialties">${cards}</div>`:'';
 }
 function pmsIndex(){
  const {core,extra,done}=pmsPath();
  if(!core.length&&!extra.length)return missing();
  const active=core.filter(m=>{const v=book.state(m);return v.count&&!v.passed}).sort((a,b)=>book.state(b).updated-book.state(a).updated)[0];
  const next=active||core.find(m=>!book.state(m).passed);
  const row=(m,i=-1)=>{
   const state=book.state(m);
   const label=i>=0?String(i+1).padStart(2,'0'):I('BookOpen',17);
   const title=m.id.endsWith('-electrical-pms')&&!m.edited?m.goal:m.title;
   return `<a class="st-row" href="#${code(m)}" ${m.id===next?.id?'aria-current="step"':''}><b>${state.passed?I('CircleCheck',18):label}</b><span><strong dir="auto">${esc(title)}</strong>${state.count&&!state.passed?`<small>${t('قيد الدراسة','In progress')} · <bdi>${state.count} / ${state.total}</bdi></small>`:''}</span>${arrow()}</a>`;
  };
  const stages=[
   [0,2,t('الأساسيات وقراءة المخططات','Foundations and drawings')],
   [2,5,t('القدرة وأنماط التشغيل والتزامن','Power, operating modes and synchronisation')],
   [5,7,t('فصل الأحمال ومنطق التحكم','Load shedding and control logic')],
   [7,11,t('دعم الجهد والإثارة وحدود المولد','Voltage support, excitation and generator limits')],
   [11,13,t('الاختبارات والتأهيل المهني','Testing and career development')]
  ].map(([start,end,name])=>{
   const ids=pmsIds.slice(start,end),items=core.filter(m=>ids.includes(m.id));
   return items.length?`<section class="st-group"><h2>${name}</h2><div>${items.map(m=>row(m,core.indexOf(m))).join('')}</div></section>`:'';
  }).join('');
  const labs=['construction','commissioning','operation','other'].map((phase,i)=>{
   const list=extra.filter(m=>(m.id.match(/^(construction|commissioning|operation)-/)?.[1]||'other')===phase);
   const title=[t('الإنشاء','Construction'),t('التشغيل التجريبي','Commissioning'),t('التشغيل','Operation'),t('تدريب إضافي','Additional practice')][i];
   return list.length?`<section class="st-group"><h3>${title}</h3><div>${list.map(m=>row(m)).join('')}</div></section>`:'';
  }).join('');
  return `<article class="studio st-path st-pms">${link('academy',t('الأكاديمية','Academy'),'GraduationCap','bare')}
   <section class="pms-overview">
    <small>${t('مسار تخصصي اختياري','Optional specialist path')}</small>
    <h1>${t('نظام إدارة القدرة PMS','Power management system (PMS)')}</h1>
    <p>${t('اختر هذا المسار إذا كانت محطتك تستخدم النظام أو تريد التخصص به. يمكنك إكمال مسارات الكهرباء والتشغيل بدونه.','Choose this path if your plant uses PMS or you want to specialise. Electrical and operations tracks can be completed independently.')}</p>
    ${core.length?`<div class="st-meter"><progress aria-label="PMS" max="${core.length}" value="${done}"></progress><bdi>${done} / ${core.length}</bdi> ${t('درساً','lessons')}</div>`:''}
    ${next?link(code(next),active||done?t('تابع المسار','Continue path'):t('ابدأ المسار','Start path'),'CirclePlay','btn'):core.length?`<b>${t('أكملت دروس المسار','Path completed')}</b>`:''}
   </section>
   ${stages}
   <section class="pms-applied"><h2>${t('التطبيقات الميدانية','Field practice')}</h2><p>${t('تدريبات إضافية لا تدخل في نسبة إكمال المسار.','These optional activities do not affect your completion score.')}</p>
    <div class="st-shortcuts">${link('sim/pms',t('محاكاة فقد مولّد','Generator trip simulation'),'Gauge','btn soft')}${link('engineering-lab/reserve',t('مختبر الاحتياطي','Reserve lab'),'Bolt','btn soft')}</div>
    ${labs?`<div class="st-pairs">${labs}</div>`:''}
   </section></article>`;
 }
 function hub(section=''){
  checkOwner();
  if(section==='management-evm')return evmMasterIndex();
  if(section?.startsWith('management-academy-'))return managementTrack(section.slice('management-academy-'.length));
  if(section==='path-management')return study('management');
  if(section?.startsWith('path-'))return study(section.slice(5));
  if(section==='ready'||section?.startsWith('ready-'))return readyPage(section);
  if(section==='skills')return skills();
  if(section==='pms-study')return pmsIndex();
  if(section==='turbine-study')return link('sim/turbine',t('حلّل تفاوت حرارة العادم','Explore exhaust spread'),'Gauge','btn soft')+turbineIndex();
  if(section==='generator-protection')return link('sim/protection',t('حلّل تيار الحماية التفاضلية','Explore differential current'),'Gauge','btn soft')+generatorIndex();
  if(section==='management-academy'||section==='management')return managementIndex();
  const {all}=data(),groups=sections(t);
  const phases=new Map();
  for(const m of all.filter(v=>v.group==='engineering')){
   const [phase,dept]=(m.edited?.base||m.id).split('-');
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
   <div class="rd-bar">${link("roadmaps/ready",t("قبل دخول المشروع · 12 موقفاً عملياً","Project readiness · 12 scenarios"),"ListChecks","btn soft")}</div>
   <div class="rm-controls">
    <label>${t('ابحث بالعربية أو بالإنجليزية','Search in English or Arabic')}<span class="rm-find">${I('Search',19)}<input id="rm-search" type="search" maxlength="90" value="${esc(term)}" placeholder="${t('الريليه، PMS، العقود…','PMS, relay, contracts…')}"></span></label>
    <label>${t('القسم','Section')}<select id="rm-group">${option('',t('كل الأقسام','All sections'),group)}${option('pms-track',t('مسار PMS الاختياري','Optional PMS path'),group)}${Object.entries(groups).map(([k,v])=>option(k,v,group)).join('')}<optgroup label="${t('المراحل والتخصصات','Phases & disciplines')}">${[...phases].map(([k,v])=>option(k,v,group)).join('')}</optgroup></select></label>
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
   `<form class="stack" data-form="map-skills" autocomplete="off">${skillDomains.map(([id,ar,en,ids])=>`<section class="rm-group"><h2>${t(ar,en)}</h2><div class="rm-grid">${ids.filter(id=>data().byId.has(id)).map(id=>question(data().byId.get(id))).join('')}</div></section>`).join('')}<p class="rm-try" role="status"></p><button class="btn" type="submit">${t('اعرض النتيجة وخطة الدراسة','Show result and study plan')}</button></form>`;
  return `<article class="rm" id="rm-skills"><div class="rm-top">${back}</div><section class="rm-hero"><div class="rm-copy"><h1>${t('مركز تقييم المهارات','Skills assessment')}</h1><p>${t('12 سؤالاً تطبيقياً في أربعة تخصصات لتحديد الموضوعات التي تحتاج مراجعة. النتيجة مؤقتة ولا تغيّر تقدّمك.','12 applied questions across four disciplines identify topics to review. Results are temporary and do not change your progress.')}</p></div></section>${body}</article>`;
 }
 function search(){
  term=$('#rm-search').value;group=$('#rm-group').value;filter=$('#rm-state').value;
  $('#rm-results').innerHTML=list();
 }
 function citedLesson(m,i){
  if(m.edited)return '';
  const cards=sourceLesson(m,i,!!english());
  if(!cards.length)return '';
  const access={page:t('مادة متاحة للمراجعة','Accessible material reviewed'),excerpt:t('مقتطف علمي متاح','Available technical excerpt'),scope:t('نطاق دليل / معيار أو دورة، ليس النص الكامل','Public scope / syllabus, not full text')};
  return `<div class="rm-cited-lesson"><h3>${t('ما الذي تؤيده المراجع؟','What the references support')}</h3>${cards.map(c=>`<section><p dir="auto">${esc(c.body)}</p><div class="rm-citation"><small>${esc(access[c.mode])}</small><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.provider)} · ${esc(c.title[+!!english()])}</a></div></section>`).join('')}<small class="rm-note">${t('صياغة تعليمية أصلية من المادة المتاحة بتاريخ 28-12-2026 مع شرح مكمل. لا يُنسب المثال التدريبي أو إعداد موقع إلى المرجع.','Original educational synthesis from available material reviewed 2026-12-28 with supplementary explanation. Practice examples and site settings are not attributed to the reference.')}</small></div>`;
 }
 function nodeStudy(m,i){
  const original=base().byId.get(m.edited?.base)||m;
  const pos=m.steps[i]?.original;
  const material=nodeLearning(original,m.edited?(i===m.steps.length?original.steps.length:pos>=0&&pos<original.steps.length?pos:0):i),lang=+!!english();
  if(m.edited)material.sources=[...customSources(m.steps[i]?.links),...customSources(m.edited.sources),...(m.edited.replace?[]:material.sources)];
  const type={article:t('مقال','Article'),guide:t('دليل / وثائق','Guide / documentation'),video:t('فيديو','Video'),course:t('دورة · قد تتطلب تسجيل','Course · registration may be required'),catalog:t('كتالوج · قد يتطلب اشتراك','Catalog · membership may be required')};
  const step=m.steps[i],isDetailed=m.advanced||m.turbineStudy||m.pmsStudy||m.generatorStudy||m.managementStudy;
  let rows=m.edited?[[t('الشرح','Explanation'),step?.notes||m.goal||m.title]]:lang?[['Key idea',material.notes[1]]]:readingRows(m,i,material);
  if(!m.edited&&isDetailed&&!material.isCheck){
   const [intro,...explanation]=material.notes[lang].split('\n\n');
   rows=[[t('الفكرة الأساسية • شنو هو؟','Core idea • what is it?'),intro],...explanation.map(x=>[t('شلون يعمل؟ وليش يهم المهندس؟','How it works and why it matters'),x])];
  }
  // Existing approved owner edits win; no auto-generated material overrides them.
  if(!m.edited&&!material.isCheck&&!isDetailed&&!m.constructionGuide&&m.group==='engineering'){
   const additional=coreExplanation(m.id.split('-').at(-1),i);if(additional)rows.push([t('تفسير هندسي ومثال واضح','Engineering explanation and worked context'),additional[lang]]);
  }
  if(!m.edited&&!material.isCheck){
   const depth=lessonDepth(m,i,lang);
   if(depth)for(const paragraph of depth.split('\n\n'))rows.push([t('تطبيق هندسي وشرح مكمل','Engineering application and supplementary explanation'),paragraph]);
  }
  if(!m.edited&&material.isCheck&&isDetailed)rows.push([t('راجع هدف الموضوع','Review the topic objective'),m.goal]);
  if(!m.edited&&lang&&!isDetailed&&!material.isCheck){
   const parts=[['Learning objective',m.goal],['Evidence to consider',step?.record]];
   for(const [label,value] of parts)if(value&&!rows.some(r=>r[1]===value))rows.push([label,value]);
  }
  const cleanRows=rows.filter((r,j)=>r[1]&&rows.findIndex(x=>x[1]===r[1])===j);
  const primer=primerFor(m,i,english());
  const main=primer||cleanRows[0]?.[1]||'';
  const remainder=primer?cleanRows:cleanRows.slice(1);
  const depthLabel=t('تطبيق هندسي وشرح مكمل','Engineering application and supplementary explanation');
  const concept=remainder.filter(r=>r[0]!==depthLabel);
  const applications=remainder.filter(r=>r[0]===depthLabel);
  const paras=value=>String(value).split(/\n\n+/).filter(Boolean).map(x=>`<p dir="auto">${esc(x)}</p>`).join('');
  const concepts=concept.map((r,j)=>`<section class="reader-paragraph">${!isDetailed&&r[0]!==concept[j-1]?.[0]?`<h3>${esc(r[0])}</h3>`:''}${paras(r[1])}</section>`).join('');
  const visual=!material.isCheck&&!m.edited?learningVisual(m,i,!!english(),esc):'';
  const circuit=!m.edited&&!material.isCheck?circuitContent(m.id,i,!!english()):[];
  const diagram=circuit.length&&i===0?circuitDiagram(m.id,!!english(),esc):'';
  const circuitHTML=circuit.map(([title,body])=>`<section class="reader-section pc-explanation"><h2>${esc(title)}</h2><p dir="auto">${esc(body)}</p></section>`).join('');
  const capabilityId='operation-electrical-pms-study-capability';
  const capabilityLink=!m.edited&&m.id!==capabilityId&&m.related.includes(capabilityId)?`<p class="reader-crosslink">${t('موضوع مكمل:','Related lesson:')} ${link('roadmap/'+capabilityId,t('منحنى قدرة المولد (Capability Curve)','Generator capability curve'),'','reader-text-link')}</p>`:'';
  const body=`<div class="reader-article" id="study-reading-${i}" data-node-study="${i}">
   ${main?`<div class="reader-lead">${paras(main)}</div>`:''}
   ${concept.length?`<section class="reader-section"><h2>${t('التفسير الهندسي','Engineering explanation')}</h2>${concepts}</section>`:''}
   ${visual}
   ${diagram}
   ${circuitHTML}
   ${applications.length?`<section class="reader-section"><h2>${t('التطبيق في المشروع','Application in a project')}</h2>${applications.map(r=>paras(r[1])).join('')}</section>`:''}
   ${capabilityLink}
   ${m.managementStudy&&!m.edited&&!material.isCheck?`<section class="reader-section"><h2>${t('نموذج العمل','Work template')}</h2><p>${esc(m.steps[1].record)}</p><a class="btn soft" download="${esc(m.id)}.csv" href="data:text/csv;charset=utf-8,${encodeURIComponent(managementTemplate(m.id,english()))}">${t('تنزيل نموذج CSV للتدريب','Download practice CSV template')}</a></section>`:''}
   ${(m.id==='mg-earned'||m.id==='mg-earned-evm-analysis'||evmSeniorIds.includes(m.id))?link('roadmaps/management-evm',t('مسار EVM المتقدم والحاسبات','Advanced EVM pathway and calculators'),'ChartNoAxesCombined','bare'):''}
   ${m.managementStudy?link('roadmaps/management-academy',t('العودة لأكاديمية الإدارة والعقود','Back to Management Academy'),'BookOpen','bare'):''}
  </div>`;
  // Reference synthesis and direct links live in the reference pane, without a second competing bibliography.
  const reviewed=m.edited||material.isCheck?[]:sourceLesson(m,i,!!english());
  const topicRefs=m.edited?(m.edited.replace?[]:referencesFor(m.edited.base)):referencesFor(m.id);
  const supplementary=!m.edited&&(isDetailed||m.constructionGuide)?topicRefs:[...material.sources,...topicRefs];
  const uniqueSources=[...new Map(supplementary.filter(r=>!reviewed.some(c=>c.url===r.url)).map(r=>[r.url,r])).values()];
  const refs=`<div class="reader-source-list rm-reference-panel" id="study-sources-${i}">
   ${reviewed.length?`<h2>${t('المراجع المرتبطة بالدرس','Sources for this lesson')}</h2><ol class="reader-bibliography">${reviewed.map(c=>`<li><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.title[lang])}</a><small>${esc(c.provider)} · ${c.mode==='scope'?t('وصف النطاق المتاح، ليس النص الكامل','Public scope, not full text'):c.mode==='excerpt'?t('مقتطف متاح','Available excerpt'):t('مادة متاحة للمراجعة','Accessible material reviewed')}</small><p dir="auto">${esc(c.body)}</p></li>`).join('')}</ol>`:''}
   ${uniqueSources.length?`<h2>${t('للقراءة والتوسع','Further reading')}</h2><ul class="reader-bibliography">${uniqueSources.map(r=>`<li><a href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">${esc(r.title[lang])}</a><small>${esc(r.provider)} · ${type[r.kind]}</small><p>${esc(r.focus[lang])}</p></li>`).join('')}</ul>`:''}
   <p class="reader-muted">${t('المراجع تشرح المفاهيم وليست تعليمات تشغيل. قد لا تتاح جميع النصوص بالكامل.','References explain concepts rather than authorize procedures. Some full texts may not be available.')}</p>
  </div>`;
  return {body,refs};
 }

 function constructionChecklist(m,i){
  if(!m.constructionGuide)return '';
  const rows=[
   [t('حددت وظيفة المعدة وبيانات الخدمة','Identified duty and service conditions'),t('قارنت المواصفة وDatasheet وIFC','Compared specification, datasheet and IFC'),t('تحققت من التوافق مع الواجهات والبيئة','Verified interfaces and environment'),t('سجلت الانحرافات للتوضيح الهندسي','Logged deviations for engineering clarification')],
   [t('طابقت Tag/Serial والكمية مع PO وDelivery Note','Matched identity and quantity to PO and delivery note'),t('راجعت الشهادات والملحقات المطلوبة','Reviewed certificates and required accessories'),t('وثقت حالة المواد والفحص البصري والحفظ','Recorded condition, visual inspection and preservation'),t('حددت Hold أو Accept أو Reject وفق المرجع','Identified hold, accept or reject per reference')],
   [t('راجعت الرسم وMethod Statement والتصريح الساري','Reviewed drawing, method statement and authorization'),t('راجعت الأدوات والكفاءة والمواد المطلقة','Verified tools, competency and released materials'),t('راجعت نقاط التنصيب الخاصة بالمعدة والواجهات','Reviewed equipment-specific installation and interfaces'),t('نسقت نقاط Hold/Witness قبل الإخفاء','Coordinated hold/witness points before concealment')],
   [t('طابقت التركيب الفعلي مع IFC وITP','Compared installed work against IFC and ITP'),t('أرفقت ITR والصور والسجلات المطلوبة','Identified required ITRs, photos and records'),t('سجلت NCR/Punch والانحرافات إن وجدت','Recorded applicable NCRs, punch items and deviations'),t('حددت الجهة المخولة لإطلاق المرحلة التالية','Identified authority for next-stage release')]
  ][i];if(!rows)return '';
  return `<fieldset class="construction-checklist"><legend>${t('قائمة تحقق تدريبية','Practice inspection checklist')}</legend>${rows.map((x,j)=>`<label><input type="checkbox" id="construction-check-${i}-${j}"><span>${esc(x)}</span></label>`).join('')}<small>${t('ضع علامة بعد مراجعة المثال فقط. العلامات مؤقتة، وليست سجل فحص أو توقيع اعتماد. استخدم نقاط الفحص الخاصة بالمعدة أعلاه.','Tick after reviewing the example only. Checks are temporary, not an inspection record or acceptance signature. Use equipment-specific points above.')}</small></fieldset>`;
 }
 function paneTabs(i){
  const parts=[['reading',t('الشرح','Read')],['practice',t('التمرين','Practice')],['sources',t('المراجع','References')]];
  return `<nav class="reader-tabs" aria-label="${t('محتوى الدرس','Lesson contents')}">${parts.map(([k,label])=>`<button type="button" data-act="map-section" data-id="${k}-${i}" aria-pressed="${mapPane===k}" aria-controls="reader-pane-${k}-${i}">${label}</button>`).join('')}</nav>`;
 }
 function pane(k,i,html){
  return `<section class="reader-pane" id="reader-pane-${k}-${i}" data-pane="${k}" ${mapMode==='graph'&&mapPane!==k?'hidden':''}>${html}</section>`;
 }
 function stepCard(m,s,i,v){
  const done=i<v.count,active=i===v.count,studyContent=nodeStudy(m,i);
  const label=s.route?.startsWith('roadmap/')?t('الموضوع المرتبط','Related topic'):s.route?.startsWith('lab/')?t('افتح الحالة العملية','Open practice case'):s.route?.startsWith('management/tools/')?t('افتح الحاسبة','Open calculator'):t('افتح التطبيق العملي','Open activity');
  const practice=`<div id="study-practice-${i}" class="reader-practice">
   <h2>${t('سؤال تطبيقي','Practice question')}</h2><p class="reader-question">${esc(s.body)}</p>
   ${s.record?`<pre class="reader-record" dir="auto">${esc(s.record)}</pre>`:''}
   ${s.hint?`<details class="reader-disclosure"><summary>${t('عرض الحل والتفسير','Show worked answer')}</summary><p dir="auto">${esc(s.hint)}</p></details>`:''}
   ${miniLab(m,i,t,esc,link)}
   ${constructionChecklist(m,i)}
   ${s.route&&s.route!==code(m)?link(s.route,label,'','reader-text-link'):''}
   ${i===0?`<details class="reader-disclosure"><summary>${t('تمرين إضافي للمراجعة','Additional challenge')}</summary>${reviewPanel(m)}</details>`:''}
  </div>`;
  return `<li class="rm-step reader-step${active?' rm-now':''}${done?' rm-done':''}">
   <div class="reader-unit">
    <p class="reader-unit-meta">${t('الدرس','Lesson')} <bdi>${i+1} / ${m.steps.length}</bdi></p>
    <h1 tabindex="-1" id="rm-heading-${i}">${esc(graphLabels(m,!!english())[i])}</h1>
    ${mapMode==='graph'?paneTabs(i):''}
    ${pane('reading',i,studyContent.body)}
    ${pane('practice',i,practice)}
    ${pane('sources',i,studyContent.refs)}
    <footer class="reader-complete">
    ${active?btn('map-step',i===m.steps.length-1?t('أكمل الدرس وانتقل للاختبار','Complete & go to assessment'):t('أكمل الدرس وانتقل للتالي','Complete & continue'),'','btn',i):!done?btn('map-jump',t('تابع من الدرس الحالي','Resume current lesson'),'','btn soft'):done&&i===v.count-1?btn('map-undo',t('التراجع عن الإكمال','Undo completion'),'','bare',i):`<span class="reader-muted">${t('تم إكمال الدرس','Lesson completed')}</span>`}
    ${mapMode==='list'&&!standalone?offer(m,i):''}</footer>
   </div></li>`;
 }

 function assessment(m,v){
  const q=m.check,i=m.steps.length,studyContent=nodeStudy(m,i);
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
  return `<li class="rm-step reader-step ${v.passed?'rm-done':v.count===i?'rm-now':''}">
   <div class="reader-unit"><p class="reader-unit-meta">${t('التقييم النهائي','Final assessment')}</p><h1 tabindex="-1" id="rm-heading-${i}">${title}</h1>
    ${v.passed?complete:v.count===i?question:`<p>${t('أكمل الدروس أولاً لفتح الاختبار النهائي.','Complete the lessons first to unlock the final assessment.')}</p>${btn('map-jump',t('تابع الدرس الحالي','Resume current lesson'),'','btn')}`}
    <details class="reader-disclosure"><summary>${t('مراجعة قبل الاختبار','Review before assessment')}</summary>${studyContent.body}${studyContent.refs}</details>
   </div>
  </li>`;
 }

 function graph(m,v,next,related){
  const nodes=graphNodes(m,v,!!english()),selected=Math.min(mapSelection??v.count,m.steps.length);
  const nodeButton=n=>`<button type="button" class="rm-graph-node rm-${n.state}${n.index===selected?' rm-selected':''}" data-act="map-select" data-id="${n.index}" aria-pressed="${n.index===selected}" ${n.state==='current'?'aria-current="step"':''}>
   <span class="reader-node-number">${n.state==='done'?I('Check',16):n.kind==='assessment'?I('Target',16):n.index+1}</span><span>${esc(n.title)}</span></button>`;
  const panel=selected===m.steps.length?assessment(m,v):stepCard(m,m.steps[selected],selected,v);
  return `<div class="study-workspace reader-layout">
   <aside class="rm-map-board" id="rm-map-board" aria-label="${t('خريطة التعلّم','Learning path')}" data-open="${mapToc}">
    <div class="reader-index-head"><p>${t('مسار الموضوع','Contents')}</p><span><bdi>${v.count}/${v.total}</bdi> ${t('خطوات مكتملة تشمل الاختبار','steps completed incl. quiz')}</span><progress aria-label="${t('التقدّم','Progress')}" value="${v.count}" max="${v.total}"></progress></div>
    <button class="reader-index-toggle" type="button" data-act="map-toc" aria-expanded="${mapToc}">${I('ListChecks',18)} ${t('المسار والاختبار','Lessons and quiz')} <bdi>${v.count}/${v.total}</bdi></button>
    <div class="reader-index-body"><ol class="study-spine">${nodes.map(n=>`<li>${nodeButton(n)}</li>`).join('')}</ol>
    <div class="reader-index-tools">${btn('map-reference',t('مراجع الدرس','Lesson references'),'','bare')}${btn('map-view',t('عرض جميع الدروس','View all lessons'),'','bare','list')}</div></div>
   </aside>
   <section class="rm-map-inspector" id="rm-map-inspector" aria-label="${t('محتوى الدرس','Lesson content')}">
     <ol class="reader-units">${panel}</ol>
     <nav class="reader-pager" aria-label="${t('التنقل بين الدروس','Lesson navigation')}">
      ${selected>0?btn('map-select',t('السابق','Previous'),'','bare',selected-1):'<span></span>'}
      ${selected<m.steps.length?btn('map-select',t('التالي','Next'),'','bare',selected+1):next?link(code(next),t('الموضوع التالي','Next topic'),'','bare'):isPmsTopic(m)?link('roadmaps/pms-study',t('العودة لمسار PMS','Back to PMS path'),'','bare'):''}</nav>
     <div class="reader-help">${btn('context-open',t('اسأل الذكاء الاصطناعي عن الدرس','Ask AI about this lesson'),'Sparkles','bare')}${!standalone?`<details class="reader-disclosure"><summary>${t('استشر خبيراً','Consult an expert')}</summary>${link(m.mentor,t('اسأل خبيراً','Ask a mentor'),'','bare')}${offer(m,selected)}</details>`:''}</div>
     ${next||related.length?`<details class="reader-disclosure reader-related"><summary>${t('مواضيع أخرى مرتبطة','Related topics')}</summary><ul>${[...(next?[next]:[]),...related].map(x=>`<li>${link(code(x),esc(x.title),'','reader-text-link')}</li>`).join('')}</ul></details>`:''}
   </section>
  </div>`;
 }
 function detail(id){
  checkOwner();
  const {byId}=data(),m=byId.get(id);if(!m)return missing();
  lastId=id;
  const v=book.state(m),pms=isPmsTopic(m),core=pms?pmsPath().core:[];
  const index=core.findIndex(x=>x.id===id),candidate=byId.get(m.next);
  const next=index>=0?core[index+1]:!pms&&isPmsTopic(candidate)?undefined:candidate;
  if(mapTopic!==id){mapTopic=id;mapMode='graph';mapSelection=null;mapPane='reading';mapToc=false;}
  if(!Number.isInteger(mapSelection)||mapSelection<0||mapSelection>m.steps.length)mapSelection=Math.min(v.count,m.steps.length);
  const related=[...new Set(m.related)].filter(key=>key!==next?.id).map(key=>byId.get(key)).filter(Boolean);
  const section=effectiveSection(m,layout()),sectionName=menuItems(layout(),t).find(x=>x.id===section)?.name||m.series;
  return `<article id="rm-detail" data-id="${id}" class="rm reader">
    <header class="study-topic-header reader-topic">
    <div class="reader-breadcrumb">${link('academy',t('الأقسام','Subjects'),'','bare')}<span>/</span>${pms?link('roadmaps/pms-study',t('مسار إدارة القدرة PMS','PMS study path'),'','bare'):link('roadmaps/path-'+section,esc(sectionName),'','bare')}</div>
    <div class="reader-topic-line"><div><h2>${esc(m.title)}</h2>${m.managementStudy&&!m.edited?'':`<p>${esc(m.goal)}</p>`}</div><div class="st-options">${shelf?`<div class="st-actions">${notebookButtons(id,shelf,btn,t)}</div>`:''}${controlsFor(id)}</div></div>
    </header>
    ${m.constructionGuide?`<p class="construction-topic-intro reader-note">${t('للتعلّم فقط؛ الفحص والقبول حسب وثائق المشروع المعتمدة.','Training only; inspection and acceptance follow approved project documents.')}</p>`:''}
    ${mapMode==='graph'?graph(m,v,next,related):`<div class="rm-cols reader-full"><div class="reader-full-head">${btn('map-view',t('العودة إلى درس واحد','Back to single lesson'),'','btn soft','graph')}</div><ol class="reader-units">${m.steps.map((step,i)=>stepCard(m,step,i,v)).join('')}${assessment(m,v)}</ol></div>`}
    <footer class="reader-footer">
    ${pms?link('roadmaps/pms-study',t('مسار إدارة القدرة PMS','PMS study path'),'','bare'):''}
    ${(generatorGroups.some(g=>g.ids.includes(m.id))||m.id.endsWith('-electrical-relay')||m.id==='operation-electrical-relay-generator-suite')?link('roadmaps/generator-protection',t('مسار حماية المولدات المتكامل','Generator Protection Engineering'),'','bare'):''}
    ${link(m.source,t('النشاط المرتبط','Related activity'),'','bare')}
    ${(m.turbineStudy||m.id.endsWith('-turbines'))?link('roadmaps/turbine-study',t('مسار التوربين الكامل','Full turbine path'),'','bare'):''}
    ${v.count?btn('map-reset',t('إعادة التقدم','Reset progress'),'','bare'):''}
    <p>${notice()} ${t('محتوى تعليمي وليس تصريح عمل.','Educational content, not work authorization.')}</p></footer>
   </article>`;
 }

 function jump(m){
  const v=book.state(m);
  const h=$('#rm-heading-'+(mapMode==='graph'?mapSelection:Math.min(v.count,m.steps.length)));
  h?.focus({preventScroll:true});
  h?.scrollIntoView({block:'start'});
 }
 function refresh(m){
  mapSelection=Math.min(book.state(m).count,m.steps.length);mapPane='reading';mapToc=false;
  $('#rm-detail').outerHTML=detail(m.id);
  jump(m);
 }
 function act(action,value){
  if(action==='map-ready'){
   const [index,choice]=String(value).split('-').map(Number),item=readyItems()[index];
   if(!item||!$('#rd-page'))return;
   const ok=choice===item.check.answer;
   if(ok&&!book.state(item).passed){book.check(item,String(choice));$('#rd-page').outerHTML=readyPage(item.id)}
   const feedback=$('#rd-answer');feedback.textContent=(ok?t('صحيح. ','Correct. '):t('راجع اختيارك. ','Review your choice. '))+item.why;feedback.tabIndex=-1;feedback.focus({preventScroll:true});feedback.scrollIntoView({block:'nearest'});return
  }
  if(action==='map-skills-reset'){diagnostic=null;$('#rm-skills').outerHTML=skills();return;}
  if(action==='map-clear'){
   $('#rm-search').value='';$('#rm-state').value='';$('#rm-group').value='';search();$('#rm-search').focus();return;
  }
  const m=data().byId.get($('#rm-detail')?.dataset.id);
  if(!m)return;
  if(action==='map-section'){
   const match=/^(reading|practice|sources)-(\d+)$/.exec(String(value));if(!match)return;
   const [_,part,ix]=match;const i=Number(ix);if(i!==mapSelection||i>=m.steps.length||mapMode!=='graph')return;
   mapPane=part;
   const root=$('#rm-detail');
   // Update visibility in place so a user's exercise inputs are not lost on tab changes.
   for(const el of root.querySelectorAll('.reader-pane'))el.hidden=el.dataset.pane!==part;
   for(const el of root.querySelectorAll('.reader-tabs button'))el.setAttribute('aria-pressed',String(el.dataset.id===value));
   return;
  }
  if(action==='map-reference'){
   if(mapSelection<m.steps.length){act('map-section','sources-'+mapSelection);$('#reader-pane-sources-'+mapSelection)?.scrollIntoView({block:'start'});}
   else {const el=$('#rm-heading-'+mapSelection)?.closest('.reader-unit')?.querySelector('details');if(el){el.open=true;el.scrollIntoView({block:'start'});}}
   return;
  }
  if(action==='map-toc'){mapToc=!mapToc;const el=$('#rm-map-board');if(el){el.dataset.open=String(mapToc);el.querySelector('.reader-index-toggle')?.setAttribute('aria-expanded',String(mapToc));}return}
  if(action==='map-top'){$('#rm-map-board')?.scrollIntoView({block:'start'});return}
  if(action==='map-view'&&['graph','list'].includes(value)){mapMode=value;mapPane='reading';$('#rm-detail').outerHTML=detail(m.id);jump(m);return}
  if(action==='map-select'){
   const i=Number(value);if(!Number.isInteger(i)||i<0||i>m.steps.length)return;
   mapSelection=i;mapPane='reading';mapToc=false;$('#rm-detail').outerHTML=detail(m.id);jump(m);return;
  }
  if(action==='map-jump'){mapSelection=Math.min(book.state(m).count,m.steps.length);mapPane='reading';mapToc=false;$('#rm-detail').outerHTML=detail(m.id);return jump(m);}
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
 function chatContext(parts){
  const [page,a]=parts;
  const id=page==='roadmap'||page==='roadmaps'&&a?.startsWith('ready-')||page==='tutor'?a||'':routeMap(parts);
  return {id,step:id===mapTopic&&Number.isInteger(mapSelection)?mapSelection:-1};
 }
 return {pmsPath,reload:book.reload,snapshot:book.snapshot,adopt:x=>{book.adopt(x);mapTopic="";mapSelection=null},temporary:book.temporary,readiness:readyItems,manager,content,knowledge,knowledgeItems,reviewPage,topics:()=>data().all,chatContext,layout,agent,editor,editAction,install,study,quote,hub,detail,act,submit,banner,search,clear:book.clear,state:book.state};
}

// Arabic field notes. Each row links a principle to its consequence and a common misreading.
const fieldLessons={
relay:'يرى الريليه صورة مصغّرة للتيار عبر CT. تُقارن القيمة بعد تحويلها إلى نفس أساس الضبط، ثم تدخل نتيجة المقارنة في منطق الزمن والحجب والفصل.|مع نسبة 600/5 يكون المعامل 120. قراءة 3 A ثانوي تعادل 360 A ابتدائي في النموذج المثالي. إذا كانت الشاشة تعرض الابتدائي أصلاً فإعادة الضرب تضخّم القيمة 120 مرة.|إشارة Pickup تعني تحقق شرط البدء. راجع زمن استمرار الشرط وسجل خرج Trip وإشارة وضع القاطع بصورة مستقلة.',
pms:'زر الغلق على HMI يولّد طلباً. يمر الطلب بمنطق الصلاحية والسماح ثم قناة الخرج. تعود حالة القاطع من مسار مستقل عبر إشارة وضع أو رسالة رقمية.|إذا ظهر الطلب عند 10:00:00 وبقيت الحالة Open، راجع جودة النقطة وآخر تحديث. قيمة قديمة من 09:58 تصف ما قبل الطلب حتى لو ظهرت بجانبه.|طابق اسم المعدة ووظيفة النقطة وعنوانها واتجاهها. تأكيد استلام الرسالة يثبت وصولها فقط. يلزم دليل مستقل على الحركة.',
lab:'كل نتيجة تخص مسار قياس محدداً. مقاومة العزل تصف التسرب عبر العازل، ومقاومة التلامس تصف مسار مرور التيار عبر نقطة التوصيل.|0.08 mΩ تعادل 80 µΩ. مقارنة الرقمين قبل تحويل الوحدة توحي بفارق ألف مرة رغم تطابقهما.|قارن نفس القطب وظروف القياس ومرجع القبول. الاختلاف العددي وحده لا يحسم صلاحية المعدة.',
power:'القدرة معدل انتقال الطاقة. مساحة المنطقة تحت منحنى القدرة مع الزمن تعطي الطاقة، لذلك تتحدد مساهمة كل حمل بمدة بقائه.|10 MW لساعة ثم 16 MW لساعتين تعطي 42 MWh. المتوسط 42 ÷ 3 = 14 MW، بينما المتوسط البسيط 13 يهمل اختلاف المدتين.|لا تخلط خرج المولد الإجمالي مع صافي التصدير بعد أحمال المحطة.',
instruments:'للمرسل الخطي مجال هندسي ومدى إشارة. نحسب موضع التيار من بداية المدى ثم نضيف الحد الهندسي الأدنى بعد التحويل.|تيار 12 mA يعني (12−4) ÷ 16 = 0.5. لمجال −10 إلى 30 bar تصبح القراءة −10 + 0.5 × 40 = 10 bar.|تأكد من نوع التدريج. تطبيق التحويل الخطي على إشارة عولجت بالجذر التربيعي قد يعطي نتيجة مختلفة.',
loops:'هوية الإشارة تنتقل من Tag إلى طرف الحقل ثم صندوق الربط والمارشالنغ وقناة الإدخال ومتغير الشاشة. لكل انتقال مرجع مختلف.|قد يظهر PT-21 على الشاشة بقيمة معقولة رغم ربط المتغير بقناة PT-12. تتبع العنوان في سجل القنوات ثم اسم المتغير في قاعدة الشاشة.|تطابق نص الوسم لا يثبت صحة تعيين القناة. حدد أول نقطتين متتاليتين تختلف بينهما الهوية.',
controls:'يفصل جدول الحقيقة بين الطلب وشرط السماح والحجب. في نموذج مبسط يكون الخرج فعالاً عند وجود الطلب والسماح وغياب الحجب معاً.|طلب = 1 وسماح = 1 وحجب = 1 تعطي خرجاً صفرياً. إذا زال الحجب بعد انتهاء نبضة الطلب فقد يبقى الخرج صفراً.|قارن الحالات عند لحظة القرار. لقطة لاحقة قد تخفي نبضة أو شرطاً مؤقتاً.',
valves:'تصل قيمة الطلب إلى محدد الموضع الذي يقارنها بقياس حركة الساق. فرق الموضع يتغير أثناء الحركة حتى مع أداء طبيعي.|طلب 70% وموضع 55% يعطيان فرق 15 نقطة مئوية. إن وصل الموضع إلى 70% لاحقاً فزمن الاستجابة مهم بقدر الفرق الأول.|قارن الاتجاه وزمن الاستقرار وتعريف 0% و100%. نسبة فتح الصمام وحدها لا تحدد التدفق.',
pumps:'فرق الضغط هو ضغط الطرد ناقص السحب. تحويله إلى ارتفاع ضغط يعتمد على الكثافة، وتدخل فروق السرعة والمنسوب عند حساب الرفع الكلي.|إذا بقي الطرد 6 bar وارتفع السحب من 1 إلى 2 bar ينخفض الفرق من 5 إلى 4 bar. التغير جاء من جهة السحب في هذا المثال.|قبل نسبة الانخفاض إلى تآكل قارن التدفق والسرعة وخواص السائل ومواقع القياس.',
compressors:'نسبة الانضغاط تقارن الضغط المطلق للطرد بالضغط المطلق للسحب. تتأثر حرارة الطرد أيضاً بحرارة الدخول والكفاءة والتبريد بين المراحل.|عند ضغط جوي تقريبي 1 bar، سحب 1 barg وطرد 5 barg يعنيان 2 و6 bar مطلق، فتكون النسبة 3.|قارن المرحلة نفسها وحالة التحميل نفسها. استخدام الضغط المقاس بالنسبة للجو مباشرة يعطي هنا نسبة خاطئة تساوي 5.',
turbines:'بعد التزامن مع شبكة قوية ترتبط سرعة المولد بالتردد وعدد الأقطاب. يمكن أن يتغير العزم والقدرة مع بقاء السرعة شبه ثابتة.|مولد ثنائي القطب عند 50 Hz يدور تزامنياً عند 3000 rpm. ارتفاع الحمل من 20 إلى 25 MW مع ثبات السرعة يعني ارتفاع العزم الكهربائي بنحو 25% عند إهمال الفواقد.|افصل متوسط حرارة العادم عن تفاوت الحساسات. ارتفاع التفاوت وحده لا يحدد سبباً أو محدد الحمل الفعال.',
piping:'يوضح P&ID العلاقات الوظيفية واتجاه المسار. يضيف الرسم الأيزومتري تفاصيل الأبعاد والمناسيب، ويسجل جدول الخطوط حدود الخدمة والمواصفات.|عند خروج خط من ورقة، طابق رقم الخط وسهم الاستمرار ورقم الورقة التالية ونقطة الربط قبل متابعة المسار.|تقاطع خطين على الورقة لا يكفي لإثبات اتصالهما. راجع مفتاح الرموز وإصدار الرسم.'
};
const contractLessons={
charter:'يفصل ميثاق المشروع بين النتيجة المطلوبة وصلاحية اعتمادها. حدّد من يقبل المخرج ومن يملك اعتماد زيادة الكلفة.',
resources:'السعة الفعلية تساوي الساعات المتاحة بعد خصم الالتزامات. تخصيص شخص واحد لمهمتين متزامنتين بنسبة 80% لكل منهما يخلق عجزاً قدره 60% من سعته.',
meetings:'فرّق في المحضر بين مقترح وقرار وإجراء. يتطلب الإجراء مسؤولاً وموعداً ودليلاً يمكن مراجعته عند الإغلاق.',
scope:'اربط كل مخرج بحدود العمل والاستثناءات ومعيار القبول. توريد لوحة قد يشمل النقل ويستثني تركيبها، فتحتاج نقطة التسليم إلى تعريف صريح.',
schedule:'تحرك نشاط على المسار الحرج قد يغيّر تاريخ الإنجاز. تأخر نشاط له سماح خمسة أيام بمقدار يومين يستهلك جزءاً من السماح إذا بقيت العلاقات ثابتة.',
earned:'EV قيمة ما أُنجز بسعر الميزانية. قسمة EV على AC تقيس كفاءة الكلفة، وقسمتها على PV تقيس أداء الإنجاز قياساً بالخطة.',
risk:'صف السبب والحدث والأثر على حدة. احتمال 20% لخسارة 10000 يعطي أثراً متوقعاً 2000، بينما الخسارة إذا وقع الحدث قد تبلغ كامل المبلغ.',
quality:'خطة الفحص تربط الخاصية بطريقة التحقق وحد القبول والسجل المطلوب. حضور الفحص وتوقيع قبول النتيجة قراران منفصلان.',
compliance:'اربط كل التزام بمصدره وإصداره ودليل تنفيذه. وجود سياسة مكتوبة لا يثبت تطبيقها داخل فترة المراجعة.',
rfq:'يسهل تسعير مواصفة محددة عبر RFQ. وعندما تختلف الحلول الفنية بين المتنافسين تُبيّن وثيقة RFP طريقة تقييم المنهج والكلفة معاً.',
evaluate:'افصل شروط الأهلية عن التقييم الموزون. وحّد العملة والنقل ونطاق التوريد قبل ترتيب أسعار العروض المؤهلة.',
award:'ينبغي أن يستطيع مراجع مستقل إعادة ترتيب العروض من محضر التقييم نفسه. سجّل الاستبعادات وأساس تعديل السعر والموافقة المختصة.',
vendor:'قِس التسليم مقابل الموعد المتفق عليه والكمية المقبولة. وصول 90 من 100 وحدة في الموعد يختلف عن اكتمال الطلب في الموعد.',
types:'في سعر الوحدة يتغير الإجمالي مع الكميات المقبولة. في المبلغ المقطوع يبدأ تحليل الزيادة بمقارنة العمل بحدود النطاق المتفق عليه.',
terms:'تتبّع الحدث الذي يبدأ المهلة وطريقة العد وقناة الإرسال ودليل الاستلام وفق النص المعتمد.',
subcontract:'قارن واجبات المقاول الفرعي بالتزامات المقاول الرئيسي. إذا تساوت مهلة الإبلاغ في العقدين فقد لا يبقى وقت للمراجعة الداخلية.',
documents:'رقم الوثيقة يحدد هويتها والإصدار يحدد محتواها وحالة الاعتماد تحدد غرض الاستخدام. أحدث تاريخ وحده لا يثبت الإذن بالتنفيذ.',
measurement:'الكمية المستحقة تتبع قواعد القياس والقبول. إذا رُكّب 100 متر وقُبل 85، افصل الباقي في سجل المراجعة حسب شروط البند.',
ipc:'احسب المستحق التراكمي بعد الاستقطاعات ثم اطرح المعتمد سابقاً. فرق المبالغ المعتمدة عن النقد المدفوع يظهر في تسوية منفصلة.',
change:'افصل المقترح والمعلّق والمعتمد. نقل 1000 من المعلق إلى المعتمد يرفع الالتزام المعتمد ويخفض المعلق بالمقدار نفسه.',
notice:'افصل تاريخ الحدث عن تاريخ العلم والإرسال والاستلام. ارجع لبند الإشعار لتحديد أي تاريخ يحكم المهلة.',
delay:'اربط الحدث بالنشاط المتأثر ثم بتسلسل الأعمال حتى الإنجاز. مدة الحدث قد تختلف عن أثره على تاريخ التسليم.',
dispute:'قسّم المسألة إلى أساس المطالبة ورابطة السببية وإثبات المقدار. الفاتورة تثبت مبلغاً مفوترًا وتحتاج إلى سجل يربطه بالحدث.',
punch:'عرّف كل ملاحظة بموقعها ومعيار قبولها. بلاغ المقاول بإتمام التصحيح يحتاج إلى سجل تحقق لإغلاق البند.',
warranty:'قد تختلف بداية الضمان باختلاف دفعات التسليم. اربط كل رقم تسلسلي بمحضر القبول والمدة المنطبقة عليه.',
close:'طابق التسوية النهائية مع التغييرات والاستقطاعات والضمانات. سجّل أي التزام يستمر بعد الاستلام مع مالكه وتاريخ مراجعته.'
};
const kitReading={
ct:['تربط النسبة التيار الابتدائي بالثانوي في المجال الخطي. CT بنسبة 400/5 يعطي نظرياً 2 A ثانوي عند 160 A ابتدائي.','تحدد القطبية العلاقة الاتجاهية بين الابتدائي والثانوي. عكس المرجع قد يحوّل جمعاً متجهياً إلى طرح ويغيّر تفسير الحماية التفاضلية.','الملفات الثانوية تخص قلوباً مختلفة. مقارنة مقاومتين تتطلب نفس القلب والأطراف ودرجة الحرارة، وكل 1000 mΩ تساوي 1 Ω.','قد تختلف فئة الدقة والتشبع بين قلب القياس وقلب الحماية رغم تطابق النسبة. ارجع إلى بيانات كل قلب ووظيفته.'],
breaker:['تصف مقاومة العزل مسار التسرب. اربط القيمة بزوج طرفي القياس والحرارة والمدة لأن كل واحد منها يؤثر في المقارنة.','مقاومة التلامس تصف مسار التوصيل. عند تيار ثابت تتناسب خسائر التسخين مع المقاومة وفق I²R.','الفاصل من الأمر حتى تغيّر التلامس المساعد يشمل تأخر التسجيل. لا تساوه بزمن حركة الملامسات الرئيسية دون معرفة مصدر القياس.','ميّز بين طلب الفصل وخرج الريليه وتغير إشارة الوضع. كل سجل يثبت مرحلة محددة من التسلسل.'],
transformer:['تعتمد النسبة على المأخذ ومجموعة التوصيل. فرّق بين جهد الخط وجهد الطور قبل مقارنة النسبة بلوحة البيانات.','ترتفع مقاومة النحاس مع الحرارة. المقارنة بين ملف بارد وآخر ساخن تحتاج أساساً حرارياً موحداً.','لكل مسار عزل دلالة مختلفة. قياس ملف إلى الأرض يصف مساراً مختلفاً عن القياس بين الملفين.','يغيّر المأخذ عدد اللفات الفعالة. اختلاف النسبة قد يتبع اختلاف الموضع حتى مع تطابق تعريف المحولة.'],
motor:['افصل عزل الملف عن مقاومة نحاسه. القراءة بالميغا أوم والقراءة بالأوم تصفان خاصيتين مختلفتين.','الملي أوم جزء من ألف من الأوم. مثال 240 mΩ يساوي 0.240 Ω. احتفظ بدقة الجهاز في السجل.','يعتمد الفرق بين U وV على أساس القياس وتوصيل الملفات. فرّق بين قياس طرفين وقياس ملف منفرد.','القيمة المفقودة تترك المقارنة بين الأطوار ناقصة. إدخال صفر بدلاً منها يخفض المتوسط ويشوّه حساب عدم التوازن.'],
cable:['الاستمرارية دليل على وجود مسار موصل بين طرفين. تقييم العزل وتحديد هوية الموصل يحتاجان أدلة مستقلة.','تتأثر مقاومة العزل بالطول والحرارة. اذكر الموصل والمرجع وطول المقطع قبل مقارنة سجلين.','في موصل متجانس عند حرارة ثابتة تتناسب المقاومة مع الطول. 0.4 Ω على 200 m تعني 2 mΩ لكل متر.','طابق طرفي الكابل مع رقم الموصل والوجهة. تطابق اسم الكابل وحده لا يحسم هوية شعيرة بعينها.']
};
function readingRows(m,i,material){
 if(m.constructionGuide)return [[material.isCheck?'التقييم التطبيقي':m.steps[i].title,material.notes[0]]];
 if(m.advanced||m.pmsStudy||m.turbineStudy||m.generatorStudy)return [['المفهوم وفلسفة التصميم',material.notes[0]]];
 const [prefix,k,j]=m.id.split('-'),check=material.isCheck;
 const n=check?0:i,s=m.steps[n],caseRow=m.steps[1],branch=m.id.split('-').at(-1);
 const alias={protection:'relay',logic:'controls',loop:'instruments',pump:'pumps',commission:'loops'};
 const field=fieldLessons[m.group==='engineering'?branch:alias[k]||k]?.split('|');
 const kit=prefix==='kit'?kitReading[k]:null;
 const principle=kit?(kit[j]||kit[n]||kit[0]):prefix==='mg'?contractLessons[k]:prefix==='tool'?contractLessons[({payment:'ipc',bids:'evaluate'})[k]||k]:field?.[0];
 const rows=[];
 const add=(label,value)=>{if(value&&value!==s.body&&!rows.some(r=>r[1]===value))rows.push([label,value])};
 if(check){add('قبل الإجابة',principle||m.steps[0].hint||m.steps[0].body);add('راجع من المثال السابق',field?.[2]||caseRow?.hint||caseRow?.record||m.goal);return rows}
 if(prefix==='practice'){
 const c=makeCase(k,i,false);add('فكرة الحالة',principle||m.goal);for(const x of c.steps)add(x.name,x.hint);return rows
 }
 if(m.group==='engineering'){
 add('كيف تعمل المنظومة؟',material.notes[0]);add(['المبدأ','مثال بالأرقام','حدود الاستنتاج'][n],field[n]);
 if(n===0)add('مثال توضيحي',field[1]);
 if(n===1)add('خطأ شائع',field[2]);
 if(n===2){add('السجل الذي سيُبنى عليه القرار',caseRow.record);add('قراءة السجل',caseRow.hint)}
 }else{
 add('الفكرة الأساسية',principle||m.goal);
 if(prefix==='mg'||prefix==='tool'||m.id==='register'){
 add(['سياق القرار','المعلومات المطلوبة','أساس المراجعة'][n],n===0?m.goal:n===1?m.steps[2].record||m.steps[0].record:m.steps[1].body);
 add('ما الذي قد يغيّر القرار؟',n===0?m.steps[1].body:n===1?m.goal:m.steps[0].body)
 }else if(kit){
 add('ما الذي نراجعه؟',m.goal);add(['مثال من سجل الفحص','سياق القراءة','الدليل الذي بُني عليه التقرير'][n]||'سياق القراءة',n===1?m.steps[0].record:caseRow.record);if(n>=2)add('أساس التفسير',caseRow.body)
 }else if(prefix==='note'){
 add('منطق الحل',caseRow.hint?.split('\n').at(-1));if(n===2)add('الحساب الأصلي',caseRow.hint)
 }else{
 add('كيف تقرأ المثال؟',n===0?field?.[1]||caseRow.body:m.steps[0].body);
 add('انتبه إلى',n===2?caseRow.hint||caseRow.record:field?.[2]||m.steps[0].record||m.steps[2]?.hint)
 }}
 return rows
}

// Fictional onboarding scenarios, independent of existing curriculum IDs.
const entryCourse=[
['roles','mg-charter','من يطلب ومن يعتمد؟|Who requests and who approves?',
'في مشروع EPC يتولى المقاول الهندسة والتوريد والإنشاء ضمن نطاق عقده. قد يراجع الاستشاري المستندات ويتولى المالك القبول أو يفوّضه. ابدأ بمصفوفة الصلاحيات وسجّل من ينفذ ومن يراجع ومن يملك القرار لكل مخرج.|An EPC contractor delivers engineering, procurement and construction within its contract. A consultant may review while the owner or a delegate approves. Map each deliverable to its author, reviewer and authorized approver.',
'طلب المشرف شفهياً تغيير موقع لوحة. شنو أول خطوة؟|A supervisor verbally requests a panel relocation. What comes first?',
'وثّق الطلب وراجع حدود الصلاحية ومسار التغيير|Log the request and check change authority',
'اعتبر طلب المشرف اعتماداً للتغيير|Treat the request as approval',
'صلاحية توجيه الفريق قد تختلف عن صلاحية تعديل التصميم والكلفة. اكتب اسم صاحب القرار ومرجع موافقته.|Team supervision and design approval can differ. Record who can approve and the approval reference.'],
['induction','mg-risk','تعريف الموقع والطوارئ • HSE|Site induction and emergencies',
'قبل الدخول تأكد من استكمال تعريف الموقع ومتطلبات الدخول ومعدات الوقاية حسب المنطقة. اعرف حدود المناطق المقيدة ومعنى الإنذارات وطريق الإخلاء ونقطة التجمع وطريقة الإبلاغ. اطلب من مسؤول الموقع شرح أي معلومة ناقصة.|Complete local induction and confirm access rules and PPE for the area. Identify restricted zones, alarm meanings, evacuation routes, muster point and reporting channel with site personnel.',
'انتقلت إلى منطقة جديدة وما تعرف نقطة التجمع. شتسوي؟|You move to a new area and do not know its muster point. What do you do?',
'تحقق من تعليمات المنطقة مع مسؤولها قبل الدخول|Confirm local arrangements with the person in charge before entry',
'اعتمد نقطة التجمع بمشروعك السابق|Use your previous project’s assembly point',
'دوّن رقم الطوارئ المحلي ونقطة التجمع والمسؤول من التعليمات المعتمدة. قد تختلف الترتيبات حتى داخل المشروع الواحد.|Record the local emergency number, assembly point and contact from approved instructions. Arrangements can vary within a project.'],
['permit','mg-compliance','تصريح العمل وتقييم المخاطر • PTW / JSA|Work permits and hazard analysis',
'تحليل المهمة يربط خطواتها بالمخاطر وضوابطها. يحدد التصريح حدود العمل والمكان والفترة والأشخاص والتنسيق مع الأعمال المتزامنة. العزل والتحقق منه مسؤولية المخولين وفق نظام الموقع. هذه الدراسة لا تخوّلك بتنفيذ عمل.|A job analysis links tasks to hazards and controls. A permit defines work boundaries, location, validity, roles and coordination with simultaneous activities. Isolation and verification belong to authorized personnel under site procedures. Training grants no authorization.',
'التصريح يذكر P-101A بينما أمر العمل يذكر P-101B. هل تبدأ؟|The permit says P-101A and the work order says P-101B. Start?',
'أوقف البدء وأبلغ الجهة المخولة لمطابقة الهوية والتصريح|Hold work and refer the mismatch to the permit authority',
'ابدأ لأن المضختين متطابقتان بالنوع|Start because the pumps are identical',
'الحرف الأخير قد يغيّر حدود العمل والعزل. سجّل التعارض وانتظر معالجة رسمية وتأكيد صلاحية التصريح من المخولين.|The suffix can change work and isolation boundaries. Record the conflict and await formal resolution and authorization.'],
['drawings','construction-mechanical-piping','قراءة المخططات • P&ID / SLD / Layout|Reading P&IDs, single lines and layouts',
'ابدأ من الوسم. يوضح P&ID علاقات العملية والقياس، ويبيّن SLD مصدر التغذية ومسارها الكهربائي، ويحدد Layout الموقع المكاني. يربط جدول المعدات أسماء الوسوم بين التخصصات. راجع مفتاح الرموز قبل تفسير الخطوط.|Start with the tag. A P&ID shows process and instrument relationships, an SLD traces electrical supply, and a layout shows location. Cross-reference equipment tags and check each legend.',
'تريد تعرف المغذي الكهربائي لمحرك مضخة. من وين تبدأ؟|Where would you first trace a pump motor feeder?',
'من SLD وجدول المغذيات باستخدام وسم المحرك|Use the motor tag with the SLD and feeder schedule',
'من شكل المضخة ومكانها على P&ID|Use the pump symbol position on the P&ID',
'طابق المحرك مع المغذي ثم مع جدول الكابلات. تشابه رقم المضخة والمحرك وحده ما يكفي لإثبات الربط.|Match the motor to a feeder and cable schedule. Similar tag numbers alone do not prove connectivity.'],
['revision','mg-documents','السيطرة على الوثائق • IFC / Rev / RFI|Document control and technical queries',
'اقرأ رقم الرسم وإصداره وحالة استخدامه وسجل الإرسال. راجع سجل الوثائق المعتمد لمعرفة النسخة الصالحة للتنفيذ. إذا اختلف مستندان، يحدد طلب الاستيضاح RFI المرجعين ومكان التعارض والقرار المطلوب وأثر التأخير.|Check drawing number, revision, issue status and transmittal against the controlled register. An RFI identifies both references, exact conflict, required decision and schedule impact.',
'Rev C للمراجعة وRev B للتنفيذ وبينهما اختلاف بالمسار. ما الإجراء؟|Rev C is for review and Rev B for construction. Their routes conflict. What next?',
'علّق الجزء المتعارض وارفع استيضاحاً محدداً|Hold the affected portion and raise a precise query',
'اختر C لأن الحرف أحدث|Choose C because it is newer',
'مثال صياغة الطلب «يرجى تأكيد المسار عند المحور 4 بين B وC قبل إصدار حزمة التنفيذ». حدّد رقمي الوثيقتين وحالة كل منهما.|Example request: Confirm the route at grid 4 before work release. Include both document numbers and issue statuses.'],
['units','field-power','الوحدات وقراءة البيانات • Excel|Units and spreadsheet checks',
'افصل القيمة عن الوحدة في الجدول. خصص أعمدة للوسم والزمن والقيمة والوحدة والمصدر وحالة البيانات. احفظ الأصل وحوّل القيم في عمود محسوب. لا تستبدل الخلية الفارغة بصفر لأن هذا يغيّر المتوسط.|Separate tag, time, value, unit, source and quality. Preserve raw data and convert in a calculated column. Replacing a missing reading with zero changes the average.',
'سجّل جهاز 0.8 kW وسجل آخر 800 W لنفس الحمل. كم الفرق؟|Two records show 0.8 kW and 800 W for one load. What is the difference?',
'صفر بعد توحيد الوحدات|Zero after conversion',
'799.2 W|799.2 W',
'0.8 × 1000 = 800 W. إذا كانت الخلية A2 بالكيلوواط استخدم =A2*1000 بعد التأكد من وجود قيمة رقمية. احتفظ بالوحدة في رأس العمود.|0.8 × 1000 = 800 W. For numeric kW in A2 use =A2*1000. Include the output unit in the column header.'],
['materials','mg-measurement','الكميات واستلام المواد • BOQ / MTO / MIR|Quantities and materials receiving',
'جدول BOQ يصف بنود القياس والتسعير. حصر MTO يستخرج المواد من التصميم. عند الاستلام طابق طلب الشراء والمواصفة والكمية وشهادات الفحص، وسجل حالة القبول وفق آلية MIR بالمشروع.|A BOQ defines measured pricing items. An MTO derives material needs from design. Reconcile deliveries with purchase orders, specifications, quantities and certificates, then record inspection status.',
'وصلت 100 قطعة، قُبلت 92 وبقيت 8 للمراجعة. شلون تكتب التقرير؟|100 arrived, 92 accepted, 8 under review. How do you report it?',
'100 مستلمة، 92 مقبولة، 8 معلقة|100 received, 92 accepted, 8 pending',
'100 مقبولة لأن سند التسليم موقّع|100 accepted because delivery was signed',
'سند التسليم يثبت الاستلام. احتفظ برقم الدفعة ومرجع الفحص حتى يمكن تتبع القطع المعلقة دون احتسابها مرتين.|A delivery receipt records arrival. Use batch and inspection references to track outstanding items without double counting.'],
['quality','mg-quality','الجودة والفحص • ITP / WIR / NCR|Quality and inspection records',
'خطة الفحص ITP تحدد المرحلة والمرجع ومعيار القبول والمشاركين. طلب WIR يستدعي الفحص وفق الإجراء. عند عدم المطابقة وثّق الشرط والواقع والدليل وتتبع المعالجة وفق نظام NCR. راجع تعريف نقاط التوقف والشهود بالمشروع.|The ITP defines stage, reference, acceptance criteria and participants. A WIR requests inspection. An NCR records a mismatch against a requirement and tracks disposition. Check local hold and witness rules.',
'نقطة Hold مطلوبة ولا يوجد تحرير موثق. هل يكفي إرسال طلب الفحص؟|A hold point has no documented release. Is the inspection request enough?',
'انتظر التحرير المعتمد قبل تجاوزها|Await authorized release before proceeding',
'تجاوزها بعد إرسال الطلب|Proceed once the request is sent',
'طلب الفحص يثبت الدعوة. التحرير المطلوب يثبت السماح بالتقدم. اربط كل واحد برقم ومرجع منفصل.|An inspection request records notification. The required release records permission to proceed. Track both references.'],
['planning','mg-schedule','التخطيط ونسبة الإنجاز • WBS / Lookahead|Planning and progress',
'قسّم نطاق العمل إلى حزم WBS لها مسؤول ومخرج قابل للقياس. في خطة الأسبوعين اربط كل نشاط بالرسومات والمواد والوصول والفحص السابق. قارن المنجز المقبول بالمخطط باستخدام نفس تاريخ القطع ونفس وحدة القياس.|Break scope into work packages with an owner and measurable output. A two-week lookahead links tasks to drawings, materials, access and prerequisites. Compare accepted work and plan at the same cut-off.',
'الهدف الأسبوعي 50 نقطة، رُكبت 45 وقُبلت 40. ما نسبة تحقيق الهدف على أساس المقبول؟|50 planned, 45 installed and 40 accepted. What share of the target was accepted?',
'80%','90%',
'40 ÷ 50 = 80%. نسبة التركيب 90%. اذكر الخمس بانتظار الفحص منفصلة عن الخمس غير المركبة.|40 ÷ 50 = 80%. Installation reached 90%. Separate the five awaiting acceptance from the five not installed.'],
['report','mg-meetings','التقرير اليومي والتواصل بالإنجليزية|Daily reports and site English',
'ابدأ بالتاريخ والمنطقة والحزمة. سجل الكمية ووحدتها ومرجع الفحص ثم العائق وأثره والإجراء المطلوب والمسؤول والموعد. اجعل طلب القرار في أول سطر من الإيميل وحدد الوثيقة المرفقة.|Start with date, area and package. Record quantity, unit, inspection reference, blocker, impact, action owner and deadline. Lead the email with the decision you need.',
'أي رسالة تمكّن المخطط من متابعة العائق؟|Which message gives the planner an actionable constraint?',
'Tray T4 blocked by missing supports. Procurement to confirm ETA by 14:00.',
'Work delayed. Please act urgently.',
'الرسالة تحدد الجزء المتأثر والسبب والجهة وموعد الرد. ETA هنا وقت الوصول المتوقع. أضف رقم الطلب وأثره على النشاط التالي إذا كانا معلومين.|The message names the affected item, cause, owner and response deadline. ETA means estimated arrival. Add the order reference and downstream impact when known.'],
['interface','mg-scope','حدود المسؤولية والتغييرات • Interface / VO|Discipline interfaces and change control',
'عند نقطة ربط مشتركة حدّد من يورّد ومن يركّب ومن يفحص ومن يقبل. راجع حدود التوريد ورسومات الربط ومصفوفة المسؤوليات. سجّل أي طلب إضافي مع أثره المحتمل على الوقت والكلفة وارفعه للجهة المخولة.|At an interface identify who supplies, installs, tests and accepts. Check battery limits, interface drawings and responsibilities. Route extra work with its potential cost and schedule impact for review.',
'المورّد يورّد الحساس فقط. من ينفذ كابل الإشارة؟|A vendor supplies the sensor only. Who installs its signal cable?',
'راجع مصفوفة النطاق ووثائق الربط وحدّد أي فجوة|Check scope and interface documents for a gap',
'المورّد حكماً لأنه يورّد الحساس|Automatically the sensor vendor',
'وجود العنصرين في حلقة واحدة لا يحدد المسؤولية التعاقدية. اكتب صفاً يبيّن طرفي الكابل والتوريد والتركيب والفحص.|Technical connectivity does not define contractual scope. Record both cable ends, supply, installation and testing ownership.'],
['handover','mg-punch','التسليم من الإنشاء إلى التشغيل • MC / Punch / As-built|Completion and handover',
'تابع كل نظام بحدود واضحة. اربط اكتمال التركيب بسجلات الفحص وقائمة النواقص ورسومات الواقع المنفذ ومحاضر التسليم. راجع تعريف Mechanical Completion وشروط الانتقال إلى الكمشننك ثم قبول التشغيل في إجراءات المشروع.|Define each system boundary. Reconcile installation records, punch items, as-built drawings and handover certificates. Check the project criteria for mechanical completion, commissioning release and operational acceptance.',
'اكتمل التركيب وبقي اختبار مطلوب بلا سجل. شنو تكتب بالتسليم؟|Installation is complete but a mandatory test record is missing. What do you report?',
'التركيب مكتمل ودليل الاختبار معلق مع مسؤول وموعد|Installation complete, test evidence pending with owner and date',
'جاهز للتشغيل لأن التركيب انتهى|Ready to operate because installation is complete',
'غياب السجل لا يثبت نجاح الاختبار أو فشله. افصل حالة التركيب عن قبول الاختبار وإذن التشغيل. سلّم قائمة النواقص وتبعاتها إلى الجهة المخولة.|Missing evidence proves neither pass nor failure. Separate installation, test acceptance and operating authorization. Escalate outstanding items and their impact.']
];
