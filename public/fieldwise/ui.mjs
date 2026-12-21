import {fromPath,pathName} from '../phases.mjs';
import {kitFor,testsFor,reportAsk} from './equipment.mjs';
import {I} from '../icons.mjs';
import {tracks,track,spec,recommend,sample,analyze} from './model.mjs';
import {states,limits,blank,normalize,pack,unpack} from './records.mjs';

export function fieldwise({t,tr,esc,btn,link,head,note,api,viewer,english,toast,render,go}){
 const inputs=new Map();
 let who='',symptom='',matches=null,edit=null,temporary=[],imports=[],sampleRow=null;
 const byId=id=>temporary.find(x=>x.id===id);
 const authenticated=()=>viewer()&&!viewer().trial;
 const status=d=>d==='Completed'?t('تمت المراجعة','Reviewed'):t('مسودة','Draft');
 const action=(key,title,icon='Plus',cls='btn',data='')=>btn('fw-'+key,title,icon,cls,data);
 const request=(op,params={})=>api('fieldwise',{op,viewer:viewer()?.uid,...params});
 const section=(id='logic')=>{if(!inputs.has(id))inputs.set(id,{raw:['','','',''],done:false,demo:false});return inputs.get(id)};
 const focus=s=>{const el=document.querySelector(s);el?.focus({preventScroll:true});el?.scrollIntoView({block:'nearest'})};

 function checkUser(){
  const id=viewer()?.uid||'';
  if(id!==who){
   inputs.clear();edit=null;temporary=[];imports=[];matches=null;symptom='';sampleRow=null;who=id;
  }
 }
 function banner(){
  return `<section class="fw-promo"><div class="fw-sign" dir="ltr"><svg viewBox="0 0 48 48" width="34" height="34" fill="none"><path d="M4 25h8l5-12 8 24 7-29 5 17h7" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="3"/></svg><b>Fieldwise</b></div>
  <div><h2>${t('من ملاحظة العطل إلى التمرين','From a fault observation to practice')}</h2><p>${t('راجع قراءاتك، جهّز تقرير فحص وتدرّب على حالة مشابهة.','Compare readings, prepare a report and practise a related case.')}</p></div>
  <div class="actions">${link('field',t('مراجعة عطل','Review a fault'),'Gauge','btn fw-green')}${link('reports',t('تقاريري','My reports'),'ClipboardList','btn plain')}</div></section>`;
 }
 function evidence(s){return `<div class="fw-evidence"><h3>${t('شنو ينقصني من السجلّ؟','What else should I look for?')}</h3>${s.evidence.map(x=>`<p>${I('ClipboardList',17)} ${x}</p>`).join('')}</div>`}
 const hint=()=>t('مراجعة تعليمية للسجلات. لا تثبت سبب العطل ولا تسمح بالتشغيل أو تجاوز الحماية.','For learning from records. This neither establishes a root cause nor authorizes operation or bypassing protection.');
 function summary(res){
  return `<div class="fw-display"><h2>${res.title}</h2><div dir="ltr" class="fw-metrics">${res.metrics.map(([k,v])=>`<div><small>${esc(k)}</small><strong>${esc(v)}</strong></div>`).join('')}</div><p>${res.note}</p></div>`;
 }
 function result(id,s,row){
  const res=row.done?analyze(id,row.raw,english()):null;
  if(!res||res.error)return `<div class="fw-display"><div class="row"><bdi dir="ltr">FIELDWISE / ${track(id).code}</bdi>${I(track(id).icon,28)}</div><h2>${s.name}</h2>
    <div class="fw-formula" dir="ltr">${s.model}</div><p>${s.basis}</p></div>${evidence(s)}
    ${link('ask/'+id+'/0/field',t('اسأل خبير','Ask a mentor'),'UsersRound','btn fw-green')}
    ${link('lab/'+id+'/0',t('افتح التمرين مباشرة','Go straight to practice'),'Play','btn soft')}`;
  return `${summary(res)}${evidence(s)}<section class="panel stack fw-choice">
   <small>ExpertBridge · ${tr(track(id).label)}</small><h3>${t('سؤال للمناقشة','Discussion question')}</h3><p>${res.question}</p>
   ${link(res.lab,t('حلّ تمرين مشابه','Try a related exercise'),'CircuitBoard')}${link('ask/'+id+'/'+res.v+'/field',t('اسأل خبير','Ask a mentor'),'Search','btn soft')}
   ${btn('withFriend',t('تدرّب مع زميل','Practise with a colleague'),'UsersRound','bare',id+'-'+res.v)}
   <p class="hint">${t('ينتقل موضوع تدريبي فقط. وصفك وقراءاتك والتقرير تبقى خاصة.','Only a training topic is used. Your observations and reports stay private.')}</p></section>`;
 }
 function review(key){
  const id=track(key)?.id||'logic',s=spec(id,english()),row=section(id);
  const res=row.done?analyze(id,row.raw,english()):null;
  return `<div class="fw-page">${head(t('مراجعة عطل','Fault review'),t('اكتب ملاحظة قصيرة أو اختر تخصّصاً. التحليل بقواعد حسابية داخل المتصفح.','Describe an observation or choose a topic. Calculations run in this browser.'),link('reports',t('تقارير الفحص','Inspections'),'ClipboardList','btn plain'))}
  <div class="panel fw-router"><form class="fw-search" data-form="fw-route" autocomplete="off"><input name="observation" dir="auto" aria-label="${t('وصف الملاحظة','Observation')}" placeholder="${t('مثلاً، القاطع ما يغلق من PMS','For example, VCB does not close from PMS')}" value="${esc(symptom)}" maxlength="400" required><button class="btn fw-green">${I('Search',18)} ${t('اقترح القسم','Suggest a topic')}</button></form>
  ${matches?`<div class="fw-match" role="status">${matches.length?t('الأقرب لوصفك حسب الكلمات','Closest keyword matches')+' · '+matches.map(k=>link('field/'+k,tr(track(k).label),'','fw-key')).join(' '):t('ما لكيت كلمة مطابقة. اختر أحد الأقسام أدناه.','No keyword match. Choose a topic below.')}</div>`:''}
  <div class="fw-switch">${tracks.map(a=>`<a href="#field/${a.id}" ${a.id===id?'aria-current="page"':''}>${I(a.icon,19)}${tr(a.label)}</a>`).join('')}</div></div>
  <div class="fw-cols"><div class="stack">
  <form autocomplete="off" class="panel stack fw-readings" data-form="fw-review" data-track="${id}">
   <div class="row"><h2>${t('القراءات','Readings')}</h2>${action('demo',t('جرّب مثالاً','Load example'),'Play','btn soft',id)}</div>
   ${row.demo?`<p class="fw-chip">${t('مثال تدريبي بقيم افتراضية','Simulated example')}</p>`:''}
   <p>${s.basis}</p>
   <div class="fw-grid">${s.inputs.map((item,i)=>`<label>${item.name} <bdi dir="ltr">${item.unit}</bdi>${item.kind==='bit'?`<select required name="n${i}"><option value="">${t('اختر','Select')}</option>${[0,1].map(b=>`<option value="${b}" ${row.raw[i]===String(b)?'selected':''}>${b} · ${b?t('فعّال','Active'):t('غير فعّال','Inactive')}</option>`).join('')}</select>`:`<input dir="ltr" name="n${i}" inputmode="${item.kind==='code'?'text':'decimal'}" required maxlength="32" value="${esc(row.raw[i])}" placeholder="${esc(item.example)}">`}</label>`).join('')}</div>
   <div class="fw-error" role="alert">${res?.error||''}</div>
   <div class="actions"><button class="btn fw-green">${I('ListChecks',18)} ${t('حلّل القراءات','Review readings')}</button>${action('reset',t('مسح','Clear'),'X','bare',id)}</div>
   <div class="fw-attach" ${res?.metrics?'':'hidden'}>${action('attach',t('أضف النتيجة إلى تقرير جديد','Add result to a new report'),'ClipboardList','btn soft',id)}</div>
   <p class="hint">${hint()}</p>
  </form>
  <details class="panel fw-csv"><summary>${t('قراءة سجلّ CSV محلي','Read a local CSV log')}</summary><p>${t('الصف الأول للعناوين. أدخل أربعة أعمدة بنفس ترتيب الحقول واجعل العلامة العشرية نقطة. اختر الصف بعد الاستيراد.','Use a header and four columns in input order, with decimal points. Choose a row after import.')}</p>
  <pre dir="ltr">${s.inputs.map((_,i)=>'V'+(i+1)).join(',')+'\n'+sample(id).join(',')}</pre>
  <label>${t('ملف حتى 256 كيلوبايت','File up to 256 KB')}<input type="file" accept=".csv,text/csv" data-fw-csv="${id}"></label><div id="fw-rows"></div></details>
  </div><aside class="stack" id="fw-out" tabindex="-1">${result(id,s,row)}</aside></div></div>`;
 }
 function file(data){
  const a=document.createElement('a');
  a.download='Fieldwise-'+new Date().toISOString().slice(0,10)+'.json';a.href=URL.createObjectURL(new Blob([pack(data)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
 }
 const newEntry=doc=>({id:crypto.randomUUID(),revision:0,body:structuredClone(doc)});
 const blankForm=id=>newEntry(blank(id));
 function saveTemp(){
  const item=structuredClone(edit);
  temporary=[item,...temporary.filter(x=>x.id!==item.id)];
 }
 const labels=()=>({tag:t('معرّف المعدّة','Equipment tag'),date:t('التاريخ','Date'),equipment:t('نوع المعدّة','Equipment'),project:t('المشروع','Project'),location:t('الموقع','Location'),engineer:t('المفتّش','Inspector'),reference:t('مرجع المستند والصفحة','Document and page'),notes:t('الملاحظات','Observations')});
 const choices=()=>[t('مسجّل','Recorded'),t('غير مفحوص','Not tested'),t('يحتاج مراجعة','Needs review')];
 const storage=()=>t('المسودات المؤقتة تختفي عند تحديث الصفحة أو تبديل الحساب. نزّل نسخة خاصة أو احفظ بحسابك قبل الخروج. لا تُدخل معلومات سرّية.','Temporary records clear on reload or account change. Download a private copy or save to your account. Omit confidential data.');
 function card(item,mode){
  const d=item.body||item;
  return `<div class="fw-record"><span>${I(track(d.track)?.icon||'ClipboardList',22)}</span><div><bdi>${esc(d.tag)}</bdi><p>${esc(d.date)} · ${status(d.status)} · ${esc(tr(fromPath(d.section)?.branch.name||track(d.track)?.label||['','']))}</p></div>${action(mode,t('فتح','Open'),'ArrowUpRight','btn plain',item.id)}</div>`;
 }
 async function reports(){
  let cloud='';
  const id=who;
  if(authenticated()){
   try{
    const rows=await request('list');
    if(who!==id)return '';
    cloud='<h3>'+t('تقاريري الخاصة في الحساب','Private account reports')+'</h3>'+(rows.length?rows.map(row=>card(row,'fetch')).join(''):`<p>${t('لم تحفظ تقارير في حسابك بعد.','No reports saved to this account yet.')}</p>`);
   }catch{cloud=note(t('تعذّر جلب تقارير الحساب. المسودات المؤقتة تبقى متاحة في هذه الصفحة.','Account records unavailable. Temporary drafts remain available here.'))}
  }
  return `<div class="fw-page">${head(t('تقارير الفحص','Inspection reports'),t('احتفظ بالملاحظات والأدلة منفصلة عن افتراضات السبب.','Keep observations separate from hypotheses.'),action('new',t('تقرير جديد','New inspection'),'Plus','btn fw-green'))}
   <div class="fw-cols"><div class="stack panel">${cloud}
    <div class="row"><h3>${t('في هذه الجلسة','In this session')}</h3>${temporary.length?action('downloadAll',t('تنزيل الكل','Download all'),'ArrowUpRight','bare'):''}</div>
    ${temporary.length?temporary.map(r=>card(r,'open')).join(''):`<p>${t('ما عندك تقارير مؤقتة بعد. ابدأ بمثال أو افتح تقريراً جديداً.','No temporary reports. Start with a sample or create a report.')}</p>`}
    ${edit?link('inspection',t('العودة إلى آخر مسودة','Resume latest draft'),'ClipboardList','btn soft'):''}
    ${link('field',t('مراجعة عطل','Review a fault'),'Gauge','btn soft')}${note(storage(),'LockKeyhole')}</div>
    <div class="panel stack"><h3>${t('استيراد من Fieldwise','Import from Fieldwise')}</h3>
    <p>${t('افتح النسخة القديمة بنفس المتصفح اللي حفظت بيه التقارير. اختر Export reports ثم حدّد ملف JSON هنا. الاستيراد يفتح مسودات محلية للمراجعة.','Open the original app in the browser where you saved your reports. Choose Export reports, then select the JSON file here. Imports open locally as drafts.')}</p>
    <a class="bare" target="_blank" rel="noopener noreferrer" href="https://fieldwise-ai.onrender.com/">${I('ArrowUpRight',18)} ${t('نسخة Fieldwise السابقة','Original Fieldwise')}</a>
    <label>${t('ملف تقارير خاص','Private report file')}<input type="file" accept=".json,application/json" data-fw-import></label><div id="fw-imported"></div>
    <p class="hint">${t('حتى 100 تقرير في الملف. بيانات الدخول والمرفقات لا تنتقل.','Up to 100 reports per file. Credentials and attachments are excluded.')}</p></div></div></div>`;
 }
 function trail(d){
  const scope=fromPath(d.section);
  if(!scope)return '';
  const kit=kitFor(d.kit);
  return '<div class="project-origin">'+link('stage/'+scope.path+(kit?'/'+kit.id:''),pathName(scope,english())+(kit?' · '+tr(kit.name):''),'BookOpen','bare')+'</div>';
 }
 function editor(){
  if(!edit)edit=blankForm('protection');
  const d=edit.body;
  const fields=Object.entries(labels()).map(([n,label])=>{
   const props=`name="${n}" maxlength="${limits[n]}" ${['date','tag'].includes(n)?'required':''}`;
   return `<label class="${n==='notes'||n==='reference'?'widefw':''}">${label}${['date','tag'].includes(n)?' *':''}${n==='notes'?`<textarea rows="4" dir="auto" ${props}>${esc(d[n])}</textarea>`:`<input type="${n==='date'?'date':'text'}" dir="auto" ${props} value="${esc(d[n])}">`}</label>`;
  }).join('');
  return `<div class="fw-page">${head(t('تقرير فحص','Inspection report'),storage(),link('reports',t('كل التقارير','All reports'),'ClipboardList','bare'))}
    <form autocomplete="off" data-form="fw-doc" class="stack panel fw-doc">
    ${trail(d)}
    <div class="fw-grid">${d.section?`<div><strong>${t('الفرع','Section')}</strong><p>${tr(fromPath(d.section).branch.name)}</p></div>`:`<label>${t('القسم','Section')}<select name="track" ${d.readings.length?'disabled':''}>${tracks.map(a=>`<option value="${a.id}" ${d.track===a.id?'selected':''}>${tr(a.label)}</option>`).join('')}</select></label>`}
    <label>${t('حالة التقرير','Report status')}<select name="status"><option value="Draft">${status('Draft')}</option><option value="Completed" ${d.status==='Completed'?'selected':''}>${status('Completed')}</option></select></label>${fields}</div>
    ${d.readings.length?summary(analyze(d.track,d.readings,english())):''}
    ${!d.section||d.kit||d.values.some(Boolean)?`<details ${d.values.some(Boolean)||d.track==='protection'?'open':''}><summary>${d.kit?t('سجل الفحص · ','Test record · ')+tr(kitFor(d.kit).name):t('نتائج فحص القاطع الاختيارية','Optional circuit breaker test records')}</summary>
    ${testsFor(d).map(([ar,en,unit],i)=>`<div class="fw-grid"><label>${t(ar,en)} <bdi>${unit}</bdi><input dir="auto" name="v${i}" maxlength="110" value="${esc(d.values[i])}"></label><label>${t('حالة الفحص','Test status')}<select name="s${i}">${states.map((v,k)=>`<option ${v===d.statuses[i]?'selected':''} value="${v}">${choices()[k]}</option>`).join('')}</select></label></div>${link('roadmap/kit-'+(d.kit||'breaker')+'-'+i,t('خريطة إتقان ','Roadmap for ')+t(ar,en),'ListChecks','bare fw-test-ask')}${link(reportAsk(d,i),t('اسأل خبير عن ','Ask a mentor about ')+t(ar,en),'UsersRound','bare fw-test-ask')}`).join('')}</details>`:''}
    <p class="hint">${hint()}</p><div class="actions"><button class="btn fw-green">${I('ClipboardList',18)} ${t('حفظ مؤقت ومعاينة','Keep temporarily and preview')}</button>${link(reportAsk(d),t('اسأل خبير','Ask a mentor'),'UsersRound','btn soft report-ask')}${link('reports',t('التقارير','Reports'),'','bare')}</div></form></div>`;
 }
 function record(){
  if(!edit||!normalize(edit.body))return link('reports',t('افتح التقارير','Open reports'),'ClipboardList');
  const {body:d,revision}=edit,s=spec(d.track,english());
  const out=d.readings.length?analyze(d.track,d.readings,english()):null;
  return `<div class="fw-page fw-print">${head(t('معاينة التقرير','Inspection preview'),'',link('reports',t('التقارير','Reports'),'ClipboardList','bare'))}
  <article class="panel stack fw-doc">
  <div class="row"><b dir="ltr">FIELDWISE × EXPERTBRIDGE</b><small>${status(d.status)} ${revision?'· v'+revision:''}</small></div>
  ${trail(d)}<h2><bdi>${esc(d.tag)}</bdi> · ${tr(fromPath(d.section)?.branch.name||track(d.track).label)}</h2>
  ${d.example?note(t('يتضمّن قراءات تدريبية','Includes simulated readings')):''}
  <dl class="fw-data">${Object.entries(labels()).filter(([key])=>d[key]).map(([key,title])=>`<div><dt>${title}</dt><dd dir="auto">${esc(d[key])}</dd></div>`).join('')}</dl>
  ${out?`<div class="fw-grid">${s.inputs.map((n,i)=>`<div>${n.name} · <bdi dir="ltr">${esc(d.readings[i])} ${n.unit}</bdi></div>`).join('')}</div>${summary(out)}`:''}
  ${(d.track==='protection'&&(!d.section||d.kit)||d.values.some(Boolean)||d.statuses.some(v=>v!=='Not tested'))?`<table><thead><tr><th>${t('الفحص','Test')}</th><th>${t('القراءة','Reading')}</th><th>${t('الحالة','State')}</th></tr></thead><tbody>${testsFor(d).map(([ar,en,unit],i)=>`<tr><td>${t(ar,en)}</td><td><bdi dir="ltr">${esc(d.values[i]||'—')} ${d.values[i]?unit:''}</bdi></td><td>${choices()[states.indexOf(d.statuses[i])]}</td></tr>`).join('')}</tbody></table>`:''}
  <p>${hint()}</p></article>
  <div class="fw-doc stack noprint">
  <div class="actions">${authenticated()?action('save',t('حفظ خاص بحسابي','Save to my account'),'LockKeyhole','btn fw-green'):''}${action('download',t('تنزيل ملف خاص','Download private file'),'ArrowUpRight','btn soft')}${btn('print',t('طباعة / PDF','Print / PDF'),'ClipboardList','btn plain')}${link('inspection',t('تعديل','Edit'),'','bare')}${action('remove',t('حذف','Delete'),'X','bare red')}</div>
  <p class="hint">${storage()}</p>
  ${link(d.section?reportAsk(d):'ask/'+d.track+'/'+(out?.v||0)+'/report',t('اسأل خبير','Ask a mentor'),'UsersRound','btn fw-green')}
  ${link(out?.lab||'lab/'+d.track+'/0',t('تدرّب على حالة مشابهة','Practise a related case'),'CircuitBoard','btn soft')}</div></div>`;
 }
 function listen(el){
  const form=el.form;
  if(form?.dataset.form==='fw-route'){symptom=el.value;matches=null}
  if(form?.dataset.form==='fw-doc'&&edit){
   const key=el.name;
   if(key==='track'&&!edit.body.section&&track(el.value))form.querySelector('.report-ask')?.setAttribute('href','#ask/'+el.value+'/0/report');
   if(/^v[0-3]$/.test(key))edit.body.values[+key[1]]=el.value;
   else if(/^s[0-3]$/.test(key))edit.body.statuses[+key[1]]=el.value;
   else if(Object.hasOwn(limits,key)||key==='status'||key==='track'&&!edit.body.readings.length&&!edit.body.section)edit.body[key]=el.value;
  }
  if(form?.dataset.form==='fw-review'&&/^n[0-3]$/.test(el.name)){
   const id=form.dataset.track,row=section(id);row.raw[+el.name[1]]=el.value;
   if(row.done){
    row.done=false;
    document.querySelector('#fw-out').innerHTML=result(id,spec(id,english()),row);
    form.querySelector('.fw-attach').hidden=true;form.querySelector('.fw-error').textContent='';
   }
  }
 }
 async function submit(form){
  const op=form.dataset.form;
  if(op==='fw-route'){
   symptom=form.elements.observation.value.trim();
   matches=recommend(symptom);if(matches.length)return go('field/'+matches[0]);
   return render();
  }
  if(op==='fw-review'){
   const id=form.dataset.track,row=section(id),data=new FormData(form);
   row.raw=[0,1,2,3].map(i=>data.get('n'+i));row.done=true;
   const r=analyze(id,row.raw,english());
   await render();if(r?.metrics)focus('#fw-out');return;
  }
  if(op==='fw-doc'){
   for(const el of form.elements)if(el.name)listen(el);
   const doc=normalize(edit.body);if(!doc)return toast(t('تحقق من التاريخ ومعرّف المعدّة والحقول.','Check the date, tag and field lengths.'));
   edit.body=doc;saveTemp();return go('record');
  }
 }
 async function act(what,id){
  const owner=who;
  if(what==='demo'&&track(id)){
   const row=section(id);
   if(row.raw.some(Boolean)&&!row.demo&&!confirm(t('استبدال القراءات الحالية بمثال تدريبي؟','Replace current readings with a sample?')))return;
   Object.assign(row,{raw:sample(id),done:false,demo:true});return render();
  }
  if(what==='reset'){inputs.delete(id);symptom='';matches=null;sampleRow=null;return render()}
  if(what==='csv'){
   if(!sampleRow||!sampleRow.rows[+id])return;
   const which=sampleRow.id;
   inputs.set(which,{raw:sampleRow.rows[+id],demo:false,done:false});sampleRow=null;await render();focus('.fw-readings input, .fw-readings select');return;
  }
  if(['attach','new','template'].includes(what)){
   const [path,asset]=id?.split(':')||[];
   const scope=what==='template'?fromPath(path):null;
   const kit=kitFor(asset);
   if(what==='template'&&(!scope||(scope.branch.id==='lab'?!kit:!!asset)))return;
   if(edit&&!temporary.some(x=>x.id===edit.id&&JSON.stringify(x.body)===JSON.stringify(edit.body))&&
      !confirm(t('بدء تقرير جديد وترك التعديلات الحالية؟','Start a new report and discard current edits?')))return;
   const obj=blankForm(scope?.area||(what==='attach'?id:'protection'));
   if(scope){
    obj.body.section=scope.path;
    if(kit)Object.assign(obj.body,{kit:kit.id,equipment:tr(kit.name)});
   }
   if(what==='attach'){
    const row=section(id);
    if(!row.done||!analyze(id,row.raw)?.metrics)return;
    Object.assign(obj.body,{readings:[...row.raw],example:row.demo,equipment:tr(track(id).label),notes:symptom,tag:row.demo?'DEMO-01':''});
   }
   edit=obj;return go('inspection');
  }
  if(what==='open'||what==='fetch'||what==='import'){
   const value=what==='open'?byId(id):what==='import'?newEntry(imports[+id]):await request('get',{id});
   if(who!==owner||!value)return;
   const body=normalize(value.body);if(!body)return toast(t('تقرير غير صالح','Invalid record'));
   edit={...value,body};if(what==='import')saveTemp();
   return go('record');
  }
  if(what==='downloadAll')return file(temporary.map(r=>r.body));
  if(!edit)return;
  if(what==='download')return file([edit.body]);
  if(what==='save'&&authenticated()){
   const ref=edit;
   const result=await request('save',ref);
   if(who!==owner||edit!==ref)return;
   ref.revision=result.revision;temporary=temporary.filter(x=>x.id!==ref.id);
   await render();toast(t('حُفظ التقرير في حسابك','Saved privately to your account'));return;
  }
  if(what==='remove'){
   const cloud=edit.revision>0;
   if(!confirm(cloud?t('حذف التقرير من حسابك ومسوداته هنا؟','Delete the account report and its temporary copy?'):t('حذف المسودة المؤقتة؟','Remove this temporary draft?')))return;
   const ref=edit;
   if(cloud)await request('delete',{id:ref.id,revision:ref.revision});
   if(who!==owner||edit!==ref)return;
   temporary=temporary.filter(x=>x.id!==ref.id);edit=null;return go('reports');
  }
 }
 async function files(el){
  const f=el.files?.[0];if(!f)return;
  const csv=el.hasAttribute('data-fw-csv');
  const area=document.querySelector(csv?'#fw-rows':'#fw-imported');
  if(!area)return;
  area.textContent='';sampleRow=null;imports=[];
  const bad=()=>{area.textContent=t('تحقّق من الحجم والصيغة والقيم. لم يتم استيراد شيء.','Check size, format and values. Nothing imported.')};
  if(f.size>(csv?262144:3000000))return bad();
  try{
   const text=await f.text();if(!el.isConnected)return;
   if(csv){
    const id=el.dataset.fwCsv;
    const rows=text.trim().split(/\r?\n/).slice(1).map(x=>x.split(',').map(s=>s.trim()));
    if(!rows.length||rows.length>1000||rows.some(r=>!analyze(id,r)?.metrics))return bad();
    sampleRow={id,rows};
    area.innerHTML=`<p>${t('اختر صفّاً لمراجعته','Select a reading to review')}</p><div class="fw-rows">${rows.map((r,i)=>action('csv',(i+1)+' · '+r.map(esc).join(' / '),'','btn plain',i)).join('')}</div>`;
   }else{
    imports=unpack(text);
    if(!imports.length)return bad();
    area.innerHTML=`<p>${t('اختر تقريراً لاستيراده كمسودة','Choose one record to import as a draft')}</p><div class="fw-rows">${imports.map((r,i)=>card({body:r,id:i},'import')).join('')}</div>`;
   }
  }catch{bad()}
 }
 return {review,banner,reports,editor,record,listen,act,submit,files,checkUser};
}
