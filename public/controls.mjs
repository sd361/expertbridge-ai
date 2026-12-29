import {parseNumber} from './practice.mjs';
import {findTopic} from './project-course.mjs';
const fields=(...list)=>list.map(([initial,ar,en])=>({initial,label:[ar,en]}));
const stat=(ar,en,value)=>({label:[ar,en],value});
export const tools=[
 {id:'bids',topic:'evaluate',icon:'ListChecks',name:['مقارنة العروض','Bid comparison'],
 fields:fields([70,'الحد الفني من 100','Technical threshold /100'],[60,'وزن الفني %','Technical weight %'],
 [85,'أ · الدرجة الفنية','A · Technical score'],[11000,'أ · الكلفة الموحّدة','A · Evaluated price'],
 [78,'ب · الدرجة الفنية','B · Technical score'],[10000,'ب · الكلفة الموحّدة','B · Evaluated price'],
 [65,'ج · الدرجة الفنية','C · Technical score'],[9000,'ج · الكلفة الموحّدة','C · Evaluated price']),
 info:['مثال لثلاثة عروض مستوفية للشروط الإلزامية. بعد اجتياز الحد الفني، تُجمع الدرجة الفنية بوزنها مع نسبة أقل كلفة مؤهلة إلى كلفة العرض مضروبة في وزن السعر و100. اعتمد قواعد المناقصة الفعلية عند التقييم.','Three bids meet the mandatory conditions. For bids meeting the technical threshold, add the weighted technical score to 100 × lowest eligible cost / bid cost × price weight. Apply the published tender method for real evaluations.'],
 run([gate,w,...a]){
  const bids=[0,2,4].map(i=>({tech:a[i],cost:a[i+1]}));
  if(gate>100||w>100||bids.some(b=>b.tech>100||!b.cost))return null;
  const best=Math.min(...bids.filter(b=>b.tech>=gate).map(b=>b.cost));
  const scores=bids.map(b=>b.tech>=gate?b.tech*w/100+best/b.cost*(100-w):null);
  return scores.map((v,i)=>stat('العرض '+'أبج'[i],'Bid '+'ABC'[i],v??['دون الحد الفني','Below threshold']));
 }},
 {id:'payment',topic:'ipc',icon:'NotebookPen',name:['صافي المستخلص','Interim payment'],
 fields:fields([100000,'أعمال مقبولة تراكمية','Cumulative accepted work'],[5000,'تغييرات مستحقة إضافية','Additional eligible changes'],[5,'نسبة الاستقطاع %','Retention %'],[10000,'استرداد سلفة تراكمي','Cumulative advance recovery'],[70000,'صافي معتمد سابقاً','Previously certified net']),
 info:['يُحسب الاستقطاع على الأعمال والتغييرات معاً، ثم يُخصم الاسترداد والسابق. المثال دون ضريبة أو سقف استقطاع. القيمة السالبة فرق للمراجعة.','Retention applies to work plus changes. Deduct recovery and previous net. This example excludes tax and retention caps. Review any negative balance.'],
 run([work,changes,rate,recovery,prior]){
  if(rate>100)return null;
  const gross=work+changes,held=gross*rate/100,net=gross-held-recovery;
  return [stat('الاستقطاع','Retention',held),stat('صافي تراكمي','Cumulative net',net),stat('صافي الفترة','Period net',net-prior)];
 }},
 {id:'earned',topic:'earned',icon:'ChartNoAxesCombined',name:['مؤشرات الأداء','Earned value'],
 fields:fields([1000,'ميزانية الإكمال BAC','Budget at completion'],[600,'المخطط PV','Planned value'],[500,'المكتسب EV','Earned value'],[625,'التكلفة الفعلية AC','Actual cost']),
 info:['مؤشر الكلفة CPI = EV ÷ AC ومؤشر الجدول SPI = EV ÷ PV. انحراف الكلفة CV = EV − AC وانحراف الجدول SV = EV − PV. تُمثَّل الانحرافات بوحدات الميزانية، والشرطة تعني تعذّر القسمة.','CPI = EV / AC and SPI = EV / PV. Cost variance CV = EV − AC and schedule variance SV = EV − PV. Both use budget units. A dash means the ratio cannot be computed.'],
 run([bac,pv,ev,ac]){
  if(!bac||pv>bac||ev>bac)return null;
  return [stat('كفاءة الكلفة CPI','CPI',ac?ev/ac:null),stat('أداء الجدول SPI','SPI',pv?ev/pv:null),stat('انحراف الكلفة CV','Cost variance CV',ev-ac),stat('انحراف الجدول SV','Schedule variance SV',ev-pv)];
 }},
 {id:'change',topic:'change',icon:'SquarePen',name:['قيمة العقد المعدّلة','Revised contract'],
 fields:fields([120000,'قيمة العقد الأصلية','Original value'],[15000,'إضافات معتمدة','Approved additions'],[4000,'حذوفات معتمدة','Approved omissions'],[5000,'إضافات معلّقة','Pending additions']),
 info:['القيمة المعدلة تساوي الأصل مع الإضافات المعتمدة ناقص الحذوفات المعتمدة. تُعرض الإضافات قيد الدراسة منفصلة.','Revised value equals the original plus approved additions less approved omissions. Pending additions are shown separately.'],
 run([base,added,omitted,pending]){
  if(!base||omitted>base+added)return null;
  return [stat('صافي التغيير','Net change',added-omitted),stat('القيمة المعدّلة','Revised value',base+added-omitted),stat('معلّق خارج الإجمالي','Pending, excluded',pending)];
 }}
];
// Additional academy calculators run locally, use synthetic data and never authorize contractual outcomes.
export const academyTools=[
 {id:'cash-flow',topic:'ipc',icon:'ChartNoAxesCombined',name:['التدفق النقدي','Cash flow'],
 fields:fields([50000,'الرصيد الافتتاحي','Opening cash'],[80000,'المقبوضات','Cash inflows'],[110000,'المدفوعات','Cash outflows']),
 info:['معادلة الرصيد الختامي: الافتتاحي + المقبوضات − المدفوعات. لا تستخدم الفواتير غير المدفوعة كمقبوضات.','Closing cash = opening cash + receipts − payments. Do not treat uncertified or unpaid invoices as cash receipts.'],
 run([a,b,c]){return [stat('صافي الحركة','Net movement',b-c),stat('الرصيد الختامي','Closing cash',a+b-c)]}},
 {id:'delay-damages',topic:'delay',icon:'CalendarClock',name:['محاكاة غرامات التأخير','Delay damages scenario'],
 fields:fields([8,'الأيام المفترضة الخاضعة للحساب','Assumed chargeable days'],[2000,'المبلغ لكل يوم','Rate/day'],[10000,'السقف المفترض','Assumed cap']),
 info:['حساب افتراضي فقط: الأصغر بين حاصل ضرب الأيام في المعدل والسقف. يجب التحقق من الاستحقاق والتمديد والإعفاءات والنص والقانون قبل تطبيق أي مبلغ.','Illustrative arithmetic only: lesser of days × rate and cap. Entitlement, EOT, exceptions, terms and law must be verified before applying any amount.'],
 run([days,rate,cap]){return [stat('قبل السقف','Before cap',days*rate),stat('الحساب بعد السقف','Capped arithmetic',Math.min(days*rate,cap))]}},
 {id:'forecast',topic:'earned',icon:'Gauge',name:['توقع الكلفة النهائية EAC','Cost forecast EAC'],
 fields:fields([1000000,'BAC الميزانية','Budget BAC'],[400000,'AC الكلفة الفعلية','Actual cost AC'],[750000,'ETC كلفة المتبقي','Estimate to complete ETC']),
 info:['EAC = AC + ETC؛ VAC = BAC − EAC. تقدير ETC هنا مستقل ويجب تحديثه وفق التقدم والمخاطر.','EAC = AC + ETC; VAC = BAC − EAC. ETC here is an independent estimate and should be updated for progress and risk.'],
 run([bac,ac,etc]){return [stat('EAC','EAC',ac+etc),stat('VAC','VAC',bac-ac-etc)]}},
 {id:'cpm',topic:'schedule',icon:'CalendarClock',name:['محاكاة المسار الحرج CPM','CPM path simulation'],
 fields:fields([4,'مدة A','A duration'],[5,'مدة B بعد A','B after A'],[6,'مدة C متوازية','Parallel C'],[2,'مدة D بعد B وC','D after B and C']),
 info:['شبكة تدريب ثابتة: A ثم B، بالتوازي مع C، ثم D بعد الاثنين. المدة = max(A+B,C)+D. الهامش لكل مسار = الفرق بين أطول مسار ومدته. تقويم موحد دون قيود.','Fixed training network: A then B, in parallel with C, then D after both. Duration = max(A+B,C)+D. Path float is longest path minus path duration. One calendar, no constraints.'],
 run([a,b,c,d]){const max=Math.max(a+b,c);return [stat('مدة المشروع','Project duration',max+d),stat('هامش A-B','A-B float',max-a-b),stat('هامش C','C float',max-c)]}},
 {id:'progress-curve',topic:'earned',icon:'ChartNoAxesCombined',name:['قياس التقدم الموزون','Weighted progress'],
 fields:fields([20,'وزن التصميم %','Engineering weight %'],[100,'إنجاز التصميم %','Engineering completion %'],[40,'وزن الشراء %','Procurement weight %'],[50,'إنجاز الشراء %','Procurement completion %'],[40,'وزن التنفيذ %','Construction weight %'],[0,'إنجاز التنفيذ %','Construction completion %']),
 info:['اجمع حاصل ضرب وزن كل حزمة في إنجازها مقسوماً على 100. الأوزان مجموعها 100 والإنجاز قابل للتحقق بالأدلة.','Sum each package weight times completion divided by 100. Weights total 100; progress must be supported by evidence.'],
 run([a,b,c,d,e,f]){if(Math.abs(a+c+e-100)>1e-6||[a,b,c,d,e,f].some(x=>x>100))return null;return [stat('التقدم الكلي %','Overall progress %',(a*b+c*d+e*f)/100)]}},
 {id:'risk-emv',topic:'risk',icon:'ShieldCheck',name:['المخاطر: القيمة النقدية المتوقعة','Risk expected monetary value'],
 fields:fields([20,'احتمال الحدث %','Event probability %'],[100000,'أثر مالي مفترض','Assumed financial impact']),
 info:['EMV = الاحتمال × الأثر. ليس أسوأ حالة أو تقديراً مؤكداً للاحتياطي.','EMV = probability × impact; not worst-case loss or guaranteed reserve.'],
 run([p,x]){if(p>100)return null;return [stat('القيمة المتوقعة','Expected monetary exposure',p*x/100)]}},
 {id:'evm-scenarios',topic:'earned',icon:'ChartNoAxesCombined',name:['EVM — توقعات EAC وTCPI','EVM — EAC scenarios and TCPI'],
 fields:fields([10000,'BAC','BAC'],[5000,'PV','PV'],[4200,'EV','EV'],[5000,'AC','AC'],[6300,'ETC من الحزم','Bottom-up ETC']),
 info:['تحليل تدريبي متعدد الفرضيات: EAC عند كلفة متبقية مخططة، استمرار CPI، ضغط CPI×SPI، وAC+ETC. TCPI لهدف BAC أو EAC يتطلب مقاماً موجباً مع العمل المتبقي؛ الشرطة تعني أن الحساب غير قابل للتطبيق. لا تمثل السيناريوهات توقعاً مؤكداً أو استحقاقاً عقدياً.','Training scenarios: remaining budget, continued CPI, CPI×SPI stress, and AC+bottom-up ETC. TCPI for BAC or EAC requires positive remaining target resources and remaining work; a dash means not applicable. Scenarios do not establish a forecast certainty or contract entitlement.'],
 run([bac,pv,ev,ac,etc]){
  if(!bac||pv>bac||ev>bac)return null;
  const remain=bac-ev,cpi=ac>0?ev/ac:null,spi=pv>0?ev/pv:null,eac=ac+etc;
  const finished=remain===0;
  return [stat('CV','CV',ev-ac),stat('SV','SV',ev-pv),stat('CPI','CPI',cpi),stat('SPI','SPI',spi),
   stat('EAC — المتبقي بميزانيته','EAC — remaining at budget',ac+remain),
   stat('EAC — استمرار CPI','EAC — CPI persists',finished?ac:cpi>0?bac/cpi:null),
   stat('EAC — ضغط CPI×SPI','EAC — combined stress',finished?ac:cpi>0&&spi>0?ac+remain/(cpi*spi):null),
   stat('EAC — Bottom-up','EAC — bottom-up',eac),stat('VAC','VAC',bac-eac),
   stat('TCPI — BAC','TCPI — BAC',!finished&&bac>ac?remain/(bac-ac):null),
   stat('TCPI — EAC','TCPI — EAC',!finished&&etc>0?remain/etc:null)];
 }},
 {id:'earned-schedule',topic:'earned',icon:'CalendarClock',name:['Earned Schedule — المؤشرات الزمنية','Earned Schedule — time indices'],
 fields:fields([5,'زمن النقطة الأولى','Lower PV time'],[4000,'PV عند النقطة الأولى','Lower PV'],[6,'زمن النقطة الثانية','Upper PV time'],[5000,'PV عند النقطة الثانية','Upper PV'],[4200,'EV التراكمي','Cumulative EV'],[6,'AT الزمن المنقضي','Actual time elapsed'],[12,'PD المدة المخططة','Planned duration']),
 info:['يجب أن يكون EV بين قيمتي PV متزايدتين والتاريخان ضمن الأفق المخطط. ES=t1+(EV−PV1)/(PV2−PV1)×(t2−t1). SV(t)=ES−AT وSPI(t)=ES/AT. المدة PD/SPI(t) مثال افتراضي إذا استمرت الكفاءة الزمنية، وليست موعد CPM أو استحقاق EOT.','Use bracketing increasing PV values within planned horizon. ES=t1+(EV−PV1)/(PV2−PV1)×(t2−t1), SV(t)=ES−AT and SPI(t)=ES/AT. PD/SPI(t) is illustrative only under persistent time efficiency, not a CPM finish or EOT entitlement.'],
 run([t1,p1,t2,p2,ev,at,pd]){if(t2<=t1||p2<=p1||ev<p1||ev>p2||!at||!pd||t2>pd)return null;const es=t1+(ev-p1)/(p2-p1)*(t2-t1),spi=es/at;return [stat('ES','ES',es),stat('SV(t)','SV(t)',es-at),stat('SPI(t)','SPI(t)',spi),stat('مدة السيناريو','Scenario duration',spi>0?pd/spi:null)];}
 }
];
export const getTool=id=>[...tools,...academyTools].find(x=>x.id===id);
export function calculate(id,raw){
 const model=getTool(id);
 if(!model||!Array.isArray(raw)||raw.length!==model.fields.length)return null;
 const n=raw.map(x=>String(x).includes(',')?NaN:parseNumber(x));
 if(n.some(x=>!Number.isFinite(x)||x<0||x>1e13))return null;
 const stats=model.run(n);
 return stats?.every(x=>Array.isArray(x.value)||x.value===null||Number.isFinite(x.value))?stats:null;
}
export function csv(rows){
 const cell=v=>{
  let s=String(v??'').replace(/[\u0000-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g,' ');
  if(/^[\s\u200B-\u200F]*[=+\-@＝＋－＠]/u.test(s))s="'"+s;
  return '"'+s.replaceAll('"','""')+'"';
 };
 return '\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
export function validTask(input){
 if(!input||!findTopic(input.topic)||typeof input.closed!=='boolean')return null;
 const {topic,closed,due}=input;
 if(typeof due!=='string'||!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(due)||!Number.isFinite(Date.parse(due))||new Date(due).toISOString().slice(0,10)!==due)return null;
 const data={topic,closed,due};
 for(const [key,max] of [['task',180],['owner',60],['ref',80]]){
  const v=input[key];
  if(typeof v!=='string'||v.length>max||(!v.trim()&&key!=='ref')||/[\u0000-\u001F\u202A-\u202E\u2066-\u2069]/u.test(v))return null;
  data[key]=v.trim();
 }
 return data;
}
export function restore(text){
 try{
  const snap=JSON.parse(text);
  if(snap.format!=='bridge-actions-1'||!Array.isArray(snap.rows)||snap.rows.length>500)return null;
  const rows=snap.rows.map(validTask);
  return rows.every(Boolean)?rows:null;
 }catch{return null}
}
export const backup=rows=>JSON.stringify({format:'bridge-actions-1',rows},null,2);
