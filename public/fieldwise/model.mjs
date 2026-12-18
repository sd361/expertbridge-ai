// Pure functions. Nothing here reads browser storage, contacts a service or operates devices.
import {areas,parseNumber} from '../practice.mjs';
export const tracks=areas.slice(0,6);
export const track=id=>tracks.find(x=>x.id===id);
const groups=[
 ['commission',/\b(?:jb|terminal|wiring|marshalling|i\/o|loop check|channel)\b|توصيل|صندوق|قناة|قناه|واير|ترمينال|لوب جيك/],
 ['logic',/\b(?:plc|pms|dcs|permissive|interlock|cmd|feedback|52a|52b|valve|command|close|opening|closing)\b|انترلو|انتر لو|سماح|استجاب|امر |يغلق|غلق|فيدباك|صمام|كلوز/],
 ['loop',/\b(?:transmitter|scaling|frozen|pt|lt|milliamp|instrument)\b|[0-9]\s*ma\b|مرسل|ترانسم|حساس|ملي امبير|ثابتة|مجمدة/],
 ['pump',/\b(?:pump|suction|discharge|npsh)\b|مضخ|بمب|طرد|سحب/],
 ['power',/\b(?:load|mw|mwh|generator|turbine|gtpp|gt|generation)\b|مولد|توربين|حمل|توليد|طاقة/],
 ['protection',/\b(?:ct|relay|current|vcb|breaker|switchgear|protection|trip|overcurrent|differential)\b|قاطع|بريكر|تيار|ريلي|حماي|سويج|ترب/]
];
export function recommend(text){
 const clean=String(text||'').slice(0,1500).toLowerCase().normalize('NFKC').replace(/[إآأ]/g,'ا').replace(/[ً-ٟـ]/g,'').replace(/[٠-٩]/g,x=>x.charCodeAt(0)-1632);
 return groups.filter(([,re])=>re.test(clean)).map(([id])=>id);
}
export function spec(id,en=false){
 const t=(a,b)=>en?b:a;
 const x=(a,b,u,example,kind='number')=>({name:t(a,b),unit:u,example:String(example),kind});
 const bit=(a,b,key,n)=>x(a,b,key,n,'bit');
 switch(id){
 case 'logic':return {
  name:t('طلب غلق بلا استجابة','Close request without feedback'),
  model:'REQ × PERM → CMD  |  FB',example:t('أمر غلق القاطع ظاهر على PMS لكن الحالة لم تتغيّر.','The PMS shows a close command but the breaker status did not change.'),
  inputs:[bit('طلب الغلق','Close request','REQ',1),bit('شرط السماح المجمّع','Combined permissive','PERM',1),bit('الأمر المسجّل','Recorded command','CMD',1),bit('إشارة الغلق الراجعة','Closed feedback','FB',0)],
  basis:t('قارن لقطات لنفس الحدث. النموذج التدريبي يفترض أمرًا مستمرًا وشرط سماح واحدًا مجمّعًا.','Use the same event window. The exercise assumes a maintained command and one aggregate permissive.'),
  evidence:[t('سجلّ الأحداث بترتيب الطلب ثم الأمر ثم الاستجابة','Sequence of events for request, command and feedback'),t('تعريف الإشارات وزمن النبضة في مخطط المنطق المعتمد','Signal definitions and pulse duration in the approved logic diagram')],
  question:t('كيف أميّز طلب الغلق عن خرج الأمر وعن إشارة الوضع في سجلّ الأحداث؟','How can I distinguish the close request, output and position feedback in a sequence of events?')};
 case 'protection':return {
  name:t('مقارنة التيار','Current comparison'),model:'I₁ = I₂ × (P ÷ S)',example:t('قراءة تيار الريليه لا تطابق سجل الحمل.','Relay current differs from the load log.'),
  inputs:[x('الابتدائي الاسمي','Primary rating','A',400),x('الثانوي الاسمي','Secondary rating','A',5),x('تيار الثانوي المسجّل','Logged secondary','A',3),x('سجلّ الابتدائي','Primary log','A',260)],
  basis:t('لنفس الطور واللحظة، بافتراض محوّل تيار مثالي. تأكّد أن القراءة الثانية مسجّلة فعلاً على جهة الثانوي.','Use one phase and timestamp. Assume an ideal CT and confirm the relay record is in secondary amperes.'),
  evidence:[t('نسبة محوّل التيار ومصدر القراءة','CT ratio and measurement source'),t('الطور وتوقيت القراءتين ووحداتهما','Phase, time and units for both readings')],
  question:t('كيف أتحقق من جهة قياس تيار الريليه قبل مقارنة القراءتين؟','How do I identify the relay current basis before comparing logs?')};
 case 'loop':return {
  name:t('إشارة مرسل ضغط خطّي','Linear pressure signal'),model:'4–20 mA  →  bar',example:t('قراءة مرسل الضغط تختلف عن شاشة HMI.','Pressure transmitter disagrees with the HMI.'),
  inputs:[x('بداية المدى','Range low','bar',20),x('نهاية المدى','Range high','bar',100),x('تيار الإشارة','Signal','mA',12),x('قراءة الشاشة','Display','bar',55)],
  basis:t('لإشارة ضغط خطّية متزايدة. لا يجري استقراء قيم خارج المدى.','Rising linear pressure signals only. Values outside the span are not extrapolated.'),
  evidence:[t('وحدة القياس والمدى ونمط التحويل في وثيقة المرسل','Transmitter units, range and scaling type'),t('وقت العيّنة وحالة جودة القراءة على الشاشة','Timestamp and display quality flag')],
  question:t('كيف أحوّل إشارة خطية إلى ضغط عندما لا يبدأ المدى من الصفر؟','How do I scale a linear signal with a nonzero lower range?')};
 case 'pump':return {
  name:t('تغيّر فرق ضغط المضخّة','Pump pressure change'),model:'ΔP = Pout − Pin',example:t('فرق ضغط المضخّة انخفض بين قراءتين.','The pump pressure rise dropped between readings.'),
  inputs:[x('السحب الأول','Suction 1','bar',2),x('الطرد الأول','Discharge 1','bar',8),x('السحب الثاني','Suction 2','bar',1.5),x('الطرد الثاني','Discharge 2','bar',6)],
  basis:t('قارن نفس مواضع القياس ومرجع الضغط. الرقم لا يثبت التكهّف أو وجود عطل ميكانيكي.','Use the same taps and pressure reference. This comparison cannot establish cavitation or a mechanical fault.'),
  evidence:[t('مرجع الضغط ومواضع القياس','Reference pressure and measurement points'),t('سجلّ التدفق والسرعة لكل فترة','Recorded flow and speed at both times')],
  question:t('ما الذي يثبته تغيّر فرق الضغط، وما البيانات الناقصة قبل تفسير السبب؟','What does a pressure change show and which comparison data is missing?')};
 case 'power':return {
  name:t('طاقة وردية التوليد','Generation log'),model:'E = P₁t₁ + P₂t₂',example:t('مراجعة طاقة المولد عند تغيّر الحمل.','Review generator energy after a load change.'),
  inputs:[x('الحمل الأول','First load','MW',24),x('الفترة الأولى','First interval','h',2),x('الحمل الثاني','Second load','MW',36),x('الفترة الثانية','Second interval','h',2)],
  basis:t('فترتان متتابعتان بقدرة ثابتة داخل كل فترة. استخدم نفس أساس القياس في الفترتين.','Two consecutive constant-power intervals, on the same metering basis.'),
  evidence:[t('وقت البداية والنهاية لكل فترة','Start and end of each interval'),t('أساس القياس، إجمالي أم صافي','Meter basis, gross or net')],
  question:t('متى يختلف متوسط الحمل الموزون بالزمن عن المتوسط البسيط؟','When does time-weighted load differ from the simple average?')};
 case 'commission':return {
  name:t('مطابقة وثيقتَي الحلقة','Loop schedule comparison'),model:'TAG  →  JB  →  I/O',example:t('قناة الإدخال على الشاشة تختلف عن جدول الحلقة.','Channel ID differs across two records.'),
  inputs:[x('الصندوق في جدول الحلقة','Scheduled box','JB','JB-12','code'),x('القناة في جدول الحلقة','Scheduled channel','I/O','AI-05','code'),x('الصندوق في الوثيقة الثانية','Second box','JB','JB-12','code'),x('القناة في الوثيقة الثانية','Second channel','I/O','AI-07','code')],
  basis:t('اختر نفس الجهاز في وثيقتين. تتم مقارنة الرموز حرفياً مع تجاهل حالة الأحرف والمسافات الخارجية فقط.','Use the same instrument in two documents. Compare exact codes ignoring case and surrounding spaces.'),
  evidence:[t('رقم الجهاز وإصدار كل وثيقة','Tag and revision of each document'),t('مرجع صندوق الربط ورقم قناة البطاقة','Box identifier and I/O card channel')],
  question:t('شلون أوثّق اختلاف رقم القناة بين مخطط الحلقة وقائمة الإشارات؟','How should I record a channel mismatch between the loop sheet and I/O list?')};
 default:return null;
 }
}
export const sample=id=>spec(id)?.inputs.map(f=>f.example);
const digits=n=>String(Number(n.toFixed(6)));
export function analyze(id,raw,en=false){
 const t=(ar,eng)=>en?eng:ar;
 const s=spec(id,en);
 if(!s||!Array.isArray(raw)||raw.length!==4)return null;
 const error=msg=>({error:msg});
 const out=(v,title,metrics,note)=>({id,v,title,metrics,note,question:s.question,lab:'lab/'+id+'/'+v});
 const invalid=t('أكمل الحقول الأربعة بقيم صحيحة.','Complete all four inputs with valid readings.');
 if(raw.some(v=>!['number','string'].includes(typeof v)||!String(v).trim()||String(v).length>32))return error(invalid);
 if(id==='commission'){
  const [a,b,c,d]=raw.map(v=>String(v).trim().toUpperCase());
  if(![a,b,c,d].every(v=>/^[A-Z0-9_./:-]+$/.test(v)))return error(t('استعمل رموزاً إنجليزية وأرقاماً مثل AI-05.','Use short alphanumeric codes such as AI-05.'));
  const box=a===c,ch=b===d;
  return out(ch?1:0,box&&ch?t('الرموز متطابقة','Codes agree'):t('يوجد اختلاف بين الوثيقتين','Records disagree'),[
   ['JB',box?'=':'≠'],['I/O',ch?'=':'≠']],t('المقارنة تخص الوثائق وحدها. حالة التوصيل الفعلي غير معروفة.','Document comparison only. Physical wiring remains unverified.'));
 }
 const vals=raw.map(parseNumber);
 if(!vals.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e7&&Math.abs(x*1e6-Math.round(x*1e6))<1e-6))return error(invalid);
 const [a,b,c,d]=vals;
 const m=(x,unit)=>digits(x)+' '+unit;
 if(id==='logic'){
  if(!vals.every(v=>v===0||v===1))return error(invalid);
  const cmd=a*b;
  return out(c===1&&d===0?1:!c&&d?3:!a?2:0,c!==cmd?t('الأمر المسجّل يختلف عن النموذج','Command differs from the model'):c!==d?t('الأمر وإشارة الوضع مختلفان','Command and feedback differ'):t('القيم متوافقة في اللقطة','Values agree in this snapshot'),
   [['REQ × PERM',cmd],['CMD',c],['FB',d]],
   !b&&a?t('الطلب موجود وشرط السماح غير متحقق في السجل.','A request is present and the logged permissive is absent.'):t('ترتيب الأحداث وزمن الإشارة قد يغيّران تفسير هذه اللقطة. لا تثبت اللقطة سبب العطل.','Timing and pulse duration matter. One snapshot cannot establish the fault cause.'));
 }
 if(id==='protection'){
  if(a<=0||b<=0||c<0||d<0)return error(t('أدخل نسباً موجبة وقراءات غير سالبة.','Ratings must be positive and readings nonnegative.'));
  const r=a/b,p=c*r,delta=Math.abs(p-d);
  return out(delta<1e-7?1:0,t('مقارنة على جهة الابتدائي','Primary-side comparison'),[['P/S',digits(r)],['I₁',m(p,'A')],['|ΔI|',m(delta,'A')]],t('الفرق حسابي. لا يحدّد سلامة الريليه ولا دقّة المحوّل.','A difference does not establish relay condition or CT accuracy.'));
 }
 if(id==='loop'){
  if(a>=b)return error(t('نهاية المدى يجب أن تكون أكبر من بدايته.','Upper range must exceed lower range.'));
  if(c<4||c>20)return error(t('التيار خارج المدى الخطي لهذا النموذج. راجع نوع الإشارة وجودتها في السجل.','Signal outside the model span. Review the signal type and quality flag in the record.'));
  const f=(c-4)/16,p=a+(b-a)*f;
  return out(a===0?1:0,t('مقارنة قيمة الضغط','Pressure comparison'),[['Span',m(100*f,'%')],['PV',m(p,'bar')],['|Δ|',m(Math.abs(p-d),'bar')]],t('القيمة المحسوبة مبنية على المدى المُدخل. لا تحدد سبب أي اختلاف.','Calculated from the entered range. The source of any discrepancy remains unknown.'));
 }
 if(id==='pump'){
  const x=b-a,y=d-c;
  return out(Math.abs(y-x)<1e-7?1:y>x?2:0,t('فرق الضغط في القراءتين','Pressure rise in both records'),[['ΔP₁',m(x,'bar')],['ΔP₂',m(y,'bar')],['Δ',m(y-x,'bar')]],s.basis);
 }
 if(id==='power'){
  if(b<=0||d<=0||a<0||c<0||b+d>24)return error(t('استخدم مدداً موجبة لا تتجاوز يوماً بالمجموع وقدرات توليد غير سالبة.','Use positive durations totaling at most 24 hours and nonnegative generation.'));
  const energy=a*b+c*d;
  return out(a>c?3:b===d?0:1,t('طاقة الفترتين ومتوسط القدرة','Interval energy and average power'),[['E₁',m(a*b,'MWh')],['E',m(energy,'MWh')],['P avg',m(energy/(b+d),'MW')]],t('الطاقة تقديرية إذا تغيّرت القدرة داخل الفترة.','Energy is an estimate if power varied within either interval.'));
 }
}
export function question(id,v,en=false){
 if(!track(id)||!Number.isInteger(v)||v<0||v>3)return '';
 return spec(id,en).question+' [EB-'+id+'-'+(v+1)+']';
}
