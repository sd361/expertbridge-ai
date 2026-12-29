import {simulateLab} from './engineering-suite.mjs';

// Reuse the virtual lab engine. The examples contain synthetic readings only.
const examples=[
 ['ct',['construction-electrical-relay-ct-design'],'primary',0,600,10,{primary:360,ratedP:600,ratedS:5},
  ['تيار الابتدائي','Primary current'],'A',['نسبة المحوّلة 600/5. توقّع تيار الثانوي عند نصف التيار الاسمي.','The CT is 600/5. Predict secondary current at half rated primary current.'],
  ['النموذج مثالي. عند 300 أمبير يكون الثانوي 2.5 أمبير. هذا الحساب لا يصف التشبّع.','At 300 A the ideal secondary is 2.5 A. This model omits saturation.']],
 ['phasor',['commissioning-electrical-relay-phasors'],'y',-8,8,1,{x:3,y:4},
  ['المركبة التخيّلية','Imaginary component'],'',['المركبة الحقيقية ثابتة عند 3. بدّل إشارة المركبة التخيّلية وراقب الزاوية.','Keep the real component at 3. Reverse the imaginary component and watch the angle.'],
  ['عند تغيير 4 إلى ‎−4 يبقى المقدار 5 وتنعكس إشارة الزاوية.','Changing 4 to −4 keeps the magnitude at 5 and reverses the angle.']],
 ['diff',['commissioning-electrical-relay-differential','operation-electrical-relay-gen-87g'],'i2',-10,10,0.5,{i1:8,i2:-7},
  ['التيار الثاني في المثال','Second current'],'A',['اعتبر الاتجاه إلى داخل المنطقة موجباً. التيار الأول 8 أمبير. متى ينعدم المجموع؟','Use an inward-positive reference. With the first current at 8 A, when does the sum vanish?'],
  ['عند ‎−8 أمبير تتوازن القيمتان. النموذج أحادي المحور للتوضيح ولا يحكم على فصل الريليه.','At −8 A the readings balance. This one-axis illustration cannot determine relay operation.']],
 ['reserve',['operation-electrical-pms-reserve','operation-electrical-pms-study-load-shed'],'load2',0,25,1,{cap1:30,load1:22,cap2:25,load2:20},
  ['حمل الوحدة الثانية','Unit 2 load'],'MW',['الوحدة الأولى تحمل 22 من 30 ميغاواط. قدرة الثانية 25. كيف يتغيّر الهامش مع حملها؟','Unit 1 carries 22 of 30 MW. Unit 2 has 25 MW available. How does its load change the margin?'],
  ['الهامش الحسابي يساوي مجموع القدرة المتاحة ناقص الحمل. سرعة الاستجابة وقيود الشبكة تحددان ما يمكن توفيره فعلاً.','Headroom is available capacity less load. Response speed and network constraints affect deliverability.']],
 ['loop',['commissioning-instrumentation-instruments-hart-calibration'],'ma',4,20,0.5,{low:0,high:80,ma:12},
  ['تيار الإشارة','Loop current'],'mA',['مدى القياس الخطي من 0 إلى 80. حرّك المؤشر إلى منتصف مدى التيار.','The linear measurement range is 0 to 80. Move the slider to the midpoint of the current range.'],
  ['عند 12 ملي أمبير تكون القراءة 40، لأن الجزء الفعّال من المدى يبدأ عند 4 ملي أمبير.','At 12 mA the value is 40 because the live range begins at 4 mA.']],
 ['spread',['operation-mechanical-turbines-fuel-dln'],'d',480,540,1,{a:500,b:505,c:495,d:510},
  ['قراءة الحساس الرابع','Fourth sensor reading'],'°C',['القراءات الأخرى 500 و505 و495 درجة مئوية. قارن تغيّر المتوسط بفرق أعلى وأدنى قراءة.','Other readings are 500, 505 and 495 °C. Compare how the mean and range change.'],
  ['يتأثر المدى بقراءة متطرفة واحدة. هذا فرق حسابي بسيط، وتقييم التوربين يعتمد على خوارزمية المصنّع.','One extreme reading can drive the range. This is a simple difference. Turbine evaluation depends on the OEM algorithm.']],
 ['evm',['mg-earned','mg-earned-evm-analysis','tool-earned','mg-pro-ev-rules'],'ev',0,130,5,{pv:100,ev:80,ac:90},
  ['القيمة المكتسبة EV','Earned value EV'],'',['القيمة المخططة 100 والكلفة الفعلية 90 بالوحدة نفسها. جرّب قيمة مكتسبة 95.','Planned value is 100 and actual cost is 90 in the same units. Try an earned value of 95.'],
  ['عند 95 تكون كفاءة التكلفة أعلى من 1 وكفاءة الجدول أقل من 1. أنجزنا قيمة أكبر مما أنفقنا، وأقل مما خططنا.','At 95, CPI exceeds 1 while SPI stays below 1. Earned work exceeds the cost but falls short of the plan.']]
];
const fixed=x=>Number(x.toFixed(2)).toString();
const arabicLabels={
 ct:['تيار الثانوي المثالي','النسبة'],phasor:['المقدار','الزاوية'],reserve:['هامش الوحدة الأولى','هامش الوحدة الثانية','الهامش الكلي النظري'],
 spread:['المتوسط','أعلى قراءة ناقص أدناها'],loop:['القيمة المقاسة PV','نسبة المدى']
};
export function sample(id,value,ar=false){
 const spec=examples.find(s=>s[0]===id);
 if(!spec||!Number.isFinite(value)||value<spec[3]||value>spec[4])throw Error('invalid');
 return simulateLab(id,{...spec[6],[spec[2]]:value}).map(([k,v,u],i)=>{
  const label=ar&&arabicLabels[id]?.[i]||k;
  return label+' = '+fixed(v)+(u?' '+u:'');
 }).join('   ·   ');
}
export function miniLab(m,i,t,esc,link){
 if(m.edited||i!==0)return '';
 const spec=examples.find(s=>s[1].includes(m.id));if(!spec)return '';
 const [id,,key,min,max,step,defaults,label,unit,question,explanation]=spec;
 return `<section class="st-sim"><h3>${t('جرّب بنفسك','Try it yourself')}</h3>
  <p>${t(...question)}</p>
  <label><span>${t(...label)} <bdi>${defaults[key]} ${unit}</bdi></span>
   <input type="range" dir="ltr" data-mini="${id}" data-unit="${unit}" min="${min}" max="${max}" step="${step}" value="${defaults[key]}"></label>
  <output dir="auto" aria-live="polite">${esc(sample(id,defaults[key],t(true,false)))}</output>
  <details><summary>${t('تفسير النتيجة','Interpret the result')}</summary><p>${t(...explanation)}</p></details>
  ${link('engineering-lab/'+id,t('غيّر كل القيم في المختبر','Change all inputs in the lab'),'CircuitBoard','bare')}
 </section>`;
}
export function adjustLab(el,ar=false){
 const wrap=el.closest('.st-sim');
 wrap.querySelector('bdi').textContent=el.value+' '+el.dataset.unit;
 wrap.querySelector('output').textContent=sample(el.dataset.mini,Number(el.value),ar);
}
