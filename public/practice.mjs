

const area=(id,icon,code,ar,en,brief,goal,category=id)=>({id,icon,code,label:[ar,en],summary:[brief,goal],category});
const areas=[
 area('protection','Bolt','CT · 01','الكهرباء والحمايات','Electrical protection','قارن تيار الريليه بسجلّ الحمل.','Compare relay current with a load log.'),
 area('loop','Gauge','PT · 02','أجهزة القياس','Instrumentation','حوّل إشارة 4–20 mA إلى ضغط.','Convert a 4–20 mA signal to pressure.','electrical'),
 area('logic','CircuitBoard','PLC · 03','التحكّم ودوائر السماح','PLC logic','تتبّع شرط السماح وفرّق بين الأمر والاستجابة.','Trace a permissive, command and feedback.'),
 area('pump','SlidersHorizontal','P · 04','المعدّات الدوّارة','Rotating equipment','قارن فرق ضغط المضخّة بين قراءتين.','Compare pump pressure rise over time.'),
 area('power','ChartNoAxesCombined','GT · 05','محطات التوليد','Power generation','احسب طاقة الوردية من منحنى الحمل.','Calculate shift energy from a load profile.'),
 area('commission','Cable','I/O · 06','فحص حلقات الإشارة','Loop checks','طابق رقم الجهاز مع صندوق الربط وقناة الإدخال.','Match a tag to its junction box and input channel.'),
 area('english','Languages','EN · 07','إنجليزية الموقع','Site English','اكتب تسليم وردية واضحاً بالإنجليزية.','Build a precise handover in English.'),
 area('bids','BriefcaseBusiness','RFQ · 08','العقود والمشتريات','Procurement','قارن عرضين بعد إضافة النقل وشرط التسليم.','Compare delivered cost and lead time.','contracts'),
 area('sql','Database','SQL · 09','بيانات الأعطال','Fault data','كوّن استعلاماً يرتّب الأعطال المفتوحة.','Build a query to sort open faults.','software')
];
const findArea=id=>areas.find(a=>a.id===id);
const validCase=(id,v)=>!!findArea(id)&&Number.isInteger(v)&&v>=0&&v<4;
const points=m=>((m&1)>0)+((m&2)>0)+((m&4)>0);
function parseNumber(s){
 const str=String(s??'').trim().replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/[٫,]/g,'.').replace('−','-');
 if(str.length>22||!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(str))return NaN;
 return Number(str);
}
function grade(id,v,answers){
 const c=makeCase(id,v);
 if(!c||!Array.isArray(answers)||answers.length!==3)return null;
 let mask=0;
 for(const [i,s] of c.steps.entries()){
  const raw=answers[i];
  if(!['number','string'].includes(typeof raw))return null;
  const n=parseNumber(raw);
  if(!Number.isFinite(n)||s.options&&(!Number.isInteger(n)||n<0||n>=s.options.length))return null;
  if(Math.abs(n-s.answer)<1e-8)mask|=1<<i;
 }
 return mask;
}
function advance(data,id,variant,marks){
 const past=data[id], n=points(marks);
 return {...data,[id]:{first:past?.first??n,best:Math.max(past?.best||0,n),marks,variant,attempts:(past?.attempts||0)+1}};
}
function nextCase(data){
 return areas.find(a=>data[a.id]&&data[a.id].marks!==7)||areas.find(a=>!data[a.id])||null;
}

function makeCase(id,v,en=false){
 if(!validCase(id,v))return null;
 const t=(ar,eng)=>en?eng:ar, choose=vals=>vals[v];
 const meta=findArea(id);
 const numeric=(name,ask,unit,answer,hint,why)=>({name,ask,unit,answer,hint,why});
 let order=v;
 function options(name,ask,values,hint,why){
  const shift=(++order)%values.length;
  const items=values.slice(-shift).concat(shift?values.slice(0,-shift):[]);
  return {name,ask,options:items,answer:shift,hint,why};
 }
 const pack=(title,intro,stats,steps,details={})=>({id,v,meta,title,intro,stats,steps,...details});


 if(id==='protection'){
  const [p,s,a,log]=choose([[400,5,3,260],[600,5,2.5,300],[800,1,.6,460],[1000,5,2,400]]);
  const ratio=p/s,actual=a*ratio,diff=Math.abs(actual-log);
  return pack(t('هل تتطابق قراءتا التيار؟','Do the readings agree?'),
   t('سجلّان لنفس المغذّي والطور واللحظة. يعرض الريليه تيار الثانوي، بينما يعرض سجلّ الحمل تيار الابتدائي. افترض محوّل تيار مثالياً.','Two records refer to the same feeder, phase and timestamp. The relay shows secondary current. The load log shows primary current. Assume an ideal CT.'),
   [['CT',`${p}/${s} A`],[t('ثانوي الريليه','Relay secondary'),a+' A'],[t('سجلّ الحمل','Load log'),log+' A']],
   [numeric(t('نسبة التحويل','CT ratio'),t('كم أمبيراً أولياً يقابل أمبيراً ثانوياً واحداً؟','How many primary amps correspond to one secondary amp?'),'A/A',ratio,t('اقسم التيار الاسمي الأولي على الثانوي.','Divide the primary rating by the secondary rating.'),`${p} ÷ ${s} = ${ratio}`),
    numeric(t('قراءة الابتدائي','Primary current'),t('ما التيار الأولي المقابل لقراءة الريليه؟','What primary current does the relay reading represent?'),'A',actual,t('اضرب قراءة الثانوي بنسبة التحويل.','Multiply the secondary current by the CT ratio.'),`${a} × ${ratio} = ${actual} A`),
    options(t('قراءة الدليل','Interpreting evidence'),t('أي ملاحظة يثبتها السجلّان؟','Which observation is supported by the two records?'),
    [diff?t(`فرق ${diff} أمبير، والسبب غير مثبت.`,`A ${diff} A difference, cause unknown.`):t('القراءتان متطابقتان بعد التحويل.','Both readings agree after scaling.'),
    diff?t('القراءتان متطابقتان.','The readings agree.'):t('فرق 20 أمبير بين السجلّين.','There is a 20 A difference.'),
    t('ثبت وجود خلل في الريليه.','The relay is proven faulty.')],t('قارن القيم على جهة الابتدائي، ولا تفترض سبباً.','Compare both on the primary side. Avoid assuming a cause.'),`|${actual} − ${log}| = ${diff} A`)],
   {ref:'ct',diagram:[`CT  ${p}/${s}`,`I₂  ${a} A`,`LOG  ${log} A`]});
 }
 if(id==='loop'){
  const [low,high,a,display]=choose([[20,100,12,55],[0,40,8,10],[10,50,16,45],[2,18,10,8]]);
  const fraction=(a-4)/16,pressure=low+(high-low)*fraction,delta=Math.abs(display-pressure);
  return pack(t('راجع قراءة شاشة الضغط','Check a pressure display'),t('لديك مرسل ضغط خطّي وقراءة شاشة مأخوذة في اللحظة نفسها. قارن القيم دون افتراض سبب للفرق.','Compare a linear pressure transmitter with a display reading at the same instant. Do not infer a fault cause.'),
   [[t('المدى','Range'),`${low}–${high} bar`],['PT-204',a+' mA'],['HMI',display+' bar']],
   [numeric(t('موضع الإشارة','Signal position'),t('ما النسبة المئوية من المدى؟','What percentage of the span is this?'),'%',fraction*100,t('المدى الفعّال 16 ملي أمبير ويبدأ عند 4.','The span is 16 mA and starts at 4.'),`(${a} − 4) ÷ 16 × 100 = ${fraction*100}%`),
    numeric(t('القيمة الهندسية','Engineering value'),t('كم يجب أن يكون الضغط حسب الإشارة؟','What pressure does the signal represent?'),'bar',pressure,t('أضف الحد الأدنى إلى حاصل ضرب الكسر في فرق الحدين.','Multiply the span by the fraction and add the lower limit.'),`${low} + ${fraction} × (${high} − ${low}) = ${pressure} bar`),
    numeric(t('فرق القراءة','Display deviation'),t('ما مقدار الفرق المطلق عن الشاشة؟','What is the absolute difference from the display?'),'bar',delta,t('اطرح الأصغر من الأكبر.','Subtract the smaller from the larger.'),`|${pressure} − ${display}| = ${delta} bar`)],
    {ref:'ma',diagram:['PT-204',`${a} mA`,`HMI  ${display} bar`]});
 }
 if(id==='logic'){
  const [a,b,r,fb]=choose([[1,0,1,0],[1,1,1,0],[0,1,1,0],[1,1,0,1]]),per=a&&b,cmd=r&&per;
  return pack(t('من شرط السماح إلى الاستجابة','From permissive to feedback'),
   t('هذه لقطة من نموذج منطقي افتراضي. A وB شرطان، وREQ طلب، وFB إشارة مستقلة تبيّن الحالة الفعلية في النموذج. الرقم 1 يعني فعّالاً.','A and B are conditions in a simulated logic snapshot. REQ is a request. FB is a separate status input. A value of 1 means active.'),
   [['A',String(a)],['B',String(b)],['REQ',String(r)],['FB',String(fb)]],
   [numeric(t('شرط السماح','Permissive'),t('احسب قيمة PERM.','Evaluate PERM.'),'0 / 1',per,t('يكون خرج AND مساوياً 1 عندما تكون كل مدخلاته 1.','AND yields 1 only when both inputs are 1.'),`${a} AND ${b} = ${per}`),
    numeric(t('أمر المنطق','Command'),t('احسب قيمة CMD.','Evaluate CMD.'),'0 / 1',cmd,t('استخدم قيمة PERM مع الطلب REQ.','Combine PERM with REQ.'),`${r} AND ${per} = ${cmd}`),
    options(t('تمييز الاستجابة','Feedback evidence'),t('ماذا توثّق في هذه اللحظة؟','What can you report at this instant?'),
    [cmd===fb?t('الأمر والاستجابة متطابقان.','Command and feedback agree.'):t('الأمر والاستجابة مختلفان والسبب غير معروف.','Command and feedback differ. The cause is unknown.'),
     cmd===fb?t('هناك اختلاف بين CMD وFB.','CMD and FB disagree.'):t('الأمر والاستجابة متطابقان.','Command and feedback agree.'),
     t('المحرّك تالف بالتأكيد.','The motor is definitely damaged.')],t('قارن CMD مع FB مباشرة. لقطة واحدة لا تثبت سبباً.','Compare CMD with FB directly. One snapshot cannot establish a cause.'),`CMD = ${cmd}  ·  FB = ${fb}`)],
    {ref:'logic',logic:[a,b,r,fb],formula:'PERM = A AND B     |     CMD = REQ AND PERM'});
 }




 if(id==='pump'){
  const [s1,d1,s2,d2]=choose([[2,8,1.5,6],[1,5,2,6],[1.5,5,2,7],[3,9,2,7]]);
  const p=d1-s1,q=d2-s2;
  return pack(t('مقارنة قراءات مضخّة','Compare two pump readings'),
   t('قارن فرق الضغط عند نقطتَي القياس نفسيهما. كل القيم بوحدة bar وبنفس المرجع. لا يذكر السجلّ التدفق أو السرعة.','Compare pressure rise at the same two measurement points. All pressures are in bar on the same reference. Flow and speed are unknown.'),
   [['TAG','P-205'],[t('الوحدة','Unit'),'bar'],[t('عدد القراءات','Snapshots'),'2']],
   [numeric(t('القراءة الأولى','First reading'),t('ما فرق الضغط في الساعة 08:00؟','What is the pressure rise at 08:00?'),'bar',p,t('اطرح ضغط السحب من ضغط الطرد.','Subtract suction from discharge pressure.'),`${d1} − ${s1} = ${p} bar`),
    numeric(t('القراءة الثانية','Second reading'),t('ما فرق الضغط في الساعة 10:00؟','What is the pressure rise at 10:00?'),'bar',q,t('استخدم قيم الصف الثاني معاً.','Use both values in the second row.'),`${d2} − ${s2} = ${q} bar`),
    options(t('وصف التغيّر','Trend description'),t('ما الاستنتاج المدعوم بالبيانات؟','Which conclusion is supported?'),
    [q===p?t('فرق الضغط ثابت.','Pressure rise is unchanged.'):q>p?t('ازداد فرق الضغط.','Pressure rise increased.'):t('انخفض فرق الضغط.','Pressure rise decreased.'),
     q===p?t('انخفض فرق الضغط.','Pressure rise decreased.'):t('فرق الضغط ثابت.','Pressure rise is unchanged.'),
     t('سبب التغيّر هو التكهّف حتماً.','Cavitation is the proven cause.')],t('فرّق بين التغيّر المقاس والسبب المحتمل.','Separate a measured trend from a possible cause.'),`ΔP₂ − ΔP₁ = ${q} − ${p} = ${q-p} bar`)],
    {ref:'pump',table:[[t('الوقت','Time'),t('السحب','Suction'),t('الطرد','Discharge')],['08:00',s1,d1],['10:00',s2,d2]],diagram:[`IN ${s2} bar`,'P-205',`OUT ${d2} bar`]});
 }
 if(id==='power'){
  const [p,q,h]=choose([[24,36,2],[30,42,3],[20,32,1],[48,28,2]]),sum=p*h+q*(4-h);
  return pack(t('كم ولّدت الوحدة خلال الوردية؟','How much energy was generated?'),
   t('سجلّ تدريبي لوحدة توليد غازية على فترة أربع ساعات. القدرة ثابتة داخل كل فترة ولا توجد فترات مفقودة.','A four-hour training log for a gas turbine generator. Power is constant within each period and no intervals are missing.'),
   [['GT-02',p+' MW'],[t('بعد التغيّر','After change'),q+' MW'],[t('المدة','Total time'),'4 h']],
   [numeric(t('الطاقة الأولى','First interval'),t('ما الطاقة المنتجة في الفترة الأولى؟','How much energy was produced in the first period?'),'MWh',p*h,t('اضرب القدرة في عدد الساعات.','Multiply power by duration in hours.'),`${p} × ${h} = ${p*h} MWh`),
    numeric(t('إجمالي الطاقة','Total energy'),t('كم يبلغ مجموع الطاقة للفترتين؟','What is the total energy over both periods?'),'MWh',sum,t('احسب كل فترة على حدة ثم اجمع الطاقتين.','Compute each interval separately, then add.'),`${p} × ${h} + ${q} × ${4-h} = ${sum} MWh`),
    numeric(t('متوسط الحمل','Average load'),t('ما متوسط القدرة على الفترة كاملة؟','What is the average power across all four hours?'),'MW',sum/4,t('اقسم الطاقة الكلية على إجمالي الساعات.','Divide total energy by total duration.'),`${sum} ÷ 4 = ${sum/4} MW`)],
   {ref:'power',bars:[p,q,h],table:[[t('الفترة','Period'),t('القدرة','Power'),t('المدة','Duration')],['A',p+' MW',h+' h'],['B',q+' MW',(4-h)+' h']]});
 }
 if(id==='commission'){
  const tags=['PT-201','LT-402','TT-303','FT-104'],boxes=['JB-12','JB-21','JB-14','JB-12'],ch=[5,2,7,3],draft=[7,2,5,3];
  const name=tags[v],box=boxes[v],chan=ch[v],out=draft[v];
  return pack(t('تتبّع حلقة الإشارة على الورق','Trace a loop on paper'),
   t(`هدفك ${name}. قارن جدول الحلقة التدريبي مع مسودة شاشة المراقبة. الرموز والقنوات أمثلة خيالية لهذا التمرين.`,`Find ${name} in the training schedule and compare it with the draft display. All tags and channels are fictional.`),
   [['TAG',name],['HMI',`AI-${out}`],['DOC','TRAIN-06']],
   [options(t('صندوق الربط','Junction box'),t('أي صندوق مذكور لهذا الجهاز؟','Which box is listed for this instrument?'),[box,...[...new Set(boxes)].filter(b=>b!==box)],t('ابحث عن الرمز كاملاً في عمود TAG.','Match the full TAG value.'),`${name} → ${box}`),
    numeric(t('قناة الإدخال','Input channel'),t('ما رقم قناة الإدخال في الجدول؟','Which input number is in the table?'),'AI',chan,t('اتبع صف الجهاز حتى عمود AI.','Follow the instrument row into the AI column.'),`${name} → ${box} → AI-${chan}`),
    options(t('مطابقة الوثائق','Document review'),t('شنو تكتب بالمراجعة؟','What should the review say?'),
    [out===chan?t('رقم القناة متطابق في الوثيقتين.','Channel numbers match in both documents.'):t('يوجد اختلاف في رقم القناة بين الوثيقتين.','The two documents show different channels.'),
    out===chan?t('الوثيقتان مختلفتان.','The documents disagree.'):t('الوثيقتان متطابقتان.','The documents match.'),
    t('تم إثبات سلامة الأسلاك فعلياً.','Field wiring has been physically verified.')],
    t('طابق رقم الشاشة والجدول. لا تكفي الوثائق للحكم على توصيل حقيقي.','Compare the draft and schedule. A document review cannot verify physical wiring.'),`DOC · AI-${chan}   /   HMI · AI-${out}`)],
    {table:[['TAG','JB','AI'],...[1,3,0,2].map(j=>[tags[j],boxes[j],'AI-'+ch[j]])],diagram:[name,'JB-??','AI-?']});
 }




 if(id==='english'){
  const [tag,time,who,by]=choose([['P-104','08:15','Sara','11:00'],['GT-03','06:30','Omar','09:00'],['F-11','12:10','Ali','15:00'],['T-202','15:00','Huda','18:30']]);
  return pack(t('جهّز تسليم الوردية','Prepare a shift handover'),
   t('ظهر إنذار في وقت البداية المبيّن وما زال ظاهراً. السبب غير معروف. الشخص المكلّف سيراجع السجلّ قبل الموعد المحدّد. اختر جملة لكل جزء.','An alarm appeared at the time shown and remains active. The cause is unknown. The named person will review the log by the deadline. Select each sentence.'),
   [['TAG',tag],[t('البداية','Since'),time],[t('المسؤول','Owner'),who],[t('الموعد','Due'),by]],
   [options(t('الملاحظة','Observation'),t('ما الذي حدث؟','What happened?'),[`An alarm appeared on ${tag} at ${time}.`,`${tag} is damaged.`,'There is an issue.'],t('اذكر الجهاز والحدث والوقت.','Include tag, event and time.'),t('سجّل ما تعرفه فقط.','Report only what you know.')),
    options(t('الاستمرارية','Duration'),t('كيف تصف الحالة المستمرّة؟','Describe the ongoing status.'),[`It has been active since ${time}.`,`It has been active for ${time}.`,'It cleared earlier.'],t('وقت البداية يحتاج since.','Use since for a point in time.'),`since ${time}`),
    options(t('متابعة محددة','Clear follow-up'),t('شنو الخطة؟','What is the plan?'),[`${who} will review the log by ${by}.`,'Someone will look into it.',`${who} fixed it.`],t('من؟ ماذا؟ ومتى؟','Who, what and by when?'),`${who} · review the log · ${by}`)],
   {compose:' '});
 }
 if(id==='bids'){
  const [n,pa,fa,pb,fb,da,db]=choose([[10,55,20,50,40,21,34],[6,70,30,75,12,35,22],[20,22,50,23,10,15,26],[5,90,10,85,60,19,28]]);
  const a=n*pa+fa,b=n*pb+fb,w=da<=30&&(db>30||a<b)?'A':'B';
  return pack(t('اختر عرضاً يلتزم بالمدة','Select an on-time bid'),t('اختر الأقل كلفة من العروض التي تصل خلال 30 يوماً. جميع الشروط الأخرى متساوية والنقل لكل طلب مرة واحدة. الأسعار بوحدات تدريبية.','Choose the lowest delivered cost among bids arriving within 30 days. Other terms are equal. Freight is per order. Prices are fictional units.'),
   [[t('الكمية','Quantity'),n],[t('الحد الأقصى','Deadline'),'30 d']],
   [options(t('توحيد النطاق','Equal scope'),t('أي صيغة عادلة للمقارنة؟','How should the bids be compared?'),[t('سعر الوحدة × الكمية + النقل','Unit price × quantity + freight'),t('سعر الوحدة فقط','Unit price only'),t('النقل × الكمية فقط','Freight × quantity only')],t('النقل مرة واحدة لكل طلب.','Freight applies once per order.'),'Q × P + F'),
    numeric(t('التكلفة','Delivered price'),t('ما إجمالي العرض A بعد النقل؟','What is the delivered total for A?'),'A',a,t('أضف النقل مرة واحدة فقط.','Add freight once.'),`${n} × ${pa} + ${fa} = ${a}`),
    options(t('مطابقة المهلة','Lead time check'),t('أي عرض تختار وفق الشرط؟','Which bid satisfies the decision rule?'),[w,w==='A'?'B':'A',t('لا يوجد عرض مطابق','Neither qualifies')],t('استبعد كل مدة تزيد على 30 يوماً ثم قارن الإجمالي.','Exclude durations over 30 days before comparing cost.'),`A · ${a} / ${da} d     B · ${b} / ${db} d`)],
   {table:[[t('العرض','Bid'),t('الوحدة','Unit'),t('النقل','Freight'),t('أيام','Days')],['A',pa,fa,da],['B',pb,fb,db]]});
 }
 const state=v%2?'Closed':'Open',dir=v>1?'DESC':'ASC',rows=[['P-10','Open',3],['V-23','Closed',2],['C-45','Open',1],['A-77','Closed',4]];
 const tags=rows.filter(r=>r[1]===state).sort((a,b)=>dir==='ASC'?a[2]-b[2]:b[2]-a[2]).map(r=>r[0]);
 return pack(t('جهّز قائمة الأعطال','Prepare a fault list'),t(`اعرض فقط رمز الجهاز والأولوية للسجلات بحالة ${state}. رتّب رقم الأولوية ${dir==='ASC'?'من الأصغر للأكبر':'من الأكبر للأصغر'}.`,`Show only tag and priority for ${state} records. Sort the priority number ${dir==='ASC'?'low to high':'high to low'}.`),
  [['TABLE','faults'],['STATUS',state]],
  [options(t('الأعمدة','Columns'),t('حدّد الأعمدة المطلوبة.','Select the requested columns.'),['SELECT tag, priority FROM faults','SELECT * FROM faults','SELECT status FROM faults'],t('نحتاج عمودين فقط.','Only two columns are needed.'),'tag, priority'),
   options(t('التصفية','Filtering'),t('حدّد الشرط الصحيح.','Select the filter.'),[`WHERE status = '${state}'`,`WHERE status <> '${state}'`,'WHERE priority = 1'],t('طابق الحالة بالنص المطلوب.','Match the requested status.'),state),
   options(t('الترتيب','Sorting'),t('كيف ترتّب الناتج؟','How should the result be sorted?'),[`ORDER BY priority ${dir}`,`ORDER BY priority ${dir==='ASC'?'DESC':'ASC'}`,'ORDER BY tag'],t('ASC تصاعدي وDESC تنازلي.','ASC is ascending, DESC is descending.'),tags.join(' → '))],
  {table:[['tag','status','priority'],...rows],compose:'\n'});

}

function brief(c,marks,en){
 const focus=c.steps.filter((s,i)=>!(marks&(1<<i))).map(s=>s.name);
 const details=c.stats.map(([name,val])=>name+' '+val).join(' · ');
 const question=en?(focus.length?'Can we review '+focus.join(', ')+' and try another example?':'Can we compare my approach with another case?'):(focus.length?'ممكن نراجع '+focus.join('، ')+' ونجرّب مثال ثاني؟':'ممكن نقارن طريقتي بحالة ثانية؟');
 return [c.title,details,question,'[EB-'+c.id+'-'+(c.v+1)+']'].join('\n');
}
function parseCaseTag(text){
 const m=/\[EB-([a-z]+)-([1-4])\]/.exec(text);
 return m&&findArea(m[1])?{id:m[1],v:+m[2]-1}:null;
}
export {areas,findArea,makeCase,points,parseNumber,grade,advance,nextCase,brief,parseCaseTag};
