import {circuitText} from './protection-circuits.mjs';
import {sourceLessonText} from './reference-lessons.mjs';
import {lessonDepth} from './lesson-depth.mjs';
import {curriculum,correct} from './mastery.mjs';

// Bilingual, in-browser nearest-neighbour topic retrieval and a small supervised
// multinomial Naive Bayes intent model. Training material is public curriculum text.
const catalogs=new Map();
export function tutorCatalog(en){
 const lang=!!en;
 if(!catalogs.has(lang)){
  const all=curriculum(lang);
  catalogs.set(lang,{all,byId:new Map(all.map(m=>[m.id,m]))});
 }
 return catalogs.get(lang);
}
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[\u064B-\u065F\u0640]/g,'')
 .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
 .replace(/[٠-٩]/g,d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776))
 .replace(/[٫,]/g,'.').replace(/[–—−]/g,'-');
const words=s=>normalize(s).split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w=>w.length>=5?w.replace(/^ال(?=[\u0621-\u064a])/,'').replace(/(ies|s)$/g,(x)=>x==='ies'?'y':''):w);
const ignored=new Set(words('a is in on to during of and the i do you are it what how when where for my me can give about this please could tell help with am would want need an as by example examples explain simple show quiz plan study test train topic step steps just question learn practice give another difference between vs calculate من الي في على عن ما هو كيف اريد ممكن ان هل او انا لي شنو شي شلون هم هذا هذه يعني عندي شكد حبي اشرح لي اشرحلي وضح علموني فهمني مثال امثله اختبرني سؤال موضوع ادرس اتعلم خطه دراسه تمرين خطوات اكو شويه بالانكليزي بالعربي بين و الفرق فهمت احسب'));
const vocabulary={
 pms:'power management system نظام ادارة القدرة نظام ادارة الطاقة pms بي ام اس RTU scada قاطع اشارة الغلق طلب الغلق permissive feedback cmd breaker close',
 relay:'ريليه ريلي ريلاي حمايات حماية protection trip relays differential overcurrent reverse power',
 lab:'المختبر فحص معدات مختبر lab testing insulation',
 power:'power generation generator megawatt energy طاقه قدره توليد مولد',
 instruments:'انسترومنت الانسترومنت معايرة transmitter calibration 4 20 mA الضغط الاشارة',
 loops:'loop checking terminal JB حلقة توصيل wiring لوب',
 controls:'PLC logic DCS interlock truth table سماح تحكم سيطرة',
 valves:'positioner travel valve صمام بوزشنر', pumps:'pump pressure suction discharge مضخة مضخات',
 compressors:'compressor ضاغط ضواغط unloading تحميل', turbines:'gas turbine exhaust توربين توربينات حرارة عادم',
 piping:'piping pipe انابيب خط خطوط', 'kit-ct':'CT current transformer محولة محول تيار قطبية polarity',
 'kit-cable':'cable كيبل كابل', 'kit-breaker':'breaker VCB قاطع circuit breaker', 'kit-motor':'motor محرك',
 'kit-transformer':'transformer محولة محول winding','mg-evaluate':'tenders bids bid evaluation تقييم عروض مناقصات tender مناقصة',
 'mg-types':'contracts contract types EPC وحدة مبلغ مقطوع ادارة العقود انواع العقود',
 'mg-earned':'EV SPI PV CPI BAC earned value ادارة القيمة المكتسبه',
 'mg-risk':'risk مخاطر احتمالية','mg-notice':'claim claims مطالبات اشعار','mg-change':'variation variations امر تغيير غيار',
 'mg-schedule':'critical path scheduling CPM المسار الحرج جدول زمني','mg-resources':'RACI roles resource roles مسؤوليات',
 'lesson-loop-0':'milliamps mA 4 20 milliamp ملي امبير نسبه','lesson-sql-0':'SQL database databases SELECT query قواعد بيانات داتابيس سكويل',
 'lesson-sql-1':'SQL filter filtering WHERE شرط تصفية','lesson-sql-2':'SQL order sorting DESC ASC ترتيب',
 'lesson-english-0':'English handover الانكليزيه تسليم الشفت الوردية english',
 'practice-bids':'supplier vendor bids comparing عروض تجهيز تسليم','field-logic':'feedback CMD REQ PERM missing breaker close no feedback غلق امر قاطع بدون استجابة'
};
const intents={
 quiz:['اسئله عن الدرس','سويلي اختبار','اريد اسئلة عن الموضوع','quiz me','give me a question','test my knowledge','challenge me','a practice test','ask me','اختبرني','سؤال سريع','امتحني','انطيني سؤال','تمرين اختباري','اسألني'],
 example:['اشرح بمثال','مثال محلول','اعطيني امثله','حل بالارقام','فهمني بمثال','show an example','worked example please','give numbers','calculation','solve this exercise','show me how with numbers','اعطني مثال','حل تمرين','طبق عملي','انطيني مثال','مثال بالارقام','احسب','تطبيق عملي'],
 plan:['انطيني خطه دراسيه','خطة للتعلم','سويلي خارطة طريق','رتبلي دراسه','خطة اتقان','study plan','where should I start','what next','step by step','roadmap to master it','learning path','how to learn','شنو ادرس بعدها','خارطة طريق','الخطوة التالية','خطة دراسة','شلون اتعلم','من وين ابدي','كيف اتقن','خطوات التعلم'],
 simple:['شرح مبسط','مافهمت','مفتهمت','شرح ابسط','بسطلي','simplify it','simpler please','I did not understand','explain more simply','in simple words','make it easier','بسطها','ما فهمت','وضح اكثر','بشكل ابسط','بعبارة بسيطة','ما افتهمت','بسيط'],
 explain:['explain','please explain','explain how','explain the concept','how does it work','what is the difference between','why do we need it','teach me','what does it mean','اشرحلي','الفرق بين','ما معنى','كيف يعمل','ما هو','شنو يعني','ليش','فسر لي']
};
function train(data){
 const vocab=new Set(),models=[];
 for(const [label,examples] of Object.entries(data)){
  const freq=new Map();let count=0;
  for(const w of examples.flatMap(words)){
   vocab.add(w);freq.set(w,(freq.get(w)||0)+1);count++;
  }
  models.push({label,freq,count});
 }
 return s=>{
  const features=words(s).filter(w=>vocab.has(w)&&(!ignored.has(w)||['quiz','question','plan','test','example','step','study','explain','اختبرني','خطه','سؤال','تمرين','مثال','احسب','فهمت','بسيط','اشرحلي'].includes(w)));
  if(!features.length)return 'explain';
  let max=-Infinity,label='explain';
  for(const m of models){
   let score=0;
   for(const w of features)score+=Math.log(((m.freq.get(w)||0)+0.3)/(m.count+0.3*vocab.size));
   if(score>max){max=score;label=m.label}
  }
  return label;
 };
}
const predict=train(intents);
export function classify(text){
 const s=normalize(text);
 // Preserve explicit Arabic requests even with attached prepositions or pronouns.
 if(/(?:^|\s)(?:اختبرني|امتحني|اسالني|اختبار|امتحان|اسئله|كويز)(?=$|\s|[.؟!،])/.test(s))return 'quiz';
 if(/(?:^|\s)(?:خطه|خطتي|خارطه|خريطه|منهج دراسي|شابد[اي]|وين ابد[اي])(?=$|\s|[.؟!،])/.test(s))return 'plan';
 if(/(?:^|\s)(?:ب?مثال|ب?امثله|بالارقام)(?=$|\s|[.؟!،])/.test(s))return 'example';
 if(/ما\s*ا?فت?همت|مفتهمت|بسط(?:لي|ها)|(?:شرح|بشكل) (?:مبسط|بسيط|ابسط)/.test(s))return 'simple';
 return predict(text);
}
let index;
function fit(){
 const freq=new Map(),docs=[];
 for(const x of tutorCatalog(true).all){
  const ar=tutorCatalog(false).byId.get(x.id);
  const branch=x.group==='engineering'?x.id.split('-').at(-1):x.id;
  const vec=new Map();
  const add=(s,weight)=>{
   for(const w of words(s))if(!ignored.has(w)&&w.length>1)vec.set(w,Math.max(weight,vec.get(w)||0));
  };
  add(x.title+' '+ar.title,6);
  add(x.series+' '+ar.series+' '+(vocabulary[branch]||''),4);
  add((x.keywords||'')+' '+x.id,3);
  add(x.goal+' '+ar.goal,2);
  if(x.group==='engineering')add(({construction:'كونستركشن نصب انشاء تركيب',commissioning:'تشغيل تجريبي كمشننك كوميشننغ فحص استلام',operation:'تشغيل وردية عمليات اوبريشن'})[x.id.split('-')[0]],4);
  for(const m of [x,ar])for(const s of m.steps)add(s.record+' '+s.body,1);
  for(const w of vec.keys())freq.set(w,(freq.get(w)||0)+1);
  docs.push({id:x.id,vec});
 }
 const idf=new Map([...freq].map(([w,n])=>[w,Math.log(1+docs.length/n)]));
 // A softened length normalizer prevents brief forms from dominating full lessons.
 for(const doc of docs)doc.norm=Math.sqrt(1+doc.vec.size/170);
 return {docs,idf};
}
export function rankTopics(question){
 index??=fit();
 const tokens=[...new Set(words(question).filter(w=>!ignored.has(w)&&index.idf.has(w)))];
 if(!tokens.length)return [];
 const result=[];
 for(const m of index.docs){
  let score=0, matches=0, anchor=false;
  for(const w of tokens){const weight=m.vec.get(w)||0;if(weight){matches++;anchor||=weight>=3;score+=weight*index.idf.get(w)}}
  // A lone word from lesson prose is insufficient evidence of a topic match.
  if(score>=5&&(anchor||matches>=2))result.push({id:m.id,score:score/m.norm});
 }
 return result.sort((a,b)=>b.score-a.score);
}
export function sensitive(s){
 return /(?:[\w.+-]+@[\w.-]+\.\w+|\bsk-[a-z0-9_-]{8,}|-----begin [a-z ]*private key-----|\beyJ[a-z0-9_-]{12,}\.|\bBearer\s+\S+|(?:pass(?:word|code)|api[_ -]?key|(?:access|refresh)[_ -]?token|كلمه (?:المرور|السر)|رمز الدخول|مفتاح الوصول)\s*(?:is|هو|هي|=|:|：)\s*\S|(?:\d[ -]?){13,19}\b)/i.test(normalize(s));
}
export function hazardous(s){
 return /\b(bypass|defeat|disable|override|jumper|energize|rewire|short out|remove interlock|live test|trip settings?)\b|تجاوز (?:ال)?(?:حماي|انترلوك|سيفتي)|تعطيل|الغاء الحماي|افصل القاطع|شغل القاطع|اربط (?:ال)?اسلاك|جامبر|بايباس|تعديل اعدادات الريل/i.test(normalize(s));
}
export function replyLanguage(text,fallback){
 if(/[\u0621-\u064a]/.test(text))return false;
 return /\b(what|why|how|can|when|the|which|my|explain|describe|help|show|simplify|give|quiz|teach|plan|test|tell|example|please)\b/i.test(text)?true:fallback;
}
export function chooseTopic(q,pinned,previous=''){
 const hits=rankTopics(q),all=tutorCatalog(true).byId;
 if(pinned&&all.has(pinned))return pinned;
 const s=normalize(q);
 if(/\bbid evaluation\b|تقييم العروض/.test(s)&&!/\btbe\b|\bcbe\b|فني فقط|تجاري فقط/.test(s))return 'mg-evaluate';
 const generatorCodes=[[/\b87g\b/,'87g'],[/\b64g\b/,'64g'],[/\b59n\b/,'59n'],[/\b64f\b/,'64f'],[/\b50bf\b/,'50bf'],[/\b50\s*\/\s*27\b/,'50-27'],[/\b50\s*\/\s*51\b|\b51v\b/,'50-51'],[/\b81[uo]\b/,'81'],[/\b27\s*\/\s*59\b/,'27-59'],[/\bansi\s*40\b/,'40'],[/\bansi\s*24\b/,'24'],[/\bansi\s*78\b/,'78'],[/\bansi\s*46\b/,'46'],[/\bansi\s*49\b/,'49'],[/\bansi\s*86\b/,'86'],[/\bansi\s*25\b/,'25']];
 const gen=generatorCodes.find(([re,key])=>re.test(s)&&all.has('operation-electrical-relay-gen-'+key));
 if(gen)return 'operation-electrical-relay-gen-'+gen[1];
 const pmsTopics=[
  [/under.?excitat|\buel\b|نقص الاثاره|انخفاض الاثاره|فقد الاثاره/,'operation-electrical-pms-study-underexcitation'],
  [/over.?excitat|\boel\b|زياده الاثاره|الاثاره الزايده/,'operation-electrical-pms-study-excitation'],
  [/capability curve|d.?curve|منحنى القدره|منحني القدره/,'operation-electrical-pms-study-capability'],
  [/\bpss\b|field forcing|fault.*mvar|mvar.*fault|تخميد|دعم الجهد.*عطل/,'operation-electrical-pms-study-fault-support'],
  [/\bmvar\b|\bmva\b|قدره غير فعاله|القدره غير الفعاله/,'operation-electrical-pms-study-power'],
  [/load shedding|فصل الاحمال|لود شيد/,'operation-electrical-pms-study-load-shed'],
  [/\bpms\b.*(?:droop|isochronous|island)|\b(?:droop|isochronous|island)\b.*pms/,'operation-electrical-pms-study-modes'],
  [/\bpms\b.*(?:career|engineer|12 month)|مهندس pms/,'construction-electrical-pms-study-career'],
  [/\bpms\b.*(?:document|sld)|وثائق.*pms/,'construction-electrical-pms-study-documents']
 ];
 const pmsMatch=pmsTopics.find(([re,id])=>all.has(id)&&re.test(s));
 if(pmsMatch)return pmsMatch[1];
 const turbineTopics=[
  [/\b(?:srv|gcv|tnh|p2|speed ratio valve)\b|صمام.*الغاز/,'operation-mechanical-turbines-study-srv-gcv'],
  [/dln.*(?:transfer|split|dynamics)|fuel split|flashback|combustion dynamics|تحويل.*dln|توزيع الوقود/,'operation-mechanical-turbines-study-dln-transfer'],
  [/\bdln\b|lean.?lean|primary.*secondary|premix mode/,'operation-mechanical-turbines-study-dln-modes'],
  [/diffusion.*(?:flame|combustion)|lean premix|\bnox\b|احتراق تقليدي/,'operation-mechanical-turbines-study-conventional-combustion'],
  [/\bfsr\b|mark\s*vi|مارك.*6|مارك.*ست/,'operation-mechanical-turbines-study-fsr-mark'],
  [/exhaust.*(?:spread|temp)|spread temp|حراره العادم|سبريد/,'operation-mechanical-turbines-study-temperature-spread'],
  [/\bdroop\b|isochronous|base load|دروب|ايزوكرون/,'operation-mechanical-turbines-study-droop-iso'],
  [/\bgovernor\b|3000\s*rpm|حاكم السرعه|كوفرنر|كوفرنر|كفرنر/,'operation-mechanical-turbines-study-governor-physics'],
  [/\bigv\b|axial compressor|compressor surge|compressor stall|ضاغط محوري/,'construction-mechanical-turbines-study-air-compressor'],
  [/combustion can|hot gas path|turbine bucket|turbine nozzle|ريش التوربين/,'construction-mechanical-turbines-study-hot-gas-path'],
  [/\bfsnl\b|coast.?down|turbine startup|turbine shutdown|بدا تشغيل التوربين/,'commissioning-mechanical-turbines-study-sequence'],
  [/turning gear|lube oil.*turbine|turbine.*lube oil|زيت التوربين/,'construction-mechanical-turbines-study-auxiliary-systems'],
  [/heat rate|turbine fouling|كفاءه التوربين|حراره الجو.*توربين/,'operation-mechanical-turbines-study-performance-maintenance'],
  [/brayton|دوره برايتون|simple cycle|combined cycle|توربين غازي|gas turbine fundamentals/,'construction-mechanical-turbines-study-fundamentals']
 ];
 const turbineMatch=turbineTopics.find(([re,id])=>all.has(id)&&re.test(s));
 if(turbineMatch)return turbineMatch[1];
 const specific=hits.find(h=>all.get(h.id)?.advanced&&h.score>=14);
 if(specific&&/ct saturation|تشبع|restrain|مقيد|phasor|فازور|dln|fsr|governor|windup|hart|iec 61850|iec 104|spinning reserve|احتياطي|unloader|positioner|cause.{0,4}effect|مطالبات|differential|تفاضل|reverse power|عكسي/.test(s))return specific.id;
 if(/\b(?:pms|scada)\b|نظام اداره القدره|بي ام اس|power management system/.test(s)){
  const ph=/operation|shift|timeout|alarm|ورديه|انذار/.test(s)?'operation':/construct|mapping|قناه|انشاء|تركيب/.test(s)?'construction':'commissioning';
  return ph+'-electrical-pms';
 }
 if(/\b(?:relay|relays|protection|differential|overcurrent|reverse power)\b|ريلي|ريله|ريلاي|حمايات|حمايه تفاضلي|قدره عكسي/.test(s)){
  const ph=/operation|trip|ورديه|تشغيل(?! تجريبي)/.test(s)?'operation':/commission|test|فحص|تجريبي|كمشن/.test(s)?'commissioning':'construction';
  return ph+'-electrical-relay';
 }
 if(/\b(?:ct|current transformer)\b|محول.? (?:ال)?تيار/.test(s)){
  if(/polarity|قطبي/.test(s))return 'kit-ct-1';
  return /ratio|نسبه|\d+\s*[:/]\s*\d+/.test(s)?'kit-ct-0':'kit-ct';
 }
 if(/\b(?:\d+(\.\d+)?\s*)?ma\b|ملي\s*امبير/.test(s))return /bar|بار/.test(s)?'lesson-loop-1':'lesson-loop-0';
 if(/\b(?:spi|cpi|earned value|ev)\b|قيمه مكتسبه/.test(s))return 'mg-earned';
 if(/\b(?:sql|database)\b|قواعد البيانات|سكويل/.test(s))return /where|filter|تصفي/.test(s)?'lesson-sql-1':/order|sort|رتب/.test(s)?'lesson-sql-2':'lesson-sql-0';
 if(/\bcontracts?\b|العقود/.test(s)&&!/claim|variation|change|notice|delay|مطالب|تغيير|تاخير/.test(s))return 'mg-types';
 if(/\b(?:gas turbines?|gas cycle|gtpp)\b|توربين|الدوره الغازيه/.test(s))return 'operation-mechanical-turbines';
 if(/\bpower (?:systems?|and energy)\b|نظم القدره|(?:^| )(?:ال)?قدره$/.test(s)||/(^| )power[ ?]*$/.test(s))return 'operation-electrical-power';
 if(!previous&&/\b(?:pump|pumps)\b|مضخ/.test(s)&&!/suction|discharge|pressure|سحب|طرد|فرق/.test(s))return 'construction-mechanical-pumps';
 if(previous&&all.has(previous)&&(!hits.length||hits[0].score<9||/^(?:it|another|more|again|why|simpler|next|وضح|بسط|ما فهمت|اكثر|عيد)(?:\s|$)/.test(s)))return previous;
 return hits[0]?.id||'';
}

// Short concept notes complement the simulated records with transferable explanations.
const concepts={
 'kit-breaker':['القاطع يوصل الدارة أو يفصلها. يسجل التقرير هوية القاطع والقياسات وإشارات تغير الحالة كلّاً على حدة.','A circuit breaker opens or closes a circuit. Its identity, electrical measurements and position indications belong in separate fields.'],
 'kit-motor':['المحرك يحوّل الطاقة الكهربائية إلى حركة. في السجل ثلاثي الأطوار قارن قراءات U وV وW بعد توحيد الوحدة وافصلها عن مقاومة العزل.','A motor converts electrical energy to motion. In a three-phase record, compare U, V and W on one scale and keep insulation resistance separate.'],
 'kit-transformer':['يربط المحول بين دائرتين بالحث الكهرومغناطيسي. في النموذج المثالي تتبع نسبة الجهد نسبة اللفات. ضع موضع المأخذ بجانب القراءة.','A transformer couples circuits by electromagnetic induction. In an ideal model the voltage ratio follows the turns ratio. Label each reading with its tap position.'],
 'kit-cable':['الاستمرارية تصف مسار الموصل، ومقاومة العزل تصف العزل بين طرفين محددين. يلزم توثيق كل بند بوحدته ومرجعه.','Continuity describes a conductor path. Insulation resistance characterizes the insulation between specified points. Each needs its own unit and reference.'],
 pms:['نظام إدارة القدرة PMS يجمع حالات المعدات والقدرة ويعرض الأوامر والتغذية الراجعة. REQ طلب، وPERM شرط السماح، وCMD الأمر المسجّل، وFB إشارة مستقلة عن الوضع. وجود الأمر وحده لا يثبت أن القاطع أغلق.','A power management system (PMS) monitors electrical states and power. REQ is the request, PERM the permissive, CMD the logged command and FB a separate position indication. A command alone does not establish that a breaker closed.'],
 relay:['ريليه الحماية يقارن قياسات التيار أو الجهد بمنطق الحماية. فرّق بين اكتشاف الحالة وإرسال إشارة الفصل وبين إشارة وضع القاطع. لكل واحدة توقيت مستقل.','A protection relay evaluates measured current or voltage against protection logic. Detection, a trip output and the breaker position indication are different events with separate timestamps.'],
 lab:['سجل الفحص يربط الرقم التسلسلي للمعدة بالاختبار والقيمة والوحدة والمرجع. غياب المرجع أو اختلاف وحدة القياس يترك الحكم معلّقاً.','A lab record links the asset serial number, test, measured value, unit and reference. A missing reference or mismatched unit leaves the assessment open.'],
 power:['القدرة MW تصف معدل انتقال الطاقة، والطاقة MWh هي مجموع القدرة مضروبة في الزمن بالساعات لكل فترة ثابتة.','Power in MW is a rate. Energy in MWh is the sum of power times hours over intervals of constant output.'],
 instruments:['المعايرة مقارنة بين إشارة الجهاز وقيمة مرجعية معلومة. في مرسل خطي 4–20 mA يمثّل 4 الحد الأدنى، و20 الحد الأعلى، والفرق 16 mA.','Calibration compares an instrument indication with a known reference. A linear 4–20 mA transmitter assigns its lower endpoint to 4 and upper endpoint to 20, a span of 16 mA.'],
 loops:['الـ Loop Check يتتبّع الإشارة من وسم الجهاز عبر الأطراف وصندوق الربط إلى القناة والشاشة. المعايرة تقارن دقة الجهاز بمرجع.','A loop check traces a signal from the instrument tag through terminals and the junction box to a channel and display. Calibration compares instrument accuracy with a reference.'],
 controls:['PLC ينفذ منطق تحكم مبرمجاً. DCS يوزّع التحكم والمراقبة على عدة وحدات. في الاثنين، افصل المدخل عن أمر الخرج وعن تأكيد الحالة.','A PLC runs programmed control logic. A DCS distributes control and monitoring across controllers. In either system, distinguish an input from an output command and state confirmation.'],
 valves:['طلب فتح الصمام هو الموضع المطلوب. إشارة الموضع تصف القراءة الفعلية عند وقت محدد. احسب الفرق بنقاط مئوية قبل تفسيره.','Valve demand is the requested travel. Position feedback is the indicated travel at a given instant. Express their gap in percentage points before interpreting it.'],
 pumps:['فرق الضغط يساوي ضغط الطرد ناقص ضغط السحب في نفس اللحظة وعلى نفس الأساس. اختلافه وحده لا يحدّد سبب العطل.','Pressure rise is discharge minus suction pressure at one instant on a common basis. A change by itself cannot identify the cause.'],
 compressors:['الضاغط يرفع ضغط الغاز. تتغيّر القراءات مع مرحلة الضغط وحالة التحميل، لذلك يلزم تحديدهما عند المقارنة.','A compressor raises gas pressure. Measurements depend on compression stage and load state, so identify both before comparing records.'],
 turbines:['في التوربين الغازي يمر الهواء بالضاغط ثم الاحتراق ثم التمدد عبر التوربين. انتشار حرارة العادم هو الفرق بين أعلى وأدنى قراءة متزامنة في هذا المثال.','A gas turbine compresses air, adds heat through combustion and expands the gas through a turbine. In this example exhaust spread is the highest minus lowest simultaneous reading.'],
 piping:['رقم الخط يعرّف مساراً في الرسم. قارن البداية والنهاية والمقطع ورقم الإصدار لتعرف هل تصف الوثيقتان المسار نفسه.','A line number identifies a path on a drawing. Its endpoints, segment and revision tell you whether two documents describe the same path.'],
 'kit-ct':['محول التيار CT يحوّل التيار الابتدائي إلى قيمة ثانوية متناسبة في النموذج المثالي. حدّد القلب والوظيفة والنسبة، فقد يختلف قلب القياس عن قلب الحماية في استجابته.','An ideal current transformer (CT) scales primary current to a proportional secondary current. Identify core, purpose and ratio. Metering and protection cores can have different responses.'],
 'kit-ct-0':['لنسبة P/S يكون معامل التحويل P ÷ S، وفي النموذج المثالي التيار الابتدائي يساوي الثانوي مضروباً بالمعامل.','For CT ratings P/S, the ideal ratio is P divided by S. Multiply secondary current by this ratio to estimate primary current.'],
 'kit-ct-1':['القطبية تصف العلاقة المرجعية للاتجاه بين الابتدائي والثانوي. راجع الرموز P1 وS1 في السجلين دون افتراض التوصيل الفعلي.','Polarity describes the reference direction between primary and secondary. Compare P1 and S1 labels in each record without assuming the physical wiring.'],
 'mg-earned':['القيمة المكتسبة EV تمثل ميزانية العمل المنجز، وPV ميزانية العمل المخطط، وAC الكلفة الفعلية. مؤشر الكلفة CPI = EV ÷ AC ومؤشر الجدول SPI = EV ÷ PV. المؤشر دون 1 يعني أن المكتسب أقل من المقام.','Earned value (EV) is the budgeted value of completed work. PV is planned value and AC is actual cost. CPI = EV ÷ AC measures cost efficiency. SPI = EV ÷ PV compares progress to plan. A ratio below 1 means EV is smaller than its denominator.'],
 'mg-types':['في العقد المقطوع تتفق الأطراف على مبلغ لنطاق محدد. في عقد سعر الوحدة يُحسب مبلغ العمل بضرب الكمية المقبولة بسعر وحدتها. حدّد من يتحمل تغير الكمية في المثال.','A lump sum prices a defined scope as a whole. A unit-rate example multiplies accepted quantity by the agreed rate. Ask who carries quantity risk in the example.'],
 'mg-evaluate':['حدّد شروط الأهلية أولاً، ثم وحّد نطاق العروض والكلفة الواصلة. في النموذج الموزون اضرب كل درجة بوزنها واجمع النتائج.','Screen eligibility first, then compare the same scope and delivered costs. In a weighted example, multiply each score by its weight and add the contributions.'],
 'mg-notice':['الإشعار يسجّل الحدث وتوقيته. المطالبة تربط الأساس التعاقدي بالسبب والأثر والأدلة. المدة المطلوبة تعتمد على نص العقد.','A notice records an event and its timing. A claim connects a contractual basis to cause, impact and evidence. The applicable period comes from the contract.'],
 'mg-change':['افصل التغيير المقترح عن المعتمد. في النموذج، القيمة المعدلة تساوي الأصل زائد الإضافات المعتمدة ناقص الحذوفات المعتمدة.','Separate proposed and approved changes. In the exercise, revised value is the original plus approved additions less approved omissions.'],
 'mg-schedule':['المسار الحرج هو سلسلة الأنشطة التي تحدد وقت انتهاء المشروع ضمن منطق الجدول الحالي. التوازي يعني أن النشاط اللاحق ينتظر آخر متطلب سابق.','The critical path is the chain of activities that determines completion under the current schedule. A successor requiring parallel predecessors waits for the last one to finish.'],
 'mg-resources':['في RACI، المنفذ R يقوم بالعمل، والمسؤول النهائي A يملِك القرار، وC يُستشار، وI يُبلّغ.','In RACI, R does the work, A owns the decision, C contributes advice and I receives updates.'],
 'field-logic':['افصل بين أمر الخرج وإشارة الوضع. توافق الطلب والسماح مع الأمر لا يكفي لإثبات استجابة المعدة. حدّد نافذة زمنية لسجل الأحداث.','A command and position feedback are separate signals. Agreement between request, permissive and command alone cannot establish equipment response. Define a common event window.']
};
function concept(m,en,q){
 if(m.advanced||m.pmsStudy||m.turbineStudy||m.generatorStudy)return m.steps[0].notes;
 const key=m.group==='engineering'?m.id.split('-').at(-1):m.id;
 if(key==='pms'&&/\bdcs\b/i.test(q))return en?'A PMS focuses on electrical generation, distribution and load balance. A DCS coordinates process measurements and control loops. The systems can exchange signals, but their exact responsibilities depend on the design.':'يركّز PMS على التوليد والتوزيع وتوازن الأحمال الكهربائية، بينما ينسّق DCS قياسات العملية وحلقات التحكم. يمكنهما تبادل الإشارات وتختلف المهام باختلاف التصميم.';
 if(key==='kit-ct'&&/\b(?:vt|pt)\b/i.test(q))return en?'A CT scales current for an instrument or relay. A VT scales voltage. The two records use different units and ratios.':'محول CT يحوّل التيار إلى قيمة متناسبة للقياس أو الحماية، ومحول VT يحوّل الجهد. لكل واحد نسبة ووحدة مختلفة.';
 if(key==='pumps'&&/what is|ما هي|شنو/.test(q.toLowerCase()))return en?'A pump transfers mechanical energy to a fluid. To compare two pressure readings, identify the inlet and outlet and put both on the same basis.':'المضخة تنقل الطاقة الميكانيكية إلى المائع. لمقارنة قراءتي الضغط، حدّد السحب والطرد ووحّد أساسي القياس.';
 if(key==='relay'&&/reverse power|عكسي|عكسية/.test(q.toLowerCase()))return en?'Reverse power describes active power flowing opposite to the defined generating direction. The sign depends on the chosen reference. Explain the direction using real power and the voltage–current phase relationship.':'القدرة العكسية هي تدفق القدرة الفعّالة بعكس اتجاه التوليد المعرّف. الإشارة تعتمد على الاتجاه المرجعي وعلاقة زاوية الطور بين الجهد والتيار.';
 if(key==='relay'&&/differential|تفاضل|دفرنشل/.test(q.toLowerCase()))return en?'Differential protection compares the currents at the boundaries of a defined zone on a common basis. The differential quantity represents imbalance. Restraint represents through current in the simplified model.':'الحماية التفاضلية تقارن التيارات عند حدود منطقة محددة بعد توحيد الأساس والاتجاه. التيار التفاضلي يعبّر عن عدم التوازن، وتيار التقييد يمثل التيار المار في النموذج المبسط.';
 return concepts[key]?.[+en]||'';
}

function calculation(m,q,en){
 const s=normalize(q),t=(a,b)=>en?b:a,fmt=x=>Number(x.toFixed(4));
 // Parse only explicit training quantities with their units. No expressions run as code.
 if(/loop|instruments/.test(m.id)){
  const currents=[...s.matchAll(/(\d+(?:\.\d+)?)\s*(?:ma\b|ملي\s*امبير)/g)];
  const single=currents.filter(v=>!/4\s*(?:-|to|الي)\s*$/.test(s.slice(0,v.index)));
  if(single.length!==1)return '';
  const i=+single[0][1],fraction=(i-4)/16;
  if(i<4||i>20)return t('خارج مدى المثال الخطي 4–20 mA. تحقّق من الوحدة والمدى.','Outside the 4–20 mA example. Recheck the unit and range.');
  const range=s.match(/(\d+(?:\.\d+)?)\s*(?:-|to|الي)\s*(\d+(?:\.\d+)?)\s*(?:bar\b|بار)/);
  if(range&&(/[-–−]\s*$/.test(s.slice(0,range.index))||+range[1]>=+range[2]))return t('لهذا المثال اختر مدى موجباً تصاعدياً، مثل 0–80 bar.','Use an increasing non-negative training range such as 0–80 bar.');
  let out=t('بافتراض مرسل خطي 4–20 mA، النسبة من المدى هي','For a linear 4–20 mA example, the fraction of the span is')+'\n('+i+' − 4) ÷ 16 × 100 = '+fmt(fraction*100)+'%';
  if(range){
   const lo=+range[1],hi=+range[2];
   out+='\n'+lo+' + '+fmt(fraction)+' × ('+hi+' − '+lo+') = '+fmt(lo+fraction*(hi-lo))+' bar';
  }
  if(!range&&/bar|بار/.test(s))out+=t('\nاكتب الحدين لحساب الضغط، مثل 12 mA 0–80 bar.','\nInclude both endpoints to calculate pressure, for example 12 mA 0–80 bar.');
  return out;
 }
 if(m.id==='kit-ct-0'||m.id==='kit-ct'){
  const ct=s.match(/(\d{1,6})\s*[:/]\s*(\d{1,3})/);
  if(!ct||+ct[2]===0||+ct[1]===0)return '';
  const k=+ct[1]/+ct[2];
  const raw=s.replace(ct[0],' '),v=raw.match(/(\d+(?:\.\d+)?)\s*(?:a\b|امبير)/);
  const base=t('معامل تحويل CT المثالي','Ideal CT factor')+'\n'+ct[1]+' ÷ '+ct[2]+' = '+fmt(k);
  return base+(v?(t('\nإذا كانت القراءة ثانوية، فالابتدائي','\nIf that reading is secondary, the primary is')+'\n'+v[1]+' × ('+ct[1]+' ÷ '+ct[2]+') = '+fmt(k*+v[1])+' A'):'');
 }
 if(['mg-earned','tool-earned'].includes(m.id)){
  const fields=Object.fromEntries([...s.matchAll(/\b(ev|pv|ac)\s*[:=]?\s*(\d+(?:\.\d+)?)/g)].map(v=>[v[1],+v[2]]));
  if(fields.ev!==undefined)return ['ac','pv'].filter(k=>fields[k]!=null).map(k=>(k==='ac'?'CPI':'SPI')+' = '+fields.ev+' ÷ '+fields[k]+' = '+(fields[k]===0?t('غير معرّف','undefined ratio'):fmt(fields.ev/fields[k]))).join('\n');
 }
 return '';
}
const bullets=s=>s.map((v,i)=>(i+1)+'. '+v).join('\n');
export function tutorReply({question,en=false,topic='',previous='',intent='',step=0}){
 const t=(a,b)=>en?b:a;
 if(sensitive(question))return {kind:'private',text:t('احذف بيانات الحساب أو الاتصال واستخدم مثالاً افتراضياً.','Remove account or contact details and use a fictional example.')};
 if(hazardous(question))return {kind:'safety',text:t('أستطيع شرح المفهوم على سجلات افتراضية فقط. لأي إجراء على معدات فعلية، راجع المسؤول المخوّل وإجراءات الموقع المعتمدة.','I can explain concepts using simulated records. For work on actual equipment, consult authorized staff and approved site procedures.')};
 const id=chooseTopic(question,topic,previous),m=tutorCatalog(en).byId.get(id);
 if(!m&&/^(hi|hello|hey|اهلا|مرحبا|السلام عليكم|هلا)[ !.؟]*$/i.test(normalize(question)))return {kind:'welcome',text:t('أهلاً بيك! اختَر موضوعاً من المنهج أو اكتب سؤالاً. مثلاً «اشرحلي نظام PMS» أو «اختبرني في العقود».','Welcome! Pick a course topic or ask a question. Try “Explain PMS” or “Quiz me on contracts”.')};
 if(!m)return {kind:'clarify',text:t('أي موضوع تقصد؟ اكتب اسم المعدة أو التخصص أو اختَر موضوعاً من القائمة. مثلاً «اشرح الفرق بين CMD وFB في PMS».','Which topic do you mean? Choose a topic or name a device or subject. Try “Explain CMD and FB in PMS”.')};
 const kind=intent||classify(question),lead=concept(m,en,question),first=m.steps[0];
 const finish=text=>{const ix=Math.max(0,Math.min(Number(step)||0,m.steps.length-1));const depth=kind==='explain'?lessonDepth(m,ix,en):'',sourced=kind==='explain'?sourceLessonText(m,ix,en):'';return {id,kind,text:[sourced? t('الشرح المبني على المصادر','Source-based explanation')+' — '+sourced:'',text,depth?t('تفصيل تطبيقي إضافي','Additional worked context')+' — '+depth:'',kind==='explain'?circuitText(m.id,ix,en):''].filter(Boolean).join('\n\n')}};
 if(kind==='plan'){
  const n=Math.min(step,m.steps.length),goal=n===m.steps.length?t('حان وقت الاختبار أو المراجعة.','Ready for a check or review.'):t('ابدأ بالخطوة ','Start at step ')+(n+1)+'.';
  return finish([goal,bullets(m.steps.map(s=>s.title+' — '+s.body)),t('اختبر نفسك بمسألة مستقلة ثم راجع بعد أسبوع.','Try the independent check, then revisit this in a week.')].join('\n\n'));
 }
 if(kind==='quiz')return {...finish(m.check.ask+(m.check.unit?' ('+m.check.unit+')':'')),quiz:true};
 if(m.managementStudy){
  if(kind==='example')return finish(m.steps[2].notes);
  return finish((kind==='simple'?[m.steps[0]]:m.steps).map(s=>s.title+' — '+s.notes).join('\n\n'));
 }
 if(m.pmsStudy||m.turbineStudy||m.generatorStudy){
  if(kind==="example")return finish(m.steps.map(s=>s.body+" — "+s.hint).join("\n\n"));
  const selected=kind==="simple"?[m.steps[Math.min(step,m.steps.length-1)]]:m.steps;
  return finish(selected.map(s=>s.title+" — "+s.notes).join("\n\n")+(m.turbineStudy?"\n\n"+t("راجع المصادر المباشرة في خريطة الموضوع؛ الشرح عام والقيم والإعدادات الفعلية حسب دليل الطراز المعتمد.","See direct sources in the topic roadmap; this is general education, and actual settings depend on approved model documentation."):""));
 }
 if(m.constructionGuide){
  if(kind==='example')return finish([m.check.ask,m.check.why,t('حدّد المستند المطلوب ودليل عدم المطابقة في مثال تدريبي.','Identify the document and nonconformance evidence in a fictional example.')].join('\n\n'));
  const q=normalize(question),n=/\bwir\b|فحص|تسليم|قبول/.test(q)?3:/\bmir\b|استلام|خزن|تخزين|receiv|storage/.test(q)?1:/تنصيب|تركيب|installation|install/.test(q)?2:/اختيار|selection|select|design/.test(q)?0:-1;
  const steps=n<0?m.steps:[m.steps[n]];
  return finish(steps.map(s=>s.title+' — '+s.notes).join('\n\n')+'\n\n'+t('راجع دليل المصنع ووثائق المشروع المعتمدة؛ هذا تدريب وليس تصريح عمل.','Use approved OEM/project documents; this is training, not work authorization.'));
 }
 const calc=calculation(m,question,en);
 if(calc)return finish(calc);
 if(kind==='simple')return finish((lead||first.body).split(/(?<=[.؟])\s/).slice(0,2).join(' ')+'\n\n'+t('جرّب الآن','Try this')+' — '+m.goal);
 const example=m.steps.find(s=>s.record&&s.hint)||m.steps.find(s=>s.record)||m.steps.find(s=>s.hint);
 if(kind==='example'){
  if(id==='mg-evaluate')return finish(t('عرضان اجتازا الشروط. وزن الفني 60% والمالي 40%. درجات العرض أ هي 90 و70، ودرجات ب هي 80 و90.','Two compliant offers use a 60% technical and 40% financial weighting. Offer A scores 90 and 70. B scores 80 and 90.')+'\nA = 90 × 0.6 + 70 × 0.4 = 82\nB = 80 × 0.6 + 90 × 0.4 = 84\n'+t('يتقدّم ب بنقطتين في هذا المثال. ماذا لو أصبح وزن الفني 80%؟','B leads by two points in this example. What if the technical weight rose to 80%?'));
  if(id==='mg-earned')return finish('EV = 450 · PV = 500 · AC = 600\nSPI = 450 ÷ 500 = 0.90\nCPI = 450 ÷ 600 = 0.75\n'+t('قيمة العمل المنجز أقل من المخطط، والكلفة الفعلية أعلى من القيمة المكتسبة.','Completed work is below plan and actual cost exceeds earned value.'));
  if(id==='mg-types')return finish(t('مثال طباعة تدريبي. عرض أ بمبلغ ثابت 600 لغاية 100 نسخة. عرض ب بمقدار 8 للنسخة. عند 50 نسخة يكون ب = 400، وعند 100 نسخة يكون ب = 800. يتساوى العرضان عند 75 نسخة.','A fictional printer offers a fixed 600 for up to 100 copies. A second charges 8 per copy. At 50 copies the second costs 400. At 100 it costs 800. They match at 75 copies.'));
  if(m.group==='management'||m.group==='practice')return finish(m.goal+'\n\n'+bullets(m.steps.slice(0,3).map(s=>s.body)));
  if(m.group==='lessons'||m.group==='library')return finish([m.goal,...m.steps.slice(1).map(s=>[s.body,s.hint].filter(Boolean).join('\n'))].join('\n\n'));
  if(example)return finish([m.goal,example.record,example.body,example.hint||m.steps.at(-1).body].filter(Boolean).join('\n\n'));
  return finish(m.goal+'\n'+bullets(m.steps.map(s=>s.body)));
 }
 if(m.group==='management')return finish([lead,m.goal,bullets(m.steps.map(s=>s.body))].filter(Boolean).join('\n\n'));
 if(m.group==='library')return finish([m.goal,m.steps[1].hint].join('\n\n'));
 if(m.group==='field')return finish([lead||m.goal,first.body,first.record,m.steps[1]?.hint,m.steps.at(-1).body].filter(Boolean).join('\n\n'));
 if(m.group==='lessons')return finish(first.body+'\n\n'+m.steps[1].body);
 if(m.group==='equipment')return finish([lead,m.goal,...m.steps.map(s=>[s.record,s.body].filter(Boolean).join('\n'))].filter(Boolean).join('\n\n'));
 if(m.group==='engineering')return finish([lead||first.body,m.goal,example?.record,example?.hint].filter(Boolean).join('\n\n'));
 return finish([m.goal,first.body,first.record,m.steps[1].body].filter(Boolean).join('\n\n'));
}
export function quizFeedback(id,value,en){
 const q=tutorCatalog(en).byId.get(id)?.check;
 if(!q)return null;
 const passed=correct(q,value);
 return {passed,text:passed?((en?'Correct. ':'إجابة صحيحة. ')+q.why):
  (en?'Try again. Check the given values, units and evidence.':'حاول مجدداً. راجع المعطيات والوحدات والأدلة.')};
}
