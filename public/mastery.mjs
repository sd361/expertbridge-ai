import {managementCurriculum} from './management-academy.mjs';
import {generatorCurriculum} from './generator-protection.mjs';
import {turbineCurriculum} from './turbine-curriculum.mjs';
import {pmsCurriculum} from './pms-curriculum.mjs';
import {constructionCurriculum} from './construction-curriculum.mjs';
import {advancedCurriculum} from './advanced-curriculum.mjs';
import {pathList,stageAsk} from './phases.mjs';
import {topics,tracks} from './project-course.mjs';
import {notes,noteAsk} from './academy.mjs';
import {tools} from './controls.mjs';
import {courses,unitKey} from './lessons.mjs';
import {areas,makeCase,parseNumber} from './practice.mjs';
import {equipment,reportAsk} from './fieldwise/equipment.mjs';
import {spec,sample,analyze} from './fieldwise/model.mjs';
import {engineeringCheck,managementCheck,exerciseCheck,appliedCheck,practiceCheck,equipmentWork} from './master-checks.mjs';

function foundations(t){
 return {
  relay:t('نسبة CT تربط التيار الابتدائي بالثانوي. ارسم مساراً من القياس إلى قرار الريليه ثم إشارة القاطع. ما الذي يثبته كل سجل؟','A CT ratio connects primary and secondary current. Sketch measurement, relay decision and breaker indication. What can each record prove?'),
  pms:t('يربط PMS حالات المعدات والأوامر. ارسم مسارين منفصلين للطلب وإشارة الوضع الراجعة. سمِّ المصدر والقناة والطابع الزمني لكل مسار.','PMS collects status and commands. Sketch the request and return indication separately. Label their sources, channels and timestamps.'),
  lab:t('اربط هوية المعدة ببند الفحص والقيمة والوحدة ومرجع المقارنة. بيّن متى يكون السجل ناقصاً حتى لو احتوى رقماً.','Match an asset ID to the test, value, unit and comparison reference. Explain how a record with a number can still be incomplete.'),
  power:t('اربط المغذي بالحمل. فرّق بين القدرة في لحظة والطاقة المتراكمة خلال فترة. دوّن الوحدة وبداية النافذة ونهايتها.','Map a feeder to its load. Distinguish power at an instant from energy over a period. Label units and the time window.'),
  instruments:t('ارسم تدريجاً بين الحدين الأدنى والأعلى للمرسل. ضع الوحدة على كل طرف وميّز مجال القياس عن الإشارة المنقولة.','Sketch the transmitter endpoints. Label both units and distinguish the process range from the transmitted signal.'),
  loops:t('ارسم مسار الإشارة من الوسم إلى صندوق الربط والطرف ثم قناة الإدخال والعرض. ضع مرجعاً لكل انتقال.','Sketch the signal from tag to junction box, terminal, input and display. Assign a reference to each link.'),
  controls:t('افصل المدخل وشرط السماح والمخرج والحالة الراجعة. ضع قيمة كل منها في عمود مستقل من جدول الحقيقة.','Separate input, permissive, output and feedback. Give each its own column in a truth table.'),
  valves:t('ميّز طلب موضع الصمام عن الموضع المقاس. ضع الاثنين على محور زمني واحد مع الوحدة واتجاه التدريج.','Separate a valve demand from measured travel. Plot them on one timeline with units and scale direction.'),
  pumps:t('حدّد نقطة السحب والطرد، ثم احسب فرق الضغط في نفس اللحظة والوحدة. ما الذي يلزم لمقارنة فترتين؟','Identify suction and discharge, then find their pressure difference at the same instant in matching units. What makes two intervals comparable?'),
  compressors:t('ارسم مراحل الضاغط وحدّد مكان قراءة كل متغير وحالة التحميل المسجّلة. ما الذي يجعل قراءتين قابلتين للمقارنة؟','Sketch the compressor stages. Locate each reading and label the recorded loading state. Which readings share the same basis?'),
  turbines:t('ميّز سرعة الدوران عن الحمل والحرارة. اربط كل إشارة بوحدتها ومرحلة التشغيل المسجّلة ثم حدّد نافذة المقارنة.','Separate shaft speed, load and temperature. Pair each signal with its unit and recorded state, then define a comparison window.'),
  piping:t('ارسم خطاً بين نقطتي بداية ونهاية. طابق رقم الخط والمقطع والاتجاه مع مرجع الرسم وإصداره.','Sketch the two endpoints of a line. Match the line number, segment and direction to a drawing and revision.')
 };
}
export function sections(t){
 return {
  engineering:t('الهندسة','Engineering'), equipment:t('فحص المعدات','Equipment'),
  management:t('الإدارة والعقود','Management & contracts'), tools:t('أدوات المشاريع','Project tools'),
  lessons:t('الدروس','Lessons'), practice:t('التدريب','Practice'), field:t('الميدان والتقارير','Fieldwise & reports'), library:t('المكتبة','Library')
 };
}
const step=(title,body,route='',record='',hint='')=>({title,body,route,record,hint});
const slug=path=>path.replaceAll('/','-');
const map=id=>'roadmap/'+id;
function ordered(id,q){
 if(!q.options)return q;
 let hash=17;
 for(const c of id)hash=(hash*31+c.charCodeAt(0))>>>0;
 return hash%2?{...q,options:[...q.options].reverse(),answer:1-q.answer}:q;
}
export function correct(q,input){
 const value=String(input??'').trim();
 if(q.options)return value===String(q.answer);
 return Math.abs(parseNumber(value)-q.answer)<1e-7;
}
// Existing topic IDs remain stable when a translation or the ordering changes.
export function curriculum(en=false){
 const t=(ar,eng)=>en?eng:ar,tr=pair=>pair[+en],all=[],base=foundations(t);
 const add=x=>all.push({...x,check:ordered(x.id,x.check)});
 const phaseTask={
  construction:t('أنشئ جدولاً من عمودين للمرجعين. ضع علامة على الحقل المختلف واكتب سؤال توضيح يذكر الإصدار المطلوب.','Make a two-column cross-reference. Highlight the conflicting field and draft a clarification naming the revision you need.'),
  commissioning:t('أنشئ صف تحقق يبيّن المتوقع والمسجّل والفارق ودليل المتابعة المطلوب. اترك النتيجة مفتوحة إذا كان المرجع ناقصاً.','Write a verification row with expected and recorded values, difference and evidence to request. Leave the outcome open if the reference is missing.'),
  operation:t('اكتب تسليماً مختصراً للوردية يبيّن الزمن والحالة والتغيّر وسؤال المتابعة. افصل ما رصدته عن أي تفسير محتمل.','Write a handover with time, state, change and one open question. Keep observations and possible explanations separate.')
 };
 for(const s of pathList){
  const phase=s.phase.id,b=s.branch.id,source='stage/'+s.path,id=slug(s.path);
  const peers=pathList.filter(v=>v.branch.id===b),after=peers[peers.indexOf(s)+1];
  const extra=notes.filter(n=>n.branch===b).map(n=>'note-'+n.id);
  if(b==='lab')extra.unshift(...equipment.map(k=>'kit-'+k.id));
  if(['relay','pms','power','loops','controls','pumps','instruments'].includes(b))extra.push('field-'+s.area);
  add({id,group:'engineering',title:tr(s.branch.name),series:tr(s.phase.name)+' · '+tr(s.dept.name),
   goal:tr(s.summary),keywords:s.branch.keywords,source,mentor:stageAsk(s),check:engineeringCheck(phase,b,t),
   related:[...peers.filter(p=>p!==s).map(p=>slug(p.path)),...extra],next:after?slug(after.path):extra[0],
   steps:[
    step(t('ارسم الفكرة','Sketch the principle'),base[b]),
    step(t('اقرأ السجل','Read the record'),tr(s.question),source,s.source+'\n'+s.record,tr(s.why)),
    step(tr(s.phase.focus),phaseTask[phase]+' '+t('وضّح جوابك باستخدام أرقام أو رموز المثال.','Support your answer with identifiers or numbers from this example.'),source)
   ]});
 }
 const mgAsk=id=>'ask/bids/0/management-'+id;
 for(const x of topics){
  const group=tracks.find(v=>v.id===x.group),batch=topics.filter(v=>v.group===x.group);
  const source='management/'+x.id,instructions=tr(x.steps),row=tr(x.columns).join(' · ');
  add({id:'mg-'+x.id,group:'management',title:tr(x.name),series:tr(group.name),goal:tr(x.story),
   source,mentor:mgAsk(x.id),check:managementCheck(x.id,t),next:batch[batch.indexOf(x)+1]?'mg-'+batch[batch.indexOf(x)+1].id:x.tool?'tool-'+x.tool:'register',
   related:[x.tool?'tool-'+x.tool:'register',...notes.filter(n=>n.related===x.id).map(n=>'note-'+n.id)],
   steps:[
    step(t('حدّد المسألة','Frame the decision'),instructions[0],source),
    step(t('طبّق الطريقة','Apply the method'),instructions[1],x.tool?'management/tools/'+x.tool:source),
    step(t('جهّز مخرجاً للمراجعة','Prepare a reviewable record'),instructions[2]+' '+t('اكتب صفاً افتراضياً بهذه الحقول، ثم سجّل المتابعة والمسؤول عنها.','Draft one fictional row with these fields, then record the follow-up and its owner.'),'management/register/'+x.id,row)
   ]});
 }
 const variations={
  bids:t('ارفع الحد الفني من 70 إلى 80 وحدّد من يبقى مؤهلاً قبل إعادة حساب الدرجات.','Raise the technical threshold from 70 to 80. Identify eligible bids before rescoring.'),
  payment:t('زد صافي المصادق عليه سابقاً بمقدار 500. توقّع أثره على دفعة الفترة وتحقق من الفرق.','Increase the previously certified net by 500. Predict and check the change in this payment.'),
  earned:t('ثبّت EV وPV ثم غيّر AC إلى 500. حدّد المؤشر الذي تغيّر وفسّر ثبات الآخر.','Hold EV and PV constant. Set AC to 500 and explain which index changes and which stays fixed.'),
  change:t('انقل 1000 من الإضافات المعلقة إلى المعتمدة. قارن القيمة المعدلة قبل النقل وبعده.','Move 1,000 from pending to approved additions. Compare the revised values before and after.')
 };
 for(const x of tools){
  const source='management/tools/'+x.id,topic=topics.find(a=>a.id===x.topic);
  add({id:'tool-'+x.id,group:'tools',series:tr(topic.name),title:tr(x.name),source,mentor:mgAsk(x.topic),goal:tr(x.info),
   steps:[step(t('حدّد المدخلات','Map the inputs'),t('صنّف الحقول وحدّد الوحدات والنسب.','Classify the inputs. Mark units and percentages.'),source,x.fields.map(f=>tr(f.label)+' = '+f.initial).join('\n')),
    step(t('احسب وتحقّق','Reconcile the result'),t('احسب الناتج يدوياً ثم طابقه مع القيم الافتراضية للحاسبة. افحص أي فرق بسبب التقريب.','Calculate by hand, then compare with the calculator defaults. Reconcile any rounding difference.'),source),
    step(t('اختبر حالة مختلفة','Change the scenario'),variations[x.id],source)],
   check:appliedCheck('tool-'+x.id,t),next:'mg-'+x.topic,related:['register']});
 }
 add({id:'register',group:'tools',series:t('متابعة المشروع','Project follow-up'),title:t('سجل المتابعة','Action register'),
  goal:t('حوّل قرار اجتماع إلى مهمة يمكن تتبعها حتى الإغلاق.','Turn a meeting decision into an action that can be followed to closure.'),source:'management/register',mentor:mgAsk('meetings'),
  steps:[
   step(t('اكتب إجراءً','Write an action'),t('استبدل «مراجعة لاحقاً» بمهمة محددة، مثل مراجعة ثلاث كميات في عرض تجريبي.','Replace “review later” with a defined task such as checking three quantities in a sample bid.'),'management/meetings'),
   step(t('حدّد المسؤول والموعد','Set ownership'),t('أنشئ صفاً باسم افتراضي وموعد، ثم حدّد ما يثبت الإتمام.','Add a fictional owner and a deadline. Specify what will show completion.'),'management/register'),
   step(t('راجع الإغلاق','Review closure'),t('قارن المهمة بقائمة موقّعة افتراضية. أبقِها مفتوحة إن غاب الدليل. احفظ نسخة تدريبية قبل مغادرة التبويب.','Compare against a mock signed checklist. Keep the action open if evidence is missing. Save a training copy before leaving the tab.'),'management/register')
  ],check:appliedCheck('register',t),related:['mg-meetings','mg-close']});
 for(const c of courses){
  c.units.forEach((u,i)=>{
   const key=unitKey(c,i),id='lesson-'+key,source='lesson/'+key;
   add({id,group:'lessons',title:tr(u.name),series:tr(c.title),goal:tr(c.sub),source,mentor:'ask/'+c.id+'/'+i+'/lesson',
    related:c.units.map((_,k)=>'lesson-'+unitKey(c,k)).filter(v=>v!==id).concat('practice-'+c.id),
    next:i+1<c.units.length?'lesson-'+unitKey(c,i+1):'practice-'+c.id,
    steps:[
     step(t('اشرح القاعدة','Explain the rule'),tr(u.body)),
     step(t('جرّب بنفسك','Try the lesson'),tr(u.task),source),
     step(t('استرجع من الذاكرة','Recall from memory'),tr(u.question)+' '+t('برّر اختيارك ثم راجع التفسير.','Justify your choice before checking the reasoning.'),source,'',tr(u.why))
    ],check:appliedCheck(id,t)});
  });
 }
 for(const a of areas){
  const cases=Array.from({length:4},(_,v)=>makeCase(a.id,v,en));
  const prompts=[
   t('سمِّ المعطيات والوحدات، واستعن بالتلميحات لخطوات الحل.','Label the givens and units. Work through the steps with hints.'),
   t('توقّع الإجابات أولاً ثم قارنها بالنتيجة. دوّن سبب أول اختلاف.','Predict the answers, then compare. Record the reason for the first difference.'),
   t('حل دون تلميحات وفسّر خطوة يتكرر فيها الخطأ.','Solve without hints. Explain one step where errors can recur.'),
   t('اشرح الحل بصوتك واستهدف ثلاث إجابات صحيحة دون مساعدة.','Teach the solution aloud. Aim for three correct responses without help.')
  ];
  const course=courses.find(c=>c.id===a.id);
  const matching=areas.slice(0,6).includes(a)?['field-'+a.id]:[];
  add({id:'practice-'+a.id,group:'practice',title:tr(a.label),series:cases[0].title,goal:tr(a.summary),source:'lab/'+a.id+'/0',mentor:'ask/'+a.id+'/0/lab',
   steps:cases.map((v,i)=>step(t('حالة ','Case ')+(i+1)+' · '+v.steps[Math.min(i,2)].name,prompts[i]+' '+v.intro,'lab/'+a.id+'/'+i,v.steps.map(s=>s.name).join(' · '))),
   check:practiceCheck(a.id,t),related:[...matching,...(course?course.units.map((u,i)=>'lesson-'+unitKey(course,i)):[])],next:matching[0]});
 }
 for(const a of areas.slice(0,6)){
  const f=spec(a.id,en),data=analyze(a.id,sample(a.id),en),id='field-'+a.id,source='field/'+a.id;
  add({id,group:'field',series:tr(a.label),title:f.name,goal:f.example,source,mentor:'ask/'+a.id+'/'+data.v+'/field',
   steps:[
    step(t('حدّد فرضيات النموذج','State the assumptions'),f.basis,source,f.model),
    step(t('أعد بناء المثال','Reproduce the example'),t('توقّع المخرجات ثم جرّب هذه البيانات في الميدان وقارنها بالحساب.','Predict the output, then run these Fieldwise sample inputs and compare.'),source,f.inputs.map(x=>x.name+' = '+x.example+' '+x.unit).join('\n'),data.metrics.map(row=>row.join(' = ')).join(' · ')),
    step(t('حدّد ما يحتاج دليلاً','Identify missing evidence'),data.note+' '+f.question,data.lab,f.evidence.join('\n'))
   ],check:appliedCheck(id,t),next:'practice-'+a.id,related:['reports']});
 }
 add({id:'reports',group:'field',series:'Fieldwise',title:t('تقارير الفحص','Inspection reports'),source:'reports',mentor:'ask/protection/0/report',
  goal:t('اكتب تقريراً يفصل قراءة تجريبية عن التفسير وإجراء المتابعة.','Write a report that separates a sample observation, interpretation and follow-up.'),
  steps:[
   step(t('عرّف السجل','Identify the record'),t('ابدأ بمثال تدريبي. استخدم رمزاً وهمياً للمعدة وأضف تاريخ الملاحظة ونطاق المراجعة.','Start from a sample. Use a fictional equipment tag and state the observation date and review scope.'),'reports'),
   step(t('راجع الحقول','Check the fields'),t('اكتب القراءة ووحدتها ومصدرها. حدّد المرجع الناقص بوضوح واترك التقييم معلّقاً إن لم يكفِ الدليل.','Record the reading, unit and source. Identify any missing reference and defer evaluation if evidence is insufficient.'),'inspection','CB-8 · L2 · 48 µΩ · REF ?'),
   step(t('راجع الملخّص','Review the summary'),t('عاين التقرير. اكتب سؤالاً محدداً للمتابعة وتأكد أن الصياغة لا تكشف بيانات حقيقية.','Preview the report. Draft one follow-up question and check that it discloses no real data.'),'reports')
  ],check:appliedCheck('reports',t),related:equipment.map(k=>'kit-'+k.id)});
 for(const n of notes){
  const source='library/'+n.id;
  add({id:'note-'+n.id,group:'library',title:tr(n.name),series:tr(n.route.branch.name),goal:tr(n.question),source,mentor:noteAsk(n),
   steps:[
    step(t('حلّل السؤال','Unpack the question'),t('حدّد المطلوب ووحدته. اكتب المعطيات وحدّد العملية الأولى قبل فتح الحل.','Name the unknown and its unit. List the givens and choose the first operation before opening the solution.'),source,tr(n.source)),
    step(t('احسب ثم راجع','Solve and check'),t('احسب مستقلاً ثم قارن خطواتك بالحل. اشرح افتراضاً واحداً يؤثر في الإجابة.','Solve independently, then compare your working. Explain one assumption that affects the answer.'),source,'',tr(n.answer).replaceAll('<br>','\n').replace(/<[^>]*>/g,'')),
    step(t('انقل الفكرة','Transfer the idea'),t('غيّر قيمة واحدة وأعد الحل ثم اشرح أثرها على قرار في موضوع ','Change one input. Solve again and explain how the result could inform a decision in ')+tr(topics.find(x=>x.id===n.related).name)+'.','management/'+n.related)
   ],check:exerciseCheck(n.id,t),related:[slug(n.route.path),'mg-'+n.related]});
 }
 const rowData=equipmentWork(t),lab=pathList.find(s=>s.path==='commissioning/electrical/lab');
 for(const kit of equipment){
  const group='equipment',source='stage/'+lab.path+'/'+kit.id,series=tr(kit.name),id='kit-'+kit.id,rows=rowData[kit.id];
  const ids=kit.tests.map((_,i)=>id+'-'+i);
  add({id,group,title:series,series:t('سجل المعدات','Equipment record'),source,mentor:stageAsk(lab)+'-equipment-'+kit.id,
   goal:t('راجع البنود الأربعة ثم اكتب ما هو موثّق وما يحتاج إلى دليل إضافي.','Review all four fields. Separate recorded facts from missing evidence.'),
   steps:kit.tests.map((item,i)=>step(tr(item),rows[i][1],map(ids[i]),rows[i][0])),
   check:rows[4],next:'reports',related:ids});
  kit.tests.forEach((item,i)=>{
   const [record,goal,check]=rows[i];
   add({id:ids[i],group,title:tr(item),series,source,goal,mentor:reportAsk({kit:kit.id,section:lab.path},i),check,
    next:ids[i+1]||id,related:[id,'reports'],steps:[
     step(t('حدّد الحقل','Identify the field'),t('اعثر على هذا البند في سجل المعدة. حدّد الرمز واسم الاختبار','Locate this row in the equipment record. Identify the tag and test name')+(item[2]?t(' ووحدة القياس ',' and its unit ')+item[2]:t(' ونوع الدليل المطلوب',' and the type of evidence needed'))+'.',source,series+' · '+tr(item)),
     step(t('اقرأ المثال','Interpret the sample'),goal,source,record),
     step(t('اكتب سطر الفحص','Draft a test entry'),t('أعد كتابة السطر بوضوح واذكر مرجعاً تحتاجه قبل تقييم النتيجة. لا تستخدم بيانات معدة حقيقية.','Rewrite the row with clear labels. Name a reference you would need to assess it. Use fictional data only.'),source)
    ]});
  });
 }
 const advanced=[...advancedCurriculum(en,all),...constructionCurriculum(en,all),...pmsCurriculum(en,all),...turbineCurriculum(en,all),...generatorCurriculum(en,all),...managementCurriculum(en,all)];
 for(const m of all){
  const children=advanced.filter(x=>x.parent===m.id);
  if(children.length)m.related=[...new Set([...children.map(x=>x.id),...(m.related||[])])];
 }
 for(const a of advanced)add(a);
 const evmLinks={
 'mg-schedule':['mg-pro-evm-earned-schedule','mg-pro-evm-director-report'],
 'mg-ipc':['mg-pro-evm-accrual-commercial','mg-pro-senior-contract-cash-margin'],
 'mg-change':['mg-pro-evm-baseline-change'],
 'mg-delay':['mg-pro-senior-claim-dossier','mg-pro-evm-earned-schedule'],
 'mg-evaluate':['mg-pro-senior-tco-award'],
 'mg-earned-evm-analysis':['mg-pro-evm-control-accounts','mg-pro-evm-variance-analysis','mg-pro-evm-forecast-scenarios','mg-pro-evm-director-report'],
 'mg-types':['mg-pro-senior-contract-redline']
 };
 for(const m of all)if(evmLinks[m.id])m.related=[...new Set([...evmLinks[m.id],...(m.related||[])])];
 // One canonical capability lesson, cross-listed from connected disciplines.
 const capability='operation-electrical-pms-study-capability';
 const capabilityPeers=['operation-electrical-pms','operation-electrical-pms-study-power','operation-electrical-pms-study-modes','operation-electrical-pms-study-fault-support','operation-electrical-pms-study-excitation','operation-electrical-pms-study-underexcitation','operation-electrical-power','commissioning-electrical-power','operation-electrical-relay','operation-electrical-relay-generator-suite','operation-mechanical-turbines','operation-mechanical-turbines-governor','operation-mechanical-turbines-study-governor-physics','commissioning-mechanical-turbines-study-generator-interface','operation-mechanical-turbines-study-temperature-spread'];
 for(const m of all){
  if(capabilityPeers.includes(m.id))m.related=[...new Set([capability,...(m.related||[])])];
  if(m.id===capability)m.related=[...new Set([...capabilityPeers,...(m.related||[])])];
 }
 return all;
}
