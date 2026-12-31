// Browser-only educational calculations. No accepted equipment settings,
// diagnostics, control operations or private-file upload.
const labSpecs=[
 ['ct','CT ratio • محولة التيار','construction-electrical-relay-ct-design',[['primary','تيار ابتدائي A','Primary current A',360,0,10000],['ratedP','ابتدائي اسمي A','Rated primary A',600,1,10000],['ratedS','ثانوي اسمي A','Rated secondary A',5,0.1,10]]],
 ['phasor','Phasor • الفازور','commissioning-electrical-relay-phasors',[['x','المركبة الحقيقية','Real component',3,-100,100],['y','المركبة التخيلية','Imaginary component',4,-100,100]]],
 ['diff','87 Differential • الحماية التفاضلية','commissioning-electrical-relay-differential',[['i1','I1 A (inward reference)','I1 A (inward reference)',8,-100,100],['i2','I2 A (inward reference)','I2 A (inward reference)',-7,-100,100]]],
 ['reserve','PMS • هامش التوليد','operation-electrical-pms-reserve',[['cap1','قدرة متاحة 1 MW','Available capacity 1 MW',30,0,1000],['load1','حمل 1 MW','Load 1 MW',22,0,1000],['cap2','قدرة متاحة 2 MW','Available capacity 2 MW',25,0,1000],['load2','حمل 2 MW','Load 2 MW',20,0,1000]]],
 ['loop','4–20 mA • تحويل الإشارة','commissioning-instrumentation-instruments-hart-calibration',[['low','LRV','LRV',0,-10000,10000],['high','URV','URV',80,-10000,10000],['ma','mA','mA',12,4,20]]],
 ['spread','Exhaust • الحرارة','operation-mechanical-turbines-fuel-dln',[['a','T1 °C','T1 °C',500,-100,1500],['b','T2 °C','T2 °C',505,-100,1500],['c','T3 °C','T3 °C',495,-100,1500],['d','T4 °C','T4 °C',510,-100,1500]]],
 ['evm','EVM • قيمة مكتسبة','mg-earned-evm-analysis',[['pv','PV','PV',100,0.01,1000000],['ev','EV','EV',80,0,1000000],['ac','AC','AC',90,0.01,1000000]]]
];
export function simulateLab(id,input){
 const spec=labSpecs.find(s=>s[0]===id);if(!spec)throw Error('invalid');
 const v={};
 for(const [k,,,d,min,max] of spec[3]){
  const raw=input[k];if(raw==null||String(raw).trim()==='')throw Error('invalid');
  const x=Number(raw);if(!Number.isFinite(x)||x<min||x>max)throw Error('invalid');v[k]=x;
 }
 if(id==='ct')return [['I secondary (ideal)',v.primary*v.ratedS/v.ratedP,'A'],['Ratio',v.ratedP/v.ratedS,':1']];
 if(id==='phasor')return [['Magnitude',Math.hypot(v.x,v.y),''],['Angle',v.x===0&&v.y===0?null:Math.atan2(v.y,v.x)*180/Math.PI,'°']];
 if(id==='diff')return [['Iop = abs(I1+I2)',Math.abs(v.i1+v.i2),'A'],['Irest = (abs(I1)+abs(I2))/2',(Math.abs(v.i1)+Math.abs(v.i2))/2,'A']];
 if(id==='reserve'){if(v.load1>v.cap1||v.load2>v.cap2)throw Error('invalid');return [['Unit 1 headroom',v.cap1-v.load1,'MW'],['Unit 2 headroom',v.cap2-v.load2,'MW'],['Total theoretical headroom',v.cap1+v.cap2-v.load1-v.load2,'MW']]}
 if(id==='loop'){if(v.high<=v.low)throw Error('invalid');return [['PV',v.low+(v.ma-4)/16*(v.high-v.low),''],['Span fraction',(v.ma-4)/16*100,'%']]}
 if(id==='spread'){const a=Object.values(v);return [['Mean',a.reduce((a,b)=>a+b,0)/a.length,'°C'],['Simple max−min',Math.max(...a)-Math.min(...a),'°C']]}
 return [['SV',v.ev-v.pv,''],['CV',v.ev-v.ac,''],['SPI',v.ev/v.pv,''],['CPI',v.ev/v.ac,'']];
}
export function csvSummary(text){
 if(typeof text!=='string'||text.length>100000)throw Error('invalid');
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/);
 if(lines.length<3||lines.length>5001||!/^sample\s*,\s*value$/i.test(lines.shift().trim()))throw Error('invalid');
 let previous=-Infinity;const vals=[];
 for(const l of lines){
  const a=l.trim().split(',');if(a.length!==2||a.some(x=>!/^[-+]?\d+(?:\.\d+)?$/.test(x.trim())))throw Error('invalid');
  const [k,v]=a.map(Number);if(!Number.isFinite(v)||Math.abs(v)>1e9||!Number.isSafeInteger(k)||k<=previous)throw Error('invalid');previous=k;vals.push(v);
 }
 const n=vals.length,mean=vals.reduce((a,b)=>a+b,0)/n;
 return {count:n,min:Math.min(...vals),max:Math.max(...vals),mean,delta:vals.at(-1)-vals[0],std:Math.sqrt(vals.reduce((a,b)=>a+(b-mean)**2,0)/n)};
}
const roleTracks=[
 ['electrical','مهندس كهرباء وحماية','Electrical and protection engineer',['construction-electrical-relay-ct-design','commissioning-electrical-relay-phasors','commissioning-electrical-relay-differential','operation-electrical-relay-reverse-power','operation-electrical-relay-generator-suite','commissioning-electrical-lab-acceptance-evidence']],
 ['instrument','مهندس Instrumentation & ICSS','Instrumentation and ICSS engineer',['construction-instrumentation-instruments-pid-drawings','commissioning-instrumentation-instruments-hart-calibration','commissioning-instrumentation-loops-loop-evidence','operation-instrumentation-controls-pid-control','construction-instrumentation-controls-sis-ce','commissioning-instrumentation-valves-positioner']],
 ['operation','مهندس تشغيل محطات الطاقة','Power plant operation engineer',['operation-mechanical-turbines-governor','operation-mechanical-turbines-fuel-dln','operation-mechanical-compressors-unloader','construction-mechanical-pumps-curve','operation-electrical-relay-reverse-power']],
 ['contracts','مهندس مشاريع وعقود','Project and contracts engineer',['mg-charter','mg-scope','mg-schedule','mg-evaluate-tender-analysis','mg-change-claims-evidence','mg-earned-evm-analysis','mg-close']]
];
export function roleProgress(ids,items,state){
 const by=new Map(items.map(m=>[m.id,m]));const list=ids.filter(id=>by.has(id)).map(id=>({item:by.get(id),passed:!!state(by.get(id)).passed}));
 return {list,passed:list.filter(x=>x.passed).length,total:list.length};
}
export function engineeringSuite({t,esc,btn,link,maps}){
 const fmt=x=>x===null?t('غير معرّف','Undefined'):Number(x.toFixed(4)).toLocaleString('en-US');
 const note=t('بيانات افتراضية فقط. ليست أداة إعداد أو تقييم معدات حقيقية ولا تصدر قرار قبول أو تشغيل.','Fictional data only. No equipment settings, acceptance or operating decisions.');
 const values=rows=>'<div class="es-values">'+rows.map(([name,value,unit])=>'<div><small>'+esc(name)+'</small><strong dir="ltr">'+esc(fmt(value)+' '+unit)+'</strong></div>').join('')+'</div>';
 function lab(id){
  const selected=labSpecs.find(s=>s[0]===id)||labSpecs[0], [key,title,topic,fields]=selected;
  return `<article class="rm stack es"><h1>${t('المختبر الهندسي الافتراضي','Virtual engineering lab')}</h1><p>${note}</p><div class="es-tabs">${labSpecs.map(s=>link('engineering-lab/'+s[0],esc(s[1]),'',s[0]===key?'btn':'btn soft')).join('')}</div><section class="panel stack"><h2>${esc(title)}</h2><form data-form="engineering-sim" data-key="${key}" class="stack"><div class="es-inputs">${fields.map(([k,ar,en,d,min,max])=>`<label>${t(ar,en)}<input name="${k}" type="number" step="any" min="${min}" max="${max}" value="${d}" required></label>`).join('')}</div><button type="submit" class="btn">${t('احسب الحالة الافتراضية','Calculate fictional example')}</button></form><div id="es-result" aria-live="polite">${values(simulateLab(key,Object.fromEntries(fields.map(f=>[f[0],f[3]]))))}</div><small>${key==='reserve'?t('الهامش النظري لا يضمن احتياطي الاستجابة.','Theoretical headroom is not deliverable reserve.'):key==='spread'?t('فرق max−min هنا ليس خوارزمية حماية التوربين.','Simple max-min is not an OEM protection algorithm.'):key==='diff'?t('النموذج مبسط للتيارات الحقيقية ولا يحدد منحنى فصل.','Simplified real-current model; no trip curve or decision.'):note}</small>${link('roadmap/'+topic,t('افتح الدرس والخريطة','Open lesson and roadmap'),'BookOpen','btn soft')}</section></article>`;
 }
 function career(){
  const items=maps.topics(),pms=maps.pmsPath?.();
  return `<article class="rm stack es"><h1>${t('مركز الاستعداد المهني','Career readiness')}</h1><p>${t('اختر المسار وراجع المتطلبات التعليمية. النسبة هنا إتمام اختبارات المنهج على هذا الجهاز، وليست شهادة مهنية.','Select a track; progress reflects course checks on this device, not professional certification.')}</p>${pms?.core.length?`<aside class="st-shortcuts">${link('roadmaps/pms-study',t('تخصص اختياري · مهندس PMS','Optional track · PMS engineer'),'Bolt','btn soft')}<bdi>${pms.done} / ${pms.core.length}</bdi></aside>`:''}<div class="es-careers">${roleTracks.map(([id,ar,en,ids])=>{const r=roleProgress(ids,items,maps.state);return `<section class="panel stack"><h2>${t(ar,en)}</h2><p>${r.passed} / ${r.total} ${t('اختبارات إتقان مكتملة','mastery checks completed')}</p><progress max="${r.total||1}" value="${r.passed}"></progress>${r.list.map(x=>link('roadmap/'+x.item.id,(x.passed?'✓ ':'')+esc(x.item.title),'','btn soft')).join('')}</section>`}).join('')}</div></article>`;
 }
 function analysisPage(){
  return `<article class="rm stack es"><h1>${t('مختبر تحليل البيانات Fieldwise','Fieldwise data analysis lab')}</h1><p>${t('حمّل CSV اصطناعياً أو اكتب مثالاً عددياً. التحليل محلي بالكامل ولا يرسل الملف أو يحفظه. لا تحمل سجلات عمل أو بيانات سرية.','Use a synthetic CSV or type a numerical example. Analysis is entirely local, with no upload or storage. Do not use work records or confidential data.')}</p><form data-form="engineering-csv" class="panel stack"><label>${t('ملف CSV (sample,value) · 100 KB','CSV file (sample,value) · 100 KB')}<input id="es-csv-file" type="file" accept=".csv,text/csv"></label><label>${t('عينة تعليمية (sample,value)','Fictional sample (sample,value)')}<textarea id="es-csv" name="csv" rows="7" maxlength="100000" dir="ltr">sample,value\n1,45\n2,47\n3,44\n4,50</textarea></label><button type="submit" class="btn">${t('حلّل القيم العددية','Analyze numeric values')}</button><div id="es-result" aria-live="polite"></div><small>${t('هذه إحصاءات وصفية بلا تشخيص أو حدود قبول. صفوف غير رقمية أو متكررة أو خارج الترتيب تُرفض.','Descriptive statistics only; no diagnosis or acceptance limits. Non-numeric, duplicate or out-of-order rows are rejected.')}</small></form></article>`;
 }
 async function file(el){
  const f=el.files?.[0];if(!f)return;const target=document.querySelector('#es-csv');if(!target)return;
  if(f.size>100000){target.value='';document.querySelector('#es-result').textContent=t('الملف أكبر من الحد.','File exceeds size limit.');el.value='';return}
  try{const raw=await f.text();if(!target.isConnected)return;csvSummary(raw);target.value=raw;document.querySelector('#es-result').textContent=''}catch{if(target.isConnected){target.value='';document.querySelector('#es-result').textContent=t('ملف غير مطابق لصيغة المثال.','File does not match the sample format.')}}finally{el.value=''}
 }
 function submit(form){
  const out=document.querySelector('#es-result'),data=Object.fromEntries(new FormData(form));
  if(!out)return;
  try{
   if(form.dataset.form==='engineering-sim')out.innerHTML=values(simulateLab(form.dataset.key,data));
   else {const r=csvSummary(data.csv);out.innerHTML=values(Object.entries(r).map(([k,v])=>[k,v,'']))}
  }catch{out.textContent=t('تحقق من القيم أو صيغة البيانات والحدود.','Check values, data format and bounds.')}
 }
 return {lab,career,analysisPage,submit,file};
}
