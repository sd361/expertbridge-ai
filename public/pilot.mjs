// Optional pilot feedback. No charge, order, automatic invitation or change of plan.
export function createPilot({viewer,ownerAccess,t,esc,btn,link,missing,api,render,toast}){
 const uid=()=>!viewer()?.trial&&viewer()?.uid||'';
 const call=(op,payload={})=>api('study',{viewer:uid(),op,payload});
 const lists=()=>({
  pathway:{pms:t('إدارة القدرة PMS','Power management'),protection:t('حمايات المولد','Generator protection'),turbine:t('التوربين الغازي','Gas turbine'),construction:t('الإنشاء','Construction'),contracts:t('العقود','Contracts')},
  device:{ios:'iPhone / iPad',android:'Android',desktop:t('حاسبة','Computer'),other:t('جهاز آخر','Other device')},
  experience:{new:t('سأبدأ الآن','Just starting'),opened:t('فتحت التطبيق','App opened'),install:t('مشكلة في التثبيت أو فتح الأيقونة','Installation or launch issue'),access:t('تعذّر الوصول أو احتجت VPN','Access issue or VPN needed'),exercise:t('تعطلت في درس أو تمرين','Stuck in a lesson or exercise'),complete:t('أكملت التمرين','Finished the exercise')},
  score:{0:t('لم أقيّم بعد','Not rated'),1:'1 / 5',2:'2 / 5',3:'3 / 5',4:'4 / 5',5:'5 / 5'},
  interest:{basic:t('التعلّم المجاني','Free learning'),session:t('جلسة فردية مع خبير','One-to-one expert session'),pro:t('اشتراك فردي','Individual plan'),team:t('تدريب فريق','Team training')}
 });
 const adminLink=()=>ownerAccess()?link('pilot-dashboard',t('تجربة المهندسين وطلبات التواصل','Pilot and contact requests'),'ListChecks','btn soft'):'';
 function start(){
  return `<section class="ex-card"><small>ExpertBridge × Fieldwise</small><h1>${t('جرّب المنصّة كمهندس','Engineer pilot')}</h1>
   <p>${t('خصّص عشر دقائق لمسار واحد. سجّل أدناه أي عائق واجهك، ثم حدّث إجابتك بعد إعادة التجربة.','Try one track for ten minutes. Report any obstacle below and update your response after a retry.')}</p>
   <ol><li>${t('افتح من هاتفك أو حاسبتك. جرّب التثبيت وإعادة الفتح إن أمكن.','Try opening the app, installing and relaunching where supported.')} ${btn('install',t('دليل التثبيت','Install guide'),'','bare')}</li>
   <li>${t('غيّر قراءة في المحاكي وأجب عن الأسئلة أو أكمل تمرين مسارك.','Adjust a measurement and answer the questions or complete a track exercise.')}</li>
   <li>${t('احفظ موضوعاً في مكتبتي، ثم ارجع هنا لتقييم التجربة.','Save a topic in My library and return to rate your experience.')}</li></ol>
   <nav class="ex-links">${Object.entries(lists().pathway).map(([k,x])=>link(({construction:'roadmaps/path-construction',contracts:'roadmaps/management'})[k]||'sim/'+k,x,'','btn soft')).join('')}${adminLink()}</nav></section>`;
 }
 async function page(){
  const user=uid(),intro=start();
  if(!user)return intro+`<aside class="ex-card"><p>${t('التجربة مفتوحة. حفظ الملاحظات ضمن المجموعة الأولى من ٢٠ مهندساً يتطلب حساباً مؤكداً.','Try the exercises now. A verified account is required to join the first 20 testers.')}</p>${btn('auth',t('دخول للمشاركة','Sign in to join'),'CircleUserRound','btn','pilot')}</aside>`;
  const {entry,seats,plans}=await call('pilot');
  if(uid()!==user)return missing();
  if(!entry&&!seats)return intro+`<p class="ex-card">${t('اكتمل العدد. تبقى التمارين متاحة.','The pilot is full. All exercises remain available.')}</p>`;
  const options=lists();
  function select(k,label,initial){
   const value=String(entry?.[k]??initial??'');
   return `<label>${label}<select name="${k}" required>${!value?'<option selected disabled value="">'+t('اختر','Select')+'</option>':''}${Object.entries(options[k]).map(([id,x])=>{
    const price=k==='interest'&&plans.find(p=>p.code===id)?.price;
    return `<option value="${id}" ${value===id?'selected':''}>${x}${price?' · '+esc(String(price))+' IQD':''}</option>`;
   }).join('')}</select></label>`;
  }
  return intro+`<form class="ex-card stack" data-form="pilot-join" data-viewer="${esc(user)}">
   <h2>${entry?t('حدّث مشاركتك','Update feedback'):t('انضم للتجربة','Join the pilot')}</h2><small>${t('المقاعد المتبقية','Seats left')} ${seats} / 20</small>
   <div class="ex-fields">${select('pathway',t('المسار','Track'))}${select('device',t('الجهاز','Device'))}${select('experience',t('إلى أين وصلت؟','How far did you get?'),'new')}${select('score',t('سهولة الاستخدام','Ease of use'),0)}</div>
   <label>${t('ما الخطوة التي تحتاج تحسيناً؟','Which step needs improvement?')}<textarea rows="3" dir="auto" maxlength="500" name="feedback" placeholder="${t('مثلاً ظهرت شاشة فارغة بعد إعادة الفتح','For example, blank screen on relaunch')}">${esc(entry?.feedback||'')}</textarea></label>
   ${select('interest',t('الخدمة التي تهمك','Service of interest'),'basic')}
   <small>${t('هذا استطلاع اختياري بلا حجز أو دفع. يرى المالك تقييمك وتعليقك. لا تكتب بيانات شخصية أو أسرار عمل.','Voluntary feedback only. No booking or payment. The owner sees your rating and comment. Omit personal or confidential data.')}</small>
   <label class="ex-consent"><input type="checkbox" name="contact" ${entry?.contact?'checked':''}>${t('أوافق على إظهار بريد حسابي للمالك للتواصل بخصوص اختياري.','Share my account email with the owner for follow-up about my choice.')}</label>
   <div class="ex-links"><button class="btn">${entry?t('حفظ التغييرات','Save changes'):t('تسجيل المشاركة','Join pilot')}</button>${entry?btn('pilot-leave',t('انسحاب وحذف الرد','Withdraw and delete response'),'','bare',user):''}${link('experts',t('دليل الخبراء','Expert directory'),'','bare')}</div></form>`;
 }
 async function submit(form){
  if(!uid()||form.dataset.viewer!==uid())return;
  const data=new FormData(form),p={};
  for(const [k,options] of Object.entries(lists())){
   const x=data.get(k);if(!Object.hasOwn(options,x))throw Error('invalid');
   p[k]=k==='score'?Number(x):x;
  }
  p.feedback=String(data.get('feedback')||'').trim().slice(0,500);p.contact=data.has('contact');
  await call('join',p);
  if(form.dataset.viewer===uid()){await render();toast(t('تم حفظ مشاركتك.','Feedback saved.'))}
 }
 async function act(action,id){
  if(action==='pilot-copy'&&ownerAccess()){
   const url='https://expertbridge-sd361.onrender.com/#pilot';
   try{await navigator.clipboard.writeText(url);toast(t('نُسخ رابط المشاركة.','Copied pilot link.'))}
   catch{prompt(t('انسخ الرابط','Copy link'),url)}
  }
  if(action==='pilot-leave'&&uid()&&uid()===id&&confirm(t('حذف مشاركتك وتقييمك وطلب التواصل من التجربة؟','Delete your pilot response, rating and contact request?'))){
   await call('leave');await render();toast(t('حُذف ردك.','Response deleted.'));
  }
 }
 async function report(){
  const user=uid();
  if(!user||!ownerAccess())return missing();
  const {rows}=await call('pilot-summary');
  if(!ownerAccess()||uid()!==user)return missing();
  const rated=rows.filter(x=>x.score),l=lists(),n=key=>rows.filter(x=>x.experience===key).length;
  const stats=[[rows.length+'/20',t('مشارك','Testers')],[n('complete'),t('أتمّوا التمرين','Completed')],[n('install')+n('access'),t('مشاكل وصول أو تثبيت','Access or install issues')],[rated.length?(rated.reduce((a,x)=>a+x.score,0)/rated.length).toFixed(1)+'/5':'—',t('سهولة الاستخدام','Ease of use')+' ('+rated.length+')']];
  return `<div class="ex-card ex-report"><h1>${t('نتائج تجربة المهندسين','Engineer pilot results')}</h1><div class="ex-links">${link('admin',t('لوحة المالك','Owner dashboard'),'','bare')}${btn('pilot-copy',t('نسخ رابط التجربة العام','Copy public pilot link'),'Copy','btn soft')}</div>
   <div class="ex-metrics">${stats.map(([v,label])=>`<div><bdi>${v}</bdi><small>${label}</small></div>`).join('')}</div><h2>${t('الاهتمام بالخدمات','Service interest')}</h2>
   <p>${Object.entries(l.interest).map(([k,x])=>x+' ('+rows.filter(r=>r.interest===k).length+')').join(' · ')}</p>
   <small>${t('نتائج صرّح بها المشاركون. يظهر البريد عند الموافقة فقط. لم تُحصّل مبالغ.','Self-reported outcomes. Only consenting testers share their email. No payments collected.')}</small></div>
   ${rows.map(r=>`<article class="ex-card"><strong>${[l.pathway[r.pathway],l.device[r.device],l.experience[r.experience],l.interest[r.interest],r.score?r.score+'/5':''].filter(Boolean).join(' · ')}</strong>
    <p dir="auto">${esc(r.feedback||'—')}</p>${r.contact?'<bdi>'+esc(r.contact)+'</bdi>':''}<small>${esc(String(r.date||'').slice(0,10))}</small></article>`).join('')}`;
 }
 return {page,submit,report,act,adminLink};
}
