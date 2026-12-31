import {matchTopics} from './project-course.mjs';
import {notes,searchNotes} from './academy.mjs';
import {I} from './icons.mjs';
import {symbol} from './plant-art.mjs';
import {phases,departments,branches,section,fromPath,isPhase,department,searchSections,stageAsk} from './phases.mjs';
import {equipment,kitFor,matchingKit} from './fieldwise/equipment.mjs';
import {findArea} from './practice.mjs';

// Task-specific tools are offered only where the calculator actually fits the topic.
const tools={
 relay:['protection','مقارنة تيار الريليه','Compare relay current'],
 pms:['logic','تحليل إشارة الغلق','Review close feedback'],
 power:['power','حساب طاقة الوردية','Calculate shift energy'],
 instruments:['loop','تحويل إشارة الضغط','Scale a pressure signal'],
 loops:['commission','مطابقة المخطط مع سجل الربط','Compare connection records'],
 controls:['logic','مراجعة إشارات التحكّم','Review command signals'],
 pumps:['pump','مقارنة ضغط المضخة','Compare pump pressures'],
 turbines:['power','قراءة سجل الأحمال','Read the load log']
};
export function directory({t,tr,btn,link,english}){
 const arrow=()=>I(t('ChevronLeft','ChevronRight'),19);
 const labels=(obj,css='')=>`<span class="dual ${css}"><b>${tr(obj.name)}</b>${english()?'':`<small dir="ltr">${obj.name[1]}</small>`}</span>`;
 const tab=(on)=>on?' aria-current="page"':'';
 const homeRoute=(p,d)=>'stage/'+p.id+'/'+d.id;
 const discLabel=d=>tr(d.name);
 function strip(){
  return `<div class="phase-links" aria-label="${t('مراحل المشروع','Project phases')}">
    <a href="#home">${I('House',18)} ${t('الأقسام','Sections')}</a>${phases.map((p,i)=>`<a href="#stage/${p.id}"><span>0${i+1}</span>${tr(p.name)}</a>`).join('')}
  </div>`;
 }
 function nav(phase,dept){
  const idx=phases.indexOf(phase);
  const names=['مرحلة الإنشاء','التشغيل التجريبي','مرحلة التشغيل'];
  return `<section class="project-hero">
   <div class="hero-body">
    <div class="phase-overline" dir="ltr"><i></i>0${idx+1} &nbsp; / &nbsp; 03 &nbsp; · &nbsp; ${t(phase.name[1].toUpperCase(),'PROJECT PHASES')}</div>
    <h1>${t(names[idx],phase.name[1])}</h1><p>${tr(phase.focus)}</p>
   </div>
   <div class="phase-tabs" aria-label="${t('اختر المرحلة','Choose a phase')}">${phases.map((p,i)=>`<a href="#${homeRoute(p,dept)}" class="phase-tile"${tab(p===phase)}><span>0${i+1}</span>${tr(p.name)}</a>`).join('')}</div>
   </section>
   <div class="dept-selector"><h2>${t('التخصصات الهندسية','Engineering disciplines')}</h2>
    <div class="dept-links" aria-label="${t('التخصص','Discipline')}">${departments.map(d=>`<a href="#${homeRoute(phase,d)}"${tab(d===dept)}>${symbol(d.icon,20)}<span>${discLabel(d)}</span></a>`).join('')}</div>
   </div>`;
 }
 function card(s,search=false,match){
  const b=s.branch,kit=b.id==='lab'?match:null;
  return `<a class="topic-link" href="#${search?'roadmap/'+(kit?'kit-'+kit.id:s.path.replaceAll('/','-')):'stage/'+s.path}">
  <span class="topic-symbol sym-${b.icon}">${symbol(b.icon,30)}</span>
  <span class="topic-desc">${search?`<small>${tr(s.phase.name)} · ${tr(s.dept.name)}</small>`:''}
  <span class="topic-name"><strong>${tr(kit?.name||b.name)}</strong>${english()?'':`<span dir="ltr">${(kit||b).name[1]}</span>`}</span>
  <span class="topic-goal">${kit?tr(b.name):tr(s.summary)}</span></span><i>${arrow()}</i></a>`;
 }
 function quick(){
  return `<div class="entry-pair">
    <a href="#roadmaps"><span class="entry-icon">${I('ListChecks',25)}</span><div><strong>${t('خرائط التعلّم','Learning roadmaps')}</strong><small>${t('المهارات والتقييم والمراجعة','Skills, assessment and review')}</small></div>${arrow()}</a>
    <a href="#library"><span class="entry-icon">${I('LibraryBig',25)}</span><div><strong>${t('مكتبة التمارين','Practice library')}</strong><small>${t('مسائل هندسية بأرقام افتراضية','Original engineering exercises')}</small></div>${arrow()}</a>
  </div>`;
 }
 function searchBox(){
  const label=t('ابحث عن معدّة، موضوع أو عقد','Find equipment, topics or contracts');
  return `<label class="topic-search global-search">${I('Search',20)}<input type="search" id="section-search" dir="${t('rtl','ltr')}" autocomplete="off" maxlength="70" aria-label="${label}" placeholder="${label}"></label>`;
 }
 function landing(phaseId='construction',deptId='electrical'){
  const phase=isPhase(phaseId),dept=department(deptId);
  if(!phase||!dept)return missing();
  return `<div class="directory portal">
   <div id="path-content">
    <nav class="rd-start" aria-label="${t('مسار المشروع','Project path')}">
    <a href="#roadmaps/ready">${I('ListChecks',25)}<span><strong>${t('قبل دخول المشروع','Project readiness')}</strong><small>${t('ابدأ من هنا · 12 موقفاً من أول أسبوع','Start here · 12 first-week scenarios')}</small></span>${arrow()}</a>
    <a href="#management">${I('BriefcaseBusiness',24)}<span><strong>${t('الإدارة والعقود','Management & contracts')}</strong><small>${t('النطاق والمشتريات والتغييرات','Scope, procurement and changes')}</small></span>${arrow()}</a>
    </nav>
    ${nav(phase,dept)}
    <div class="topic-grid">${branches[dept.id].filter(b=>b.id!=='pms').map(b=>card(section(phase.id,dept.id,b.id))).join('')}</div>
    ${dept.id==='electrical'?`<aside class="st-shortcuts">${link('roadmaps/pms-study',t('مسار PMS الاختياري','Optional PMS path'),'Bolt','btn soft')}${link('stage/'+phase.id+'/electrical/pms',t('تطبيق PMS لهذه المرحلة','PMS activity for this phase'),'','bare')}</aside>`:''}
   </div>
   <div id="path-results" hidden></div>
   ${quick()}
  </div>`;
 }
 function search(el){
  const q=el.value.trim(),box=document.getElementById('path-results');
  if(!box)return;
  document.getElementById('path-content').hidden=!!q;
  box.hidden=!q;
  if(!q){box.innerHTML='';return}
  const rows=searchSections(q),match=matchingKit(q),admin=matchTopics(q),lib=searchNotes(q);
  const count=rows.length+admin.length+lib.length;
  const results=(list,to,title)=>list.length?`<section class="track-panel"><h3>${title}</h3>${list.map(x=>`<a class="mg-row" href="#roadmap/${to==='management'?'mg':'note'}-${x.id}">${tr(x.name)}${arrow()}</a>`).join('')}</section>`:'';
  box.innerHTML=`<div class="row search-meta"><b role="status">${count?t('نتائج البحث','Matches')+' · '+count:t('لا توجد نتيجة. جرّب ريليه أو مطالبة.','No matches. Try relay or claim.')}</b>${btn('clear-search',t('كل الأقسام','All sections'),'X','bare')}</div>
  <div class="stack">${results(admin,'management',t('الإدارة والعقود','Management & contracts'))}${results(lib,'library',t('مكتبة التمارين','Practice library'))}
  <div class="topic-grid">${rows.map(s=>card(s,true,match)).join('')}</div></div>`;
 }
 function missing(){return `<div class="panel empty center"><h2>${t('هذا الفرع غير موجود','Section unavailable')}</h2>${link('home',t('العودة للأقسام','All sections'),'House')}</div>`}
 function testLab(s,kit){
  const url='stage/'+s.path+'/';
  return `<section class="panel kit-box"><h2>${t('اختَر المعدّة','Select equipment')}</h2>
    <div class="kit-options">${equipment.map(k=>`<a href="#${url+k.id}"${tab(k===kit)}>${tr(k.name)}</a>`).join('')}</div>
    <div class="kit-title">${labels(kit)}<small>${t('بنود السجل','Record fields')}</small></div>
    <div class="kit-list">${kit.tests.map(([ar,en,unit],i)=>`<a class="rm-test" href="#roadmap/kit-${kit.id}-${i}">${I('ListChecks',17)}${t(ar,en)}<bdi>${unit}</bdi>${arrow()}</a>`).join('')}</div>
    <div class="actions">${link('roadmap/kit-'+kit.id,t('خريطة المعدة','Equipment roadmap'),'ListChecks','btn soft')}${btn('fw-template',t('فتح استمارة الفحص','Open test form'),'Plus','btn',s.path+':'+kit.id)}
    ${link('reports',t('تقاريري','My reports'),'ClipboardList','bare')}</div>
    <p>${t('دوّن النتائج من تقرير معتمد. تگدر تسأل خبير عن كل بند من الاستمارة.','Transcribe results from an approved report. Each field includes an option to ask a mentor.')}</p>
   </section>`;
 }
 function scenario(s){
  const choices=[s.yes,s.no];
  if(s.correctIndex)choices.reverse();
  return `<section class="panel question-box">
   <div class="row"><h2>${t('حالة تدريبية','Practice case')}</h2><span class="tag">${t('بيانات افتراضية','Simulated data')}</span></div>
   <div class="sample-log" dir="ltr"><b>${s.source.replaceAll('&','&amp;')}</b>
    <div>${s.record.split('    |    ').map(str=>`<span>${str}</span>`).join('')}</div>
   </div>
   <h3>${tr(s.question)}</h3><div class="choices">${choices.map((option,i)=>btn('section-answer',tr(option),'','option',s.path+':'+i)).join('')}</div>
   <div class="section-result" role="status"></div>
   <p class="hint">${t('للتدريب على قراءة السجلات فقط. ما يحدد صلاحية المعدّة للتشغيل.','For reading practice only. This does not establish fitness for operation.')}</p>
  </section>`;
 }
 function answer(value,el){
  const [path,idx]=value.split(':'),s=fromPath(path);
  if(!s||!['0','1'].includes(idx))return;
  const box=el.closest('.question-box'),ok=Number(idx)===s.correctIndex;
  for(const choice of box.querySelectorAll('.choices button'))choice.setAttribute('aria-pressed',String(choice===el));
  box.querySelector('.section-result').innerHTML=`<div class="explain ${ok?'correct':''}"><b>${ok?t('إجابة صحيحة','Correct'):t('راجع السجل وجرّب من جديد','Review the log and try again')}</b>${tr(s.why)}</div>`;
 }
 function detail(phase,dept,id,asset){
  const s=section(phase,dept,id);
  if(!s)return missing();
  const lab=id==='lab',kit=lab?kitFor(asset||'breaker'):null;
  if((lab&&!kit)||(!lab&&asset!==undefined))return missing();
  const tool=tools[id],linkTool=tool?link('field/'+tool[0],t(tool[1],tool[2]),'Gauge','btn soft'):'';
  const ref=scope=>'stage/'+scope.path+(kit?'/'+kit.id:'');
  const area=findArea(s.area),labCase=['relay','power','pms','controls','pumps','instruments','loops','turbines'].includes(id);
  return `<div class="directory detail">
   <div class="breadcrumbs">${link('home',t('الأقسام','Sections'),'House','bare')}${arrow()}${link('stage/'+phase,tr(s.phase.name),'','bare')}${arrow()}${link(homeRoute(s.phase,s.dept),tr(s.dept.name),'','bare')}</div>
   <div class="detail-top"><div class="detail-name"><span class="topic-symbol sym-${s.branch.icon}">${symbol(s.branch.icon,32)}</span><div><h1>${tr(s.branch.name)}${!english()?` <bdi>${s.branch.name[1]}</bdi>`:''}</h1><p>${tr(s.summary)}</p></div></div>
    ${link(stageAsk(s)+(kit?'-equipment-'+kit.id:''),t('اسأل خبير','Ask a mentor'),'UsersRound','btn expert-cta')}</div>
   <div class="stage-switch">${phases.map(p=>`<a href="#${ref(section(p.id,dept,id))}"${tab(p===s.phase)}>${tr(p.name)}</a>`).join('')}</div>
   <div class="project-cols"><div class="stack">
    ${kit?testLab(s,kit):''}${scenario(s)}
   </div><aside class="stack">
    ${!lab?`<section class="panel stack branch-tools"><h2>${t('أدوات الفرع','Section tools')}</h2>
     ${linkTool}
     ${btn('fw-template',t('تقرير فحص جديد','New inspection'),'ClipboardList','btn plain',s.path)}
     ${labCase?link('lab/'+s.area+'/'+s.variant,t('تمرين إضافي','More practice')+' · '+tr(area.label),'CircuitBoard','btn plain'):''}
     ${dept==='instrumentation'&&id!=='controls'?link('lesson/loop-0',t('درس إشارة 4–20 mA','4–20 mA lesson'),'BookOpen','bare'):''}
    </section>`:''}
    <section class="track-panel"><h3>${I('LibraryBig',20)}${t('من مكتبة التمارين','Related exercises')}</h3>
    ${notes.filter(n=>n.branch===id).sort((x,y)=>Number(y.route.phase.id===phase)-Number(x.route.phase.id===phase)).map(n=>`<a class="mg-row" href="#library/${n.id}">${tr(n.name)}${arrow()}</a>`).join('')}</section>
    <section class="panel family"><h2>${tr(s.dept.name)}</h2>
    ${branches[dept].map(b=>`<a href="#stage/${phase}/${dept}/${b.id}"${tab(b===s.branch)}>${symbol(b.icon,20)}${tr(b.name)}${arrow()}</a>`).join('')}</section>
   </aside></div>
  </div>`;
 }
 return {landing,searchBox,detail,strip,search,answer};
}
