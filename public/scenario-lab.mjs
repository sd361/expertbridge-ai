// Synthetic readings only. No I/O, relay settings or plant controls.
export function simulate(kind,num){
 if(!Number.isInteger(num))throw Error('invalid');
 if(kind==='pms'&&num>=12&&num<=28){
  const steady=20-num,loss=num/3;
  return {steady,loss,perUnit:num/2,deficit:Math.max(0,-steady)};
 }
 if(kind==='protection'&&num>=-8&&num<=8){
  return {op:Math.abs(8+num),rest:(8+Math.abs(num))/2};
 }
 if(kind==='turbine'&&num>=450&&num<=570){
  const temps=[511,508,510,num,512,509];
  return {temps,mean:temps.reduce((a,b)=>a+b)/temps.length,spread:Math.max(...temps)-Math.min(...temps)};
 }
 throw Error('invalid');
}
export function casePack(t){
 const q=(id,question,opts,correct,why)=>({id,question,opts,correct,why});
 return {
 pms:{
  name:t('إدارة القدرة','Power management'),title:t('فقد مولّد في جزيرة كهربائية','Generator trip in an island'),
  ref:['ABB · Process Power Manager','https://new.abb.com/oil-and-gas/products/electrical/process-power-manager'],
  range:[12,28,18],label:t('حمل الجزيرة قبل الحدث','Pre-event demand')+' (MW)',
  story:t('ثلاث وحدات متساوية تتقاسم الحمل. القدرة المتاحة المستمرة لكل وحدة 10 MW. نفترض بقاء الحمل كما هو ونهمل الفواقد. بعد خروج G3 ندرس التوازن المستقر ونفصل عنه الاستجابة في الثواني الأولى.','Three identical units share load equally. Each has 10 MW of available continuous capacity. Assume unchanged demand and no losses. Compare steady balance after losing G3 with the first few seconds.'),
  explain:t('جرّب 18 ثم 25 MW. عند 18 كانت الوحدة المفقودة تنتج 6 MW. على الوحدتين تعويضها، وقد يهبط التردد مؤقتاً رغم وجود هامش نهائي. عند 25 يكون العجز المستمر 5 MW. يلزم لفهم الاستجابة الفعلية منحنى التردد وحدود صعود الحمل وأولويات الأحمال.','Compare 18 and 25 MW. At 18 the trip removes 6 MW. The two survivors must pick up that output, so frequency can dip despite final headroom. At 25 the sustained shortfall is 5 MW. Assess actual response with frequency data, ramp limits and load priorities.'),
  questions:[
   q('operation-electrical-pms-reserve',t('عند حمل 18 MW، ما الفرق بين فقد التوليد لحظة الفصل والهامش النهائي؟','At 18 MW, how do the immediate loss and final margin differ?'),[t('فقد 10 وهامش 2','Loss 10, margin 2'),t('فقد 6 وهامش 2','Loss 6, margin 2'),t('فقد 6 وعجز 6 دائم','Loss 6, sustained deficit 6')],1,t('الخرج قبل الفصل 18 ÷ 3 = 6. القدرة المتاحة بعده 20، فتزيد على الحمل بمقدار 2 MW. سرعة استجابة الحاكم تحدد جزءاً من هبوط التردد.','Output was 18 ÷ 3 = 6. Remaining capacity is 20, which exceeds demand by 2 MW. Governor response affects the frequency dip.')),
   q('operation-electrical-pms-study-load-shed',t('عند 25 MW، هل يحدّد عجز 5 MW أسماء المغذيات المفصولة؟','At 25 MW, does a 5 MW shortfall identify which feeders open?'),[t('نعم، أكبر مغذٍ دائماً','Yes, always the largest'),t('نعم، خمسة مغذيات بالضبط','Yes, exactly five feeders'),t('نحتاج أوضاع القواطع ومصفوفة الأولوية واستجابة الوحدات','Need breaker topology, priority matrix and unit response')],2,t('العجز حاصل طرح قدرات. القرار الانتقائي يتأثر بالأحمال المتصلة فعلاً ومجموعاتها وشروط الاستعادة ومنطق الحدث أو التردد.','The shortfall is a balance calculation. Selectivity depends on connected blocks, their priority, restoration criteria and event or frequency logic.')),
   q('operation-electrical-pms-study-capability',t('عادت MW إلى التوازن وبقي الجهد واطئاً. أي دليل ينقصنا؟','MW has balanced but voltage remains low. Which evidence is missing?'),[t('MVAr وتيار الحقل والحدود على منحنى القابلية','MVAr, field current and capability limits'),t('رقم أمر تشغيل الوحدة','Unit start command number'),t('مجموع MW وحده','Total MW alone')],0,t('قد تقترب الوحدة من حد الإثارة أو تيار العضو الثابت. قارن نقطة P–Q بحدود المصنّع لنفس الجهد والتبريد وراجع موضع القياس.','Field or stator current may be limiting. Compare the P–Q point against the manufacturer curve at matching voltage and cooling, and verify the metering point.'))
  ]},
 protection:{
  name:t('حمايات المولد','Protection'),title:t('لماذا ظهر تيار تفاضلي في 87G؟','Why does 87G see differential current?'),
  ref:['SEL · CT saturation and differential protection','https://selinc.com/api/download/129027/?lang=en#page=9'],
  range:[-8,8,-8],label:t('قراءة الطرف الثاني باتجاه المنطقة','Second terminal, positive into zone')+' (A)',
  story:t('راقب طوراً واحداً. وحّدنا نسب محولات التيار CT وعرفنا التيار الداخل إلى المنطقة موجباً. نستخدم متجهين على محور واحد وقراءة أولى +8 A. الإشارة السالبة تعني اتجاهاً معاكساً في هذا النموذج.','One phase, matched CT ratios. Current into the zone is positive. Use collinear phasors with the first fixed at +8 A. A negative second current indicates opposite direction in this model.'),
  explain:t('قارن −8 ثم −5 ثم +5. نحسب مجموع المتجهين للتشغيل ونصف مجموع المقدارين للكبح هنا. النقص في القياس الخارجي قد يولّد فرقاً شبيهاً بعطل داخلي. نحتاج شكل الموجة واتجاهات CT وسجل الريلي ومعادلته الخاصة للحكم.','Compare −8, −5 and +5. This example uses the magnitude of the vector sum for operate and half the sum of magnitudes for restraint. Lost measurement can mimic an internal fault. Review waveforms, CT polarity, relay records and the actual algorithm.'),
  questions:[
   q('operation-electrical-relay-gen-87g',t('يمر تيار من طرف إلى آخر. القراءتان +8 و−8. شكد تيار التشغيل والكبح؟','Through current gives +8 and −8. What are operate and restraint currents?'),['16 A / 0 A','0 A / 8 A','8 A / 8 A'],1,t('مجموع المتجهين صفر، بينما متوسط المقدارين 8 A. يرتفع الكبح مع التيار المار للمحافظة على الاستقرار عند أخطاء القياس.','Vector sum is zero while average magnitude is 8 A. Restraint increases with through current to improve stability during measurement error.')),
   q('construction-electrical-relay-ct-design',t('أثناء عطل خارجي اقتُص جزء من موجة CT الثانية. كيف تفسّر فرقاً مؤقتاً؟','The second CT waveform clips during an external fault. What might explain temporary spill?'),[t('تشبع محتمل يُراجع مع الموجة والعبء','Possible saturation, check waveform and burden'),t('عطل داخلي مؤكد من الفرق وحده','Spill alone proves an internal fault'),t('هبوط سرعة التوربين يكفي لإثبات السبب','A turbine speed dip proves the cause')],0,t('التشبّع يشوّه القياس الثانوي. قارن شكل الموجتين وتزامنهما وتشوههما مع بداية الحدث وحدود المنطقة قبل ترجيح السبب.','Saturation distorts secondary current. Compare synchronized waveforms, distortion at fault inception and zone boundaries before assigning cause.')),
   q('operation-electrical-relay-gen-87g',t('ظهر Iop = 3 A. ما الذي يثبت تسلسل عمل الحماية؟','Iop is 3 A. What establishes the actual protection sequence?'),[t('قيمة Iop فقط','Iop alone'),t('دلالة لون الشاشة','Screen colour'),t('سجل العنصر والكبح وخرج الفصل وتغذية القاطع الراجعة زمنياً','Time-aligned element, restraint, trip output and breaker feedback')],2,t('ميّز اكتشاف الحالة عن أمر الفصل وعن فتح القاطع. راجع سجل الأحداث ومخطط دائرة الفصل ومنحنى الريلي المعتمد. لا نستنتج حد تشغيل من المثال.','Separate element assertion, trip output and breaker movement. Review event records, trip circuit drawings and the approved relay characteristic. The example supplies no pickup setting.'))
  ]},
 turbine:{
  name:t('التوربين الغازي','Gas turbine'),title:t('ارتفاع تفاوت حرارة العادم','Rising exhaust temperature spread'),
  ref:['GE Vernova · Exhaust spread','https://www.gevernova.com/gas-power/resources/articles/2025/FAQ-F-class-gas-turbines-reliability'],
  range:[450,570,470],label:t('قراءة الحساس الرابع','Sensor T4')+' (°C)',
  story:t('حمل مستقر وست قراءات متزامنة حول العادم. تغيّرت T4 بعد انتقال نمط الاحتراق. اختبر أثر حساس واحد على المتوسط وعلى الفرق بين أعلى وأدنى قراءة، ثم حدّد الدليل الذي تحتاجه.','At steady load, compare six simultaneous exhaust readings. T4 changed after a combustion mode transition. Examine how one signal affects the mean and range, then identify the evidence needed.'),
  explain:t('جرّب 510 ثم 470 °C. يتغير متوسط ست قراءات بنحو 6.7 درجات، بينما يتسع الفرق من 4 إلى 42 درجة. هذا مقياس وصفي. خوارزمية المراقبة الفعلية تعتمد على طراز الوحدة وصلاحية الحساسات وتجاورها وحالة التشغيل.','Compare 510 with 470 °C. The six-point mean changes by about 6.7 degrees while the range grows from 4 to 42. This descriptive range differs from machine-specific logic that considers sensor validity, adjacency and operating state.'),
  questions:[
   q('operation-mechanical-turbines-study-temperature-spread',t('عند T4 = 470 وأعلى قراءة 512، ما الذي نعرفه؟','With T4 at 470 and a maximum of 512, what is established?'),[t('انسداد فوهة محددة','A specific nozzle is blocked'),t('الحساس الرابع تالف حتماً','T4 must be faulty'),t('مدى القراءات 42 درجة، والسبب يحتاج أدلة','The range is 42 degrees. Cause requires evidence')],2,t('افحص اتجاه القراءة زمنياً وصلاحية القناة والقراءات المجاورة عند حمل مماثل. قد يكون الانحراف قياسياً أو حرارياً حقيقياً.','Compare time trends, channel quality and neighbours at similar load. Instrument error and real thermal variation are both possible.')),
   q('operation-mechanical-turbines-study-dln-transfer',t('تزامن التفاوت مع انتقال DLN. ما المقارنة الأكثر فائدة؟','Spread coincides with DLN transfer. Which comparison helps most?'),[t('تسلسل النمط وتقسيم الوقود وقراءات العادم على محور زمني واحد','Mode sequence, fuel split and exhaust readings on one timeline'),t('عدد ساعات تشغيل السنة وحده','Annual operating hours alone'),t('آخر متوسط يومي فقط','Last daily mean alone')],0,t('الترتيب الزمني يفرّق بين قراءة شاذة سبقت الانتقال ونمط استمر بعده. قارن بانتقال سليم مماثل وبوثائق النسخة المركبة.','Timing distinguishes a pre-existing outlier from a pattern that persists after transfer. Compare a healthy equivalent transition and the installed version documentation.')),
   q('operation-mechanical-turbines-study-srv-gcv',t('أمر صمام الوقود تغيّر، فهل ثبتت استجابته؟','A fuel valve command changed. Is response proven?'),[t('نعم، الأمر دليل الحركة','Yes, command proves travel'),t('قارن الأمر بالموضع المرتجع والضغط والتدفق المتاح زمنياً','Compare command, position feedback, pressure and available flow trends'),t('نعم، ما دام الحمل ثابتاً','Yes, if load is steady')],1,t('قد تتبع إشارة الموضع الطلب بينما يختلف التدفق لتغير الضغط. افصل وظيفة تنظيم الضغط عن قياس موضع الصمام ونتيجة الاحتراق.','Position may follow demand while flow varies with pressure. Distinguish pressure regulation, measured travel and combustion response.'))
  ]}
 };
}

export function scenarioLab({viewer,maps,t,esc,btn,link,standalone,missing,toast,coach,storage=()=>localStorage}){
 const key=()=> 'eb-cases-v1:'+(viewer()?.uid||'guest');
 let who='',data={},temporary=false;
 function read(){
  if(who===key())return;
  who=key();data={};temporary=false;
  try{
   const saved=JSON.parse(storage().getItem(who));
   for(const [k,c] of Object.entries(casePack(t))){
    const r=saved?.[k];
    if(r&&Array.isArray(r.answers)&&r.answers.length<=c.questions.length&&r.answers.every(x=>Number.isInteger(x)&&x>=0&&x<3)){
     const valid=x=>Number.isInteger(x)&&x>=0&&x<=c.questions.length;
     data[k]={answers:r.answers,first:valid(r.first)?r.first:null,best:valid(r.best)?r.best:null};
    }
   }
  }catch{temporary=true}
 }
 function save(){try{storage().setItem(who,JSON.stringify(data));temporary=false}catch{temporary=true}}
 function clear(){data={};who=key();try{storage().removeItem(who)}catch{}}
 const metric=(label,n)=>`<div><bdi>${n}</bdi><small>${label}</small></div>`;
 function chart(k,v){
  const x=simulate(k,v),fmt=n=>String(+n.toFixed(1));
  let art='',stats='',note='';
  const text=(x,y,s)=>`<text x="${x}" y="${y}" text-anchor="middle">${s}</text>`;
  if(k==='pms'){
   art=[46,160,274].map((cx,i)=>`<g class="${i===2?'ex-loss':''}"><circle cx="${cx}" cy="33" r="23"/>${text(cx,38,'G'+(i+1))}<path d="M${cx} 56v12${i===2?'l16 10m-16 4v9':'v23'}"/>${text(cx,115,i===2?'OFF':fmt(x.perUnit)+' MW')}</g>`).join('')+'<path d="M22 91H298"/>';
   stats=metric(t('خرج الوحدة المفقودة','Lost output'),fmt(x.loss)+' MW')+metric(t('الهامش النهائي','Final margin'),(x.steady>0?'+':'')+x.steady+' MW')+metric(t('العجز المستمر','Sustained shortfall'),x.deficit+' MW');
   note=t('القيمة تحت كل مولّد هي حصته المطلوبة بعد الفصل.','Each remaining unit shows its required share after the trip.')+' '+(x.deficit?t('الطلب يتجاوز القدرة المتاحة.','Demand exceeds capacity.'):x.steady?t('يوجد هامش حسابي. الاستقرار العابر يحتاج دراسة مستقلة.','Static headroom exists. Transient stability requires a separate study.'):t('الطلب يساوي القدرة المتاحة.','Demand equals capacity.'));
  }else if(k==='protection'){
   art=`<rect x="96" y="22" width="128" height="76" rx="12"/><circle cx="160" cy="60" r="21"/>${text(160,65,'G')}${text(53,40,'+8 A')}${text(267,40,(v>0?'+':'')+v+' A')}<path d="M14 60H139M181 60H306M66 52l10 8-10 8${v===0?'':v>0?'M254 52l-10 8 10 8':'M244 52l10 8 -10 8'}"/>${text(160,116,'87G')}`;
   stats=metric('Iop = |I₁ + I₂|',x.op+' A')+metric('Irest = (|I₁| + |I₂|) / 2',x.rest+' A');
   note=x.op?t('ظهر فرق بين الطرفين. تحقّق من القياس وسجل الحدث قبل الاستنتاج.','Spill current exists. Check measurement quality and event records before drawing conclusions.'):t('اتزن التياران المارّان بالمنطقة.','Through currents balance.');
  }else{
   const y=n=>92-(n-450)*.54;
   art=`<path d="M16 ${y(x.mean)}H304" stroke-dasharray="4 4"/>`+x.temps.map((n,i)=>`<g class="${i===3?'ex-loss':''}"><path d="M${32+51*i} 97V${y(n)}"/><circle cx="${32+51*i}" cy="${y(n)}" r="3"/>${text(32+51*i,y(n)-10,n)}${text(32+51*i,117,'T'+(i+1))}</g>`).join('');
   stats=metric(t('المتوسط','Mean'),fmt(x.mean)+' °C')+metric(t('المدى','Range'),x.spread+' °C')+metric(t('أدنى قراءة','Minimum'),Math.min(...x.temps)+' °C');
   note=t('الخط المتقطع للمتوسط. قارن القنوات المتجاورة وسجلّ تغيرها قبل تفسير القراءة.','Dashed line shows mean. Compare neighbouring channels and trends before interpreting a reading.');
  }
  return `<svg class="ex-graph" dir="ltr" viewBox="0 0 320 128" role="img" aria-label="${esc(note)}">${art}</svg><div class="ex-metrics">${stats}</div><p>${note}</p>`;
 }
 function review(c,r,i,k){
  const q=c.questions[i],ok=r.answers[i]===q.correct;
  const m=maps.topics().find(x=>x.id===q.id);
  return `<div class="ex-comment ${ok?'':'ex-missed'}"><strong>${ok?t('إجابة صحيحة','Correct'):t('تحتاج مراجعة','Review this concept')}</strong>
   <p>${q.question}</p><small>${t('اختيارك','You chose')} · ${q.opts[r.answers[i]]}</small>${ok?'':`<p>${t('الجواب الأدق','Best answer')} · ${q.opts[q.correct]}</p>`}
   <p>${q.why}</p>${m?`<div class="ex-links">${link('roadmap/'+m.id,esc(m.title),'BookOpen','bare')}${btn('case-coach',t('ناقش مع المدرّب','Discuss with tutor'),'Sparkles','bare',k+'-'+i)}${!standalone&&m.mentor?link(m.mentor,t('اسأل خبيراً','Ask an expert'),'','bare'):''}</div>`:''}</div>`;
 }
 function challenge(c,r,k){
  const i=r.answers.length,n=c.questions.length;
  const misses=r.answers.map((x,j)=>x!==c.questions[j].correct?j:-1).filter(j=>j>=0);
  const done=i===n;
  const lead=done?`<h2>${t('نتيجتك','Your result')} <bdi>${n-misses.length} / ${n}</bdi></h2>
   <p>${t('أول محاولة','First')} ${r.first} · ${t('الأفضل','Best')} ${r.best}</p>
   <h3>${misses.length?t('خطة مراجعتك','Your review plan'):t('تمرين الإتقان','Mastery exercise')}</h3>
   <p>${misses.length?t('افتح الدروس المميزة أدناه وناقش سبب الخطأ مع المدرّب، ثم غيّر القراءة وأعد المحاولة.','Read the highlighted lessons, discuss missed decisions with the tutor and retry with a different reading.'):t('غيّر القيمة إلى الطرف الآخر من المجال. اشرح ما تغيّر، وما بقي مجهولاً، وأي سجلّ إضافي تطلبه.','Try the other end of the range. Explain what changed, what remains unknown and what evidence you would request.')}</p>
   ${misses.map(j=>review(c,r,j,k)).join('')}
   <details><summary>${t('راجع الإجابات الصحيحة','Review successful decisions')}</summary>${r.answers.map((x,j)=>misses.includes(j)?'':review(c,r,j,k)).join('')}</details>
   <div class="ex-links">${btn('case-retry',t('أعد المحاولة','Retry'),'RefreshCw','btn',k)}${standalone?'':link('pilot',t('قيّم التجربة','Rate experience'),'','bare')}</div>`:
   `${i?review(c,r,i-1,k):''}<h2>${t('اختبر قرارك','Test your judgement')} <bdi>${i+1} / ${n}</bdi></h2><p>${c.questions[i].question}</p>
   <div class="ex-choices">${c.questions[i].opts.map((o,j)=>btn('case-answer',o,'','btn soft',[k,i,j].join('-'))).join('')}</div>`;
  return lead+`<small>${temporary?t('الحفظ مؤقت في هذه الجلسة.','Temporary storage for this session.'):t('محاولات المحاكاة محفوظة على هذا الجهاز فقط.','Scenario attempts stay on this device.')}</small>`;
 }
 function page(k='pms'){
  read();
  const packs=casePack(t);if(!Object.hasOwn(packs,k))return missing();
  const c=packs[k],r=data[k]||{answers:[]},[min,max,v]=c.range;
  return `<div class="ex-lab"><nav class="ex-links" aria-label="${t('المحاكاة','Simulations')}">${Object.entries(packs).map(([id,p])=>link('sim/'+id,p.name,'',k===id?'btn':'btn soft')).join('')}</nav>
   <header><small>${t('حالة تدريبية بقراءات افتراضية. للتعلّم فقط. اتبع إجراءات موقعك المعتمدة حصراً.','Synthetic training case. For operational work follow approved site procedures.')}</small><h1>${c.title}</h1><p>${c.story}</p></header>
   <div class="ex-grid"><section class="ex-card"><label for="ex-signal">${c.label} · <output id="ex-value" for="ex-signal">${v}</output></label>
    <input id="ex-signal" type="range" dir="ltr" data-kind="${k}" min="${min}" max="${max}" value="${v}">
    <div id="ex-chart" aria-live="polite">${chart(k,v)}</div><details><summary>${t('كيف أقرأ النتائج؟','How to read the results')}</summary><p>${c.explain}</p></details>
    <a href="${c.ref[1]}" target="_blank" rel="noopener noreferrer" dir="ltr">${c.ref[0]} ↗</a></section>
    <section class="ex-card" id="ex-challenge" tabindex="-1" aria-live="polite">${challenge(c,r,k)}</section></div></div>`;
 }
 function input(el){
  if(el.id!=='ex-signal')return;
  const x=Number(el.value);
  document.querySelector('#ex-value').textContent=String(x);
  document.querySelector('#ex-chart').innerHTML=chart(el.dataset.kind,x);
 }
 function act(action,id){
  if(who!==key())return;
  const [k,i,a]=id.split('-'),packs=casePack(t);
  if(!Object.hasOwn(packs,k)||document.querySelector('#ex-signal')?.dataset.kind!==k)return;
  const c=packs[k],r=data[k]??={answers:[],first:null,best:null};
  if(action==='case-retry')r.answers=[];
  else if(action==='case-coach'){
   const q=c.questions[+i];if(!q||r.answers[i]==null)return;
   return coach(q.id,t('اشرح لي خطوة بخطوة. ','Walk me through this. ')+q.question+t(' اخترت ',' I chose ')+q.opts[r.answers[i]]+t('. ما الدليل الذي يجب مراجعته؟','. Which evidence should I check?'));
  }else if(action==='case-answer'){
   if(+i!==r.answers.length||!c.questions[i]?.opts[a]||!Number.isInteger(+a))return;
   r.answers.push(+a);
   if(r.answers.length===c.questions.length){
    const score=r.answers.filter((x,j)=>x===c.questions[j].correct).length;
    r.first??=score;r.best=Math.max(r.best||0,score);
   }
  }else return;
  save();
  const panel=document.querySelector('#ex-challenge');
  panel.innerHTML=challenge(c,r,k);panel.focus({preventScroll:true});
  if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start'});
 }
 return {page,act,input,clear};
}
