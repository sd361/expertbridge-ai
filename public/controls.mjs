import {parseNumber} from './practice.mjs';
import {findTopic} from './management-data.mjs';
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
 fields:fields([200000,'ميزانية الإكمال BAC','Budget at completion'],[100000,'المخطط PV','Planned value'],[80000,'المكتسب EV','Earned value'],[90000,'التكلفة الفعلية AC','Actual cost']),
 info:['مؤشر الكلفة CPI = EV ÷ AC ومؤشر الجدول SPI = EV ÷ PV. التوقع الأول يجمع المصروف والمتبقي بالموازنة، والثاني يقسم الميزانية على مؤشر الكلفة إذا استمرت الكفاءة. الشرطة تعني تعذّر القسمة.','CPI = EV / AC and SPI = EV / PV. One forecast adds actual cost to remaining budgeted work. The other divides BAC by CPI at sustained cost efficiency. A dash indicates an undefined ratio.'],
 run([bac,pv,ev,ac]){
  if(!bac||pv>bac||ev>bac)return null;
  return [stat('كفاءة الكلفة CPI','CPI',ac?ev/ac:null),stat('أداء الجدول SPI','SPI',pv?ev/pv:null),stat('توقع وفق الخطة','EAC at budget',ac+bac-ev),stat('توقع بنفس الكفاءة','EAC at current CPI',ev&&ac?bac*ac/ev:null)];
 }},
 {id:'change',topic:'change',icon:'SquarePen',name:['قيمة العقد المعدّلة','Revised contract'],
 fields:fields([120000,'قيمة العقد الأصلية','Original value'],[15000,'إضافات معتمدة','Approved additions'],[4000,'حذوفات معتمدة','Approved omissions'],[5000,'إضافات معلّقة','Pending additions']),
 info:['القيمة المعدلة تساوي الأصل مع الإضافات المعتمدة ناقص الحذوفات المعتمدة. تُعرض الإضافات قيد الدراسة منفصلة.','Revised value equals the original plus approved additions less approved omissions. Pending additions are shown separately.'],
 run([base,added,omitted,pending]){
  if(!base||omitted>base+added)return null;
  return [stat('صافي التغيير','Net change',added-omitted),stat('القيمة المعدّلة','Revised value',base+added-omitted),stat('معلّق خارج الإجمالي','Pending, excluded',pending)];
 }}
];
export const getTool=id=>tools.find(x=>x.id===id);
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
