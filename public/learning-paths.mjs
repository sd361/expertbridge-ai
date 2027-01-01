import {I} from './icons.mjs';
import {disciplines,phases52,workshop} from './project-workshops.mjs';
import {isVisible,effectiveSection,learningSection,menuItems} from './content-structure.mjs';

// Curated views reference the original lesson keys, including all previously saved work.
const ce='construction-electrical-',te='commissioning-electrical-',oe='operation-electrical-';
const ci='construction-instrumentation-',ti='commissioning-instrumentation-',oi='operation-instrumentation-';
const cm='construction-mechanical-',tm='commissioning-mechanical-',om='operation-mechanical-';
const installed=ce+'power-site-',gen=oe+'relay-gen-',pms=oe+'pms-study-',gt=om+'turbines-study-';
const basic={
 electrical:[ce+'power','kit-transformer','kit-breaker'],instrumentation:[ci+'instruments-pid-drawings','lesson-loop-0','lesson-loop-1'],
 mechanical:[cm+'pumps',cm+'compressors'],civil:[installed+'cable-trenches'],piping:[cm+'piping'],process:[oi+'controls-pid-control'],
 quality:[ce+'lab-site-site-quality','mg-documents'],hse:[ci+'controls-sis-ce',installed+'ex-equipment']
};
const design={
 electrical:[ce+'relay-ct-design',ce+'relay-coordination',installed+'power-cable'],instrumentation:[ci+'instruments-pid-drawings',ci+'controls-sis-ce',ci+'valves'],
 mechanical:[cm+'pumps-curve',cm+'compressors'],civil:[installed+'cable-trenches',installed+'tray'],piping:[cm+'piping-site-pipe-supports',cm+'piping-site-flange-joints'],
 process:[ci+'controls',oi+'controls-pid-control'],quality:['mg-pro-requirements','mg-quality'],hse:['mg-risk','mg-pro-moc']
};
const maintenance={
 electrical:['kit-transformer','kit-breaker','kit-motor','kit-cable','kit-ct',oe+'lab'],instrumentation:[ti+'instruments-hart-calibration',ti+'valves-positioner','field-loop'],
 mechanical:['field-pump',om+'compressors-unloader',gt+'performance-maintenance'],civil:[cm+'piping-site-pipe-supports'],piping:[om+'piping',cm+'piping-site-manual-valves'],
 process:[om+'compressors',oi+'controls-pid-control'],quality:['reports','mg-warranty'],hse:[ci+'controls-sis-ce',ci+'controls-site-fire-gas']
};
export const specialistTracks=[
 ['pms-study','نظام إدارة القدرة PMS','Power management system (PMS)','Bolt','operation'],
 ['turbine-study','التوربين الغازي','Gas turbine','Gauge','operation'],
 ['generator-protection','مرحّلات الحماية وحمايات المولد','Protection relays & generator protection','ShieldCheck','operation'],
 ['generators','المولدات وأنظمة الإثارة','Generators and excitation','CircuitBoard','operation',[tm+'turbines-study-generator-interface',pms+'power',pms+'modes',te+'pms-study-sync',pms+'excitation',pms+'underexcitation',pms+'capability',gen+'40',gen+'24',gen+'25']],
 ['automation','الأتمتة · PLC وDCS وSCADA','Automation · PLC, DCS and SCADA','SlidersHorizontal','construction',[ci+'instruments-pid-drawings',ci+'controls',ci+'controls-site-dcs-plc-cabinets',ti+'loops-loop-evidence',oi+'controls-pid-control',ci+'controls-sis-ce',te+'pms-study-automation','practice-logic']],
 ['networks','الاتصالات الصناعية وRTU','Industrial communication and RTU','Cable','construction',[ce+'pms-architecture',ce+'pms-site-pms-fit',te+'pms-study-automation',te+'pms-command-evidence',gen+'digsi',oe+'pms-reserve','field-logic']],
 ['power','أنظمة ودراسات القدرة','Power systems and studies','ChartNoAxesCombined','operation',[ce+'power',pms+'power',pms+'modes',te+'pms-study-sync',ce+'relay-coordination',pms+'fault-support',pms+'capability',te+'pms-study-test-studies']],
 ['rotating','المعدّات الدوّارة','Rotating equipment','RefreshCw','construction',[cm+'pumps-curve',cm+'pumps-site-pump-fit',tm+'pumps',om+'pumps','practice-pump',cm+'compressors-site-compressor-fit',tm+'compressors',om+'compressors-unloader','field-pump']],
 ['project-controls','التخطيط وضبط المشاريع','Project controls','CalendarDays','management',['mg-scope','mg-schedule','mg-pro-cpm','mg-pro-logic','mg-pro-baseline','mg-pro-p6','mg-pro-progress-curve','mg-earned','mg-earned-evm-analysis','mg-pro-forecast-eac','mg-pro-recovery']],
 ['contracts','العقود والمشتريات','Contracts and procurement','BriefcaseBusiness','management',['mg-types','mg-pro-contract-architecture','mg-pro-procurement-plan','mg-rfq','mg-pro-tbe','mg-pro-cbe','mg-award','mg-pro-obligations','mg-change','mg-pro-claim-entitlement','mg-close']]
];
export const lifeStages=[['التصميم','Design'],['الاختيار','Selection'],['الاستلام','Receipt'],['التنصيب','Installation'],['الفحص','Testing'],['التشغيل','Operation'],['الصيانة','Maintenance'],['الأعطال','Fault analysis']];
// Each row follows the same eight stages. An empty role is never auto-filled
// with an unrelated topic if the owner retires a lesson.
export const assets52=[
 ['transformer','محوّل القدرة','Power transformer','Bolt',['@design/electrical','@equipment/transformer-selection',installed+'transformer',installed+'earthing','kit-transformer-0','@operation/electrical','@maintenance/electrical','@equipment/transformer-fault'],
 'الطلب الظاهري|الجهد ومجموعة التوصيل|هوية الملحقات|الربط الأرضي|نسبة التحويل|الحمل والتيار|الزيت والتبريد|تحليل فصل 87T','Apparent demand|Voltage and vector group|Accessory records|Earthing|Turns ratio|Load and current|Oil and cooling|87T trip review'],
 ['breaker','القاطع الكهربائي','Circuit breaker','CircuitBoard',[ce+'relay-coordination','@equipment/breaker-selection',installed+'switchgear','@equipment/breaker-install','kit-breaker-1','kit-breaker-2','kit-breaker-3',gen+'50bf'],
 'التنسيق|بيانات القاطع|مطابقة الخلية|الدوائر الثانوية|مقاومة التلامس|حركة القاطع|دائرة الفصل|فشل القاطع','Coordination|Breaker data|Cubicle match|Secondary circuits|Contact resistance|Breaker travel|Trip circuit|Breaker failure'],
 ['motor','المحرك الكهربائي','Electric motor','Gauge',[ce+'power','@equipment/motor-selection',installed+'motor',installed+'terminations','kit-motor-0','@equipment/motor-operation','@equipment/motor-maintenance','@equipment/motor-fault'],
 'مسار المغذّي|بطاقة المحرك|صندوق الأطراف|النهايات|العزل|سجل التحميل|متابعة الاهتزاز|تيارات الأطوار','Feeder route|Nameplate|Terminal box|Terminations|Insulation|Load log|Vibration trend|Phase currents'],
 ['cable','كيبل القدرة','Power cable','Cable',[installed+'cable-trenches','@equipment/cable-selection',installed+'power-cable',installed+'glands','kit-cable-0','@equipment/cable-operation','kit-cable-1','kit-cable-3'],
 'المسار|مواصفات الكيبل|البكرة|الكلاندات|استمرارية الموصل|التحميل|حالة العزل|خلط النهايات','Routing|Cable specification|Drum records|Glands|Continuity|Loading|Insulation|End mismatch'],
 ['ct','محولة التيار CT','Current transformer','ChartNoAxesCombined',[ce+'relay-ct-design','@equipment/ct-selection','kit-ct-3',ce+'relay-site-ct-vt-install','kit-ct-1','kit-ct-0',gen+'testing',te+'relay-differential'],
 'الدقة والتشبّع|وظيفة القلب|هوية القلب|تطابق المخطط|القطبية|قراءة التيار|اختبارات الحماية|التيار التفاضلي','Accuracy and saturation|Core function|Core ID|Drawing match|Polarity|Current reading|Protection tests|Differential current'],
 ['pump','المضخة','Pump','RefreshCw',['@design/mechanical','@equipment/pump-selection',cm+'pumps-site-pump-fit','@construction/mechanical',tm+'pumps',om+'pumps','@maintenance/mechanical','field-pump'],
 'نقطة العمل|منحنى المضخة|مستندات المعدّة|المحاذاة|سجل الفحص|الأداء|الاتجاهات|تحليل العطل','Duty point|Pump curve|Equipment records|Alignment|Test log|Performance|Trends|Fault investigation'],
 ['compressor','الضاغط','Compressor','Gauge',['@equipment/compressor-design','@equipment/compressor-selection','@construction/quality',cm+'compressors-site-compressor-fit',tm+'compressors',om+'compressors','@operation/mechanical',om+'compressors-unloader'],
 'التدفق التصميمي|القدرة النوعية|وثائق القبول|حالة الحفظ|الجاهزية|التحميل|مراقبة الأداء|خلل التفريغ','Design flow|Specific power|Acceptance records|Preservation|Readiness|Loading|Performance monitoring|Unloader fault'],
 ['valve','صمام التحكّم','Control valve','SlidersHorizontal',[ci+'instruments-pid-drawings','@equipment/valve-selection','@construction/instrumentation',ci+'valves-site-control-valve-fit',ti+'valves-positioner',oi+'valves','@equipment/valve-maintenance','@operation/instrumentation'],
 'رموز الصمام|نوع المشغل|هوية الأطراف|اتجاه السريان|محدّد الموضع|الاستجابة|فرق الموضع|فقدان التأكيد','Valve symbols|Actuator type|Terminal identity|Flow direction|Positioner|Response|Travel deviation|Missing feedback']
];
export const virtualStages=['fundamentals','design','maintenance'];
const isPhase=id=>phases52.slice(0,6).some(x=>x[0]===id);
const classify=m=>{
 const k=m.edited?.base||m.id;
 if(/site-site-quality|site-test-tools|acceptance-evidence/.test(k))return 'quality';
 if(/cable-trenches/.test(k))return 'civil';
 if(/-piping/.test(k))return 'piping';
 if(/fire-gas|sis-ce|ex-equipment/.test(k))return 'hse';
 if(/-pid-control|conventional-combustion/.test(k))return 'process';
 return k.split('-')[1];
};
export function learningPaths({t,esc,link,btn,topics,layout,state,standalone,missing,owner,saveReview,nativeIds}){
 const text=x=>t(x[1],x[2]),arrow=()=>I(t('ChevronLeft','ChevronRight'),17);
 const label=(n)=>String(n).padStart(2,'0');
 const all=()=>{const d=layout();return topics().filter(m=>isVisible(effectiveSection(m,d),d))};
 const index=()=>new Map(all().map(m=>[m.id,m]));
 const header=(heading,desc='',up='academy',back=t('الأكاديمية','Academy'))=>`<header class="ea-heading">${up?link(up,back,'','bare'):''}<h1>${esc(heading)}</h1>${desc?`<p>${desc}</p>`:''}</header>`;
 const tile=(url,title,desc,icon,num='')=>`<a href="#${url}" class="ea-tile"><span class="ea-icon">${I(icon,23)}</span><span>${num?`<small dir="ltr">${num}</small>`:''}<strong>${esc(title)}</strong>${desc?`<small>${esc(desc)}</small>`:''}</span>${arrow()}</a>`;
 const row=(id,title,subtitle,num,passed=false,edited=false,aliases='')=>`<a class="ea-node" href="#${id}" ${aliases?`data-keywords="${esc(aliases)}"`:''} ${edited?'data-edited':''}><b>${passed?I('CircleCheck',19):label(num)}</b><span><strong>${esc(title)}</strong>${subtitle?`<small>${esc(subtitle)}</small>`:''}</span>${arrow()}</a>`;
 const getPhases=()=>{const d=layout(),names=menuItems(d,t);return phases52.filter(([id])=>virtualStages.includes(id)||isVisible(id,d)).map(x=>[x[0],names.find(m=>m.id===x[0])?.name||text(x),x[3]])};
 const idsFor=x=>x[5]||nativeIds(x[0]);
 const tracks=(by=index())=>specialistTracks.filter(x=>isVisible(x[4],layout())&&idsFor(x).some(key=>by.has(key)));
 const trackURL=x=>x[5]?'specialty/'+x[0]:'roadmaps/'+x[0];
 function overview(){
  const d=layout(),items=menuItems(d,t),custom=items.filter(x=>!x.builtin&&!x.parent&&isVisible(x.id,d));
  const more=items.filter(x=>x.builtin&&!phases52.some(([k])=>x.id===k)&&isVisible(x.id,d));
  const pathSub=[t('الرسومات والقياس والسلامة','Drawings, measurements and safety'),t('الحسابات واختيار المعدات','Calculations and selection'),t('الاستلام والتنصيب والجودة','Receiving, installation and quality'),t('الاختبارات والقبول','Testing and acceptance'),t('مراقبة الأداء والحالات الطارئة','Performance and disturbances'),t('الوقائية والتنبؤية وتشخيص الأعطال','Preventive, predictive and fault analysis'),t('التخطيط والمشتريات وضبط الكلفة','Planning, procurement and cost control')];
  return `<div class="studio ea" id="path-content">${header(d.heading||t('الأكاديمية الهندسية','Engineering academy'),t('اتبع مراحل المشروع بالترتيب أو انتقل مباشرةً إلى تخصّص أو معدّة.','Follow the project stages or go directly to a specialty or equipment item.'),'')}
   <nav class="ea-actions">${link('roadmaps/ready',t('أساسيات الموقع','Site essentials'),'GraduationCap','btn')}${link('roadmaps',t('فهرس المواضيع','Topic index'),'LibraryBig','btn soft')}${btn('studio-search',t('بحث','Search'),'Search','bare')}${owner()?link('content-manager',t('إدارة المحتوى','Manage content'),'ListChecks','bare'):''}</nav>
   <h2>${t('مراحل المشروع','Project stages')}</h2><div class="ea-grid ea-phases">${getPhases().map(([k,s,i])=>{const n=phases52.findIndex(x=>x[0]===k);return tile('roadmaps/path-'+k,s,pathSub[n],i,label(n+1))}).join('')}${custom.map(x=>tile('roadmaps/path-'+x.id,x.name,'','BookOpen')).join('')}</div>
   <div class="ea-title"><h2>${t('المسارات التخصصية','Specialist paths')}</h2>${link('specialty',t('عرض الكل','View all'),'','bare')}</div>
   <div class="ea-grid">${tracks().slice(0,2).map(x=>tile(trackURL(x),text(x),t('تخصص اختياري','Optional track'),x[3])).join('')}</div>
   <div class="ea-actions">${link('equipment',t('دورة حياة المعدّات','Equipment lifecycle'),'CircuitBoard','btn soft')}${link('career',t('الاستعداد المهني','Career readiness'),'Target','bare')}${link('roadmaps/skills',t('تقييم المهارات','Skills assessment'),'ListChecks','bare')}</div>
   <details class="ea-extra"><summary>${t('المكتبة والأنشطة الإضافية','Library and more activities')}</summary><div class="ea-grid">${more.map(x=>tile('roadmaps/path-'+x.id,x.name,'','LibraryBig')).join('')}${standalone?'':tile('resources',t('الموارد التعليمية','Learning resources'),'','BookOpen')}</div></details></div><div id="path-results" hidden></div>`;
 }


 const phaseVisible=id=>isPhase(id)&&(virtualStages.includes(id)||isVisible(id,layout()));
 const caseVisible=id=>id==='equipment'?isVisible(id,layout()):phaseVisible(id);
 const assetCases=()=>!caseVisible('equipment')?[]:assets52.flatMap(asset=>asset[4].flatMap((token,i)=>{
  if(!token.startsWith('@equipment/'))return [];
  const key=token.split('/')[1];
  return [{asset,i,key,item:workshop('equipment',key,t),route:'case/equipment/'+key}];
 }));
 const chapter=(phase,area)=>'case/'+phase+'/'+area;
 function phasePage(id){
  if(!phaseVisible(id))return missing();
  const d=layout(),items=menuItems(d,t),p=getPhases().find(x=>x[0]===id);
  const by=index(),curated=({fundamentals:basic,design,maintenance})[id];
  const rows=learningSection(id,topics(),d),manual=d.orders[id]?.length;
  const children=items.filter(x=>x.parent===id&&isVisible(x.id,d));
  const lessons=list=>list.map((m,i)=>row('roadmap/'+m.id,m.title,m.constructionGuide?t('دليل الموقع','Site guide'):'',i+1,state(m).passed,m.edited)).join('');
  const selected=new Set();let total=0;
  const groups=disciplines.map(([k,ar,en,ic],i)=>{
   const w=workshop(id,k,t);
   const ms=curated?curated[k].map(a=>by.get(a)).filter(Boolean):manual?[]:rows.filter(m=>classify(m)===k);
   total+=ms.length+1;ms.forEach(m=>selected.add(m.id));
   return `<details class="st-lane ea-lane"><summary><strong>${I(ic,20)} ${t(ar,en)}</strong><small>${ms.length+1}</small></summary>
    ${row(chapter(id,k),w.title,t('حالة تطبيقية','Case study'),1,!!state(w).count,false,[ar,en,workshop(id,k,a=>a).title,workshop(id,k,(a,b)=>b).title].join(' '))}
    ${ms.map((m,j)=>row('roadmap/'+m.id,m.title,m.constructionGuide?t('دليل الموقع','Site guide'):'',j+2,state(m).passed,m.edited)).join('')}</details>`;
  }).join('');
  const extra=rows.filter(m=>!selected.has(m.id));
  const pass=disciplines.filter(([k])=>state(workshop(id,k,t)).count).length;
  total+=extra.length;
  return `<article class="studio ea study-path st-path">${header(p[1],t('اختر فرعاً لتفتح حالته العملية والدروس المرتبطة به.','Open a discipline for its case study and related lessons.'))}
    <div class="ea-actions">${owner()?link('content-manager',t('إدارة الأقسام والمواضيع','Manage sections & topics'),'ListChecks','btn soft'):''}${children.map(x=>link('roadmaps/path-'+x.id,esc(x.name),'','btn soft')).join('')}${id==='fundamentals'?link('roadmaps/ready',t('قبل دخول المشروع','Project readiness'),'BookOpen','btn soft'):''}</div>
    <div class="ea-score"><progress max="8" value="${pass}" aria-label="${t('الحالات المراجعة','Cases reviewed')}"></progress><span>${t('حالات تمت مراجعتها','Cases reviewed')} <bdi>${pass} / 8</bdi></span></div>
    <div class="st-filter"><input type="search" id="studio-filter" maxlength="100" placeholder="${t('ابحث داخل القسم','Find a topic in this subject')}" aria-label="${t('ابحث داخل القسم','Filter subjects')}"><small id="studio-count" role="status">${total} ${t('موضوع','topics')}</small></div>
    <section class="st-lanes ${id==='construction'?'construction-index':''}">${extra.length?`<details class="st-lane ea-lane" open><summary><strong>${t('مواضيع القسم','Section topics')}</strong><small>${extra.length}</small></summary>${lessons(extra)}</details>`:''}${groups}</section>
    <div class="ea-actions">${id==='operation'?link('roadmaps/generator-protection',t('حمايات المولد','Generator protection'),'ShieldCheck','bare'):''}${link('equipment',t('تتبّع معدّة','Explore equipment'),'CircuitBoard','bare')}${link('specialty',t('المسارات التخصصية','Specialist paths'),'GraduationCap','bare')}</div></article>`;
 }
 function session(id,k,origin){
  if(!caseVisible(id))return missing();
  const item=workshop(id,k,t);if(!item)return missing();
  const via=id==='equipment'?null:trail(origin,'@'+id+'/'+k),reviewed=!!state(item).count;
  let caption,up,upTitle,follow='';
  if(id==='equipment'){
   const found=assetCases().find(x=>x.key===k);if(!found)return missing();
   const {asset,i}=found;
   up='equipment/'+asset[0];upTitle=text(asset);caption=upTitle+' · '+t(...lifeStages[i]);
   const lesson=index().get(item.related);
   if(lesson)follow=link('roadmap/'+lesson.id,t('درس مرتبط · ','Related lesson · ')+esc(lesson.title),'BookOpen','btn soft');
  }else{
   const sequence=getPhases().filter(x=>isPhase(x[0])),pos=sequence.findIndex(x=>x[0]===id),next=sequence[pos+1];
   upTitle=sequence[pos][1];up='roadmaps/path-'+id;caption=upTitle+' · '+text(disciplines.find(x=>x[0]===k));
   if(next)follow=link(chapter(next[0],k),t('نفس التخصص في ','Same discipline in ')+esc(next[1]),'BookOpen','btn soft');
  }
  return `<article class="studio ea ea-case">${header(item.title,esc(caption),via?.route||up,esc(via?.title||upTitle))}
   <section class="ea-paper"><small>${t('حالة تدريبية افتراضية','Fictional case study')}</small><h2>${item.question}</h2>
   <p>${t('قبل كشف الإجابة، حدّد المشاهدة والدليل الناقص وما تكتبه في تقريرك.','Before revealing the reasoning, identify the observation, missing evidence and what you would record.')}</p>
   <details ${reviewed?'open':''}><summary>${t('قارن تحليلك بالشرح','Compare your analysis')}</summary><p>${item.reason}</p>
    <a class="ea-source" target="_blank" rel="noopener noreferrer" href="${esc(item.source[1])}"><bdi>${item.source[0]}</bdi> ↗</a>
    <div class="ea-actions">${btn('ea-review',reviewed?t('تمت المراجعة · تراجع','Reviewed · undo'):t('سجّل مراجعتي','Mark reviewed'),reviewed?'CircleCheck':'Check','btn',id+'/'+k)}</div></details></section>
   <p class="ea-hint">${t('للتدريب فقط. القرارات الميدانية تتبع إجراءات الموقع والجهة المخوّلة.','Training only. Field decisions require approved site procedures and authorization.')}</p>
   <div class="ea-actions">${follow}${!standalone?link('experts',t('تواصل مع خبير','Contact an expert'),'UsersRound','bare'):''}</div></article>`;
 }
 function mark(id){
  const [p,k]=id.split('/'),item=workshop(p,k,t);
  if(item&&caseVisible(p))saveReview(item);
 }
 function trackPage(id){
  const by=index(),options=tracks(by);
  if(!id)return `<article class="studio ea">${header(t('المسارات التخصصية','Specialist paths'),t('اختر ما يناسب محطتك أو هدفك المهني. إنجاز الدرس يُحتسب في كل مسار يستخدمه.','Choose a plant system or career goal. Completed lessons count wherever they appear.'))}<div class="ea-grid">${options.map(x=>{
   const list=idsFor(x).map(id=>by.get(id)).filter(Boolean),desc=list.filter(m=>state(m).passed).length+' / '+list.length+' '+t('مكتمل','completed');
   return tile(trackURL(x),text(x),desc,x[3]);
  }).join('')}</div></article>`;
  const p=options.find(x=>x[0]===id);if(!p?.[5])return missing();
  const list=idsFor(p).map(k=>by.get(k)).filter(Boolean);
  if(!list.length)return missing();
  const next=list.find(m=>!state(m).passed),done=list.filter(m=>state(m).passed).length;
  return `<article class="studio ea">${header(text(p),t('ابدأ بالمفاهيم ثم طبّق ما تعلّمته واختبر فهمك.','Start with the concepts, work through the cases and check your understanding.'),'specialty',t('المسارات التخصصية','Specialist paths'))}
   <div class="ea-score"><progress max="${list.length}" value="${done}" aria-label="${esc(text(p))}"></progress><bdi>${done} / ${list.length}</bdi>${next?link('roadmap/'+next.id,done?t('تابع','Continue'):t('ابدأ','Start'),'CirclePlay','btn'):I('CircleCheck',20)}</div>
   <section class="ea-list">${list.map((m,i)=>row('roadmap/'+m.id,m.title,'',i+1,state(m).passed)).join('')}</section>
   <div class="ea-actions">${id==='project-controls'?link('roadmaps/management-evm',t('مسار القيمة المكتسبة المتقدم','Advanced earned value'),'ChartNoAxesCombined','btn soft'):''}${id==='contracts'?link('roadmaps/path-management',t('أكاديمية الإدارة والعقود','Management & contracts'),'BriefcaseBusiness','btn soft'):''}${link('workspace',t('المختبر','Laboratory'),'Gauge','bare')}</div></article>`;
 }
 function assetPage(id){
  const by=index();
  if(!id)return `<article class="studio ea">${header(t('دورة حياة المعدّات','Equipment lifecycle'),t('تتبّع معدّة واحدة عبر ثماني محطات، من فكرة التصميم إلى تحليل العطل.','Follow an asset through eight stages from design to fault analysis.'))}<div class="ea-grid">${assets52.map(x=>tile('equipment/'+x[0],text(x),t(x[2],x[1]),x[3])).join('')}</div></article>`;
  const a=assets52.find(x=>x[0]===id);if(!a)return missing();
  const focus=t(a[5],a[6]).split('|');
  const rows=a[4].map((key,i)=>{
   const [stage,k]=key.slice(1).split('/'),w=key.startsWith('@')&&caseVisible(stage)?workshop(stage,k,t):null;
   const m=w||by.get(key);if(!m)return '';
   return row(w?chapter(stage,k):'roadmap/'+key,t(...lifeStages[i])+' · '+focus[i],m.title,i+1,w?!!state(m).count:state(m).passed,m.edited);
  }).join('');
  if(!rows)return missing();
  return `<article class="studio ea">${header(text(a),t('افتح أي مرحلة. علامات الإنجاز مشتركة مع الدروس الأصلية.','Open any stage. Progress stays with the original lesson.'),'equipment',t('كل المعدّات','All equipment'))}
    <section class="ea-list">${rows}</section><div class="ea-actions">${by.has('kit-'+id)?link('roadmap/kit-'+id,t('فحوصات المعدّة','Equipment tests'),'ListChecks','btn soft'):''}${link('fieldwise',t('تقرير فحص','Inspection report'),'ClipboardList','bare')}</div></article>`;
 }
 function trail(hash,id){
  if(!hash||!/^(equipment|specialty|roadmaps)\/[a-z0-9-]+$/.test(hash))return null;
  const [page,x]=hash.split('/');
  const item=page==='equipment'?assets52.find(a=>a[0]===x):page==='specialty'?tracks().find(a=>a[0]===x):null;
  if(item){
   const ids=page==='equipment'?item[4]:idsFor(item),pos=ids.indexOf(id);
   if(pos>=0)return {route:hash,title:text(item),ids,pos};
   if(page==='equipment'&&(id==='kit-'+x||assetCases().some(c=>c.asset[0]===x&&c.item.related===id)))return {route:hash,title:text(item)};
  }
  if(page==='roadmaps'&&x?.startsWith('path-')){
   const stage=getPhases().find(a=>a[0]===x.slice(5));
   if(stage)return {route:hash,title:stage[1]};
  }
  return null;
 }
 function progressPanel(){
  const lessons=all(),done=lessons.filter(m=>state(m).passed).length;
  const cases=getPhases().filter(([p])=>isPhase(p)).flatMap(([p])=>disciplines.map(([k])=>({item:workshop(p,k,t),route:chapter(p,k)})));
  cases.push(...assetCases());
  const reviews=cases.filter(x=>state(x.item).count).sort((a,b)=>state(b.item).updated-state(a.item).updated);
  const meter=(dest,label,n,total)=>`<a class="ea-meter" href="#${dest}"><span>${label}</span><bdi>${n} / ${total}</bdi><progress aria-label="${label}" value="${n}" max="${total||1}"></progress></a>`;
  return `<section class="ea ea-progress"><h2>${t('تقدّمي في الأكاديمية','Academy progress')}</h2>
   <div class="ea-grid">${meter('saved',t('مواضيع أتممت اختبارها','Topics passed'),done,lessons.length)}${meter('academy',t('حالات راجعتها','Cases reviewed'),reviews.length,cases.length)}</div>
   ${reviews.length?link(reviews[0].route,t('آخر حالة راجعتها · ','Last case reviewed · ')+reviews[0].item.title,'BookOpen','bare'):''}</section>`;
 }
 function findEntries(){
  return [...getPhases().filter(([k])=>virtualStages.includes(k)).map(([k,title,icon])=>['roadmaps/path-'+k,title,k,icon]),
    ...tracks().filter(x=>x[5]).map(x=>[trackURL(x),text(x),x[1]+' '+x[2],x[3]]),
    ...assetCases().map(({asset,key,item,route})=>[route,item.title,[asset[1],asset[2],key,workshop('equipment',key,(ar,en)=>t(en,ar)).title].join(' '),asset[3]]),
    ...assets52.map(x=>['equipment/'+x[0],text(x),x[1]+' '+x[2],x[3]]),
    ...getPhases().filter(([k])=>isPhase(k)).flatMap(([p,name])=>disciplines.map(d=>{
     const w=workshop(p,d[0],t);return [chapter(p,d[0]),w.title,[name,d[1],d[2],workshop(p,d[0],(a,b)=>b).title,workshop(p,d[0],a=>a).title].join(' '),d[3]]
    }))];
 }
 return {overview,progressPanel,phasePage,session,mark,trackPage,assetPage,trail,findEntries};
}
