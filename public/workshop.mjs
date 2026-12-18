import {areas,findArea,makeCase,points,brief,nextCase,parseNumber,grade,advance} from './practice.mjs';
import {I} from './icons.mjs';
const references={"ct":["Schneider Electric","https://download.se.com/files?p_Doc_Ref=P3U_en_M-NAM&amp;p_File_Name=P3U_en_M_J006_ANSI_web.pdf&amp;p_enDocType=User+guide#page=45"],"ma":["NI","https://knowledge.ni.com/KnowledgeArticleDetails?id=kA00Z000000PASfSAO"],"logic":["Siemens","https://docs.tia.siemens.cloud/r/simatic_s7_1200_manual_collection_enus_20/basic-instructions/bit-logic-operations/bit-logic-instructions"],"pump":["KSB","https://www.ksb.com/en-global/centrifugal-pump-lexicon/article/differential-pressure-1118054"],"power":["EIA","https://www.eia.gov/energyexplained/electricity/measuring-electricity.php"]};

const vis=(id,v)=>`lab/${id}/${v}`;
const tracks=areas.slice(0,6);
function visual(c){
 const white='#e6f5ff',cyan='#6deccc',blue='#86b8ff',muted='#aacbff';
 const line=(d,color=blue,width=3)=>`<path d="${d}" stroke="${color}" stroke-width="${width}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
 const label=(x,y,str,color=white,s=15)=>`<text x="${x}" y="${y}" font-family="Arial, sans-serif" fill="${color}" font-weight="700" font-size="${s}" text-anchor="middle">${str}</text>`;
 const rect=(x,y,w,h,stroke=blue,bg='#132e5a')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${bg}" stroke="${stroke}" stroke-width="2"/>`;
 const circle=(x,y,r,color=cyan)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#11294e" stroke="${color}" stroke-width="3"/>`;
 let body='';
 if(c.id==='protection'){
  body=line('M27 56H170M100 56V30M100 30H150',muted,4)+line('M27 56H175',cyan,5)+
  [0,1,2].map(i=>`<ellipse cx="${66+13*i}" cy="56" rx="9" ry="24" fill="none" stroke="#ffc668" stroke-width="3"/>`).join('')+
  line('M66 32V18H210V34M92 80V98H210V80',blue,2)+rect(180,31,89,51)+rect(190,41,69,30,cyan)+label(224,62,c.diagram[1],cyan)+
  line('M269 56H319',muted,2)+rect(316,31,117,51)+label(375,62,c.diagram[2])+label(82,124,c.diagram[0],white)+label(224,124,'RELAY',muted,12)+label(375,124,'HMI',muted,12);
 }else if(c.id==='loop'){
  body=line('M20 89H128M20 101H128',blue,3)+line('M74 89V65')+circle(74,38,28)+label(74,43,'PT')+
  line('M102 38H194V67H306',cyan,2)+label(222,50,c.diagram[1],cyan)+rect(306,33,115,71)+label(363,74,c.diagram[2])+label(74,124,c.diagram[0],muted,13)+line('M301 61L307 67L301 73',cyan);
 }else if(c.logic){
  let [a,b,r,f]=c.logic;
  body=label(32,34,'A · '+a)+label(32,80,'B · '+b)+line('M60 29H92M60 75H76V52H92')+rect(92,17,59,47)+label(122,48,'&',cyan,23)+line('M151 40H241M174 80H215V61H241')+label(193,28,'PERM',muted,12)+label(138,85,'REQ · '+r)+rect(241,26,60,49)+label(271,58,'&',cyan,24)+line('M301 50H352')+label(388,55,'CMD ?')+rect(345,82,86,36,'#ffc668')+label(388,105,'FB · '+f,'#ffc668');
 }else if(c.id==='pump'){
  body=line('M30 78H174M30 89H174M218 20H420M218 31H420',blue,4)+line('M116 73L127 84L116 94M327 15L338 25L327 36',cyan,3)+circle(218,67,45)+line('M196 43L247 66L196 90Z',cyan,3)+label(83,62,c.diagram[0])+label(349,60,c.diagram[2])+label(218,134,c.diagram[1],cyan);
 }else if(c.bars){
  const [p,q,h]=c.bars,y=112-p*1.7,z=112-q*1.7,x=32+h*97;
  body=`<path d="M32 112V${y}H${x}V${z}H420V112Z" fill="#53dcca33"/>`+line('M32 15V112H420',blue,1.5)+line(`M32 ${y}H${x}V${z}H420`,cyan,3)+label((32+x)/2,y-9,p+' MW')+label((420+x)/2,z-9,q+' MW')+[0,1,2,3,4].map(i=>label(32+97*i,131,i+' h',muted,12)).join('');
 }else if(c.id==='commission'){
  body=line('M75 59H383',cyan,3)+c.diagram.map((s,i)=>rect(15+i*155,33,110,54,i===0?cyan:blue)+label(70+i*155,65,s)).join('')+line('M146 53L153 59L146 65M301 53L308 59L301 65',cyan)+['FIELD','JUNCTION BOX','DCS'].map((s,i)=>label(70+i*155,110,s,muted,12)).join('');
 }
 return body?`<svg class="schematic" viewBox="0 0 452 145" aria-hidden="true" direction="ltr">${body}</svg>`:'';
}




export function workshop({t,tr,esc,btn,link,head,arrow,note,api,get,save,viewer,english,toast,render,go}){
 let state=get('eb-work',{}),last=null,working=null;
 const personal=()=>viewer()?viewer().trial?t('نتائج مؤقتة لجلسة الضيف','Temporary guest results'):t('تُحفظ النتائج في حسابك','Results saved in your account'):t('نتائج الزائر على هذا المتصفح فقط','Visitor results stay in this browser');
 const address=(id,v)=>location.origin+'/#'+vis(id,v);
 const fresh=id=>state[id]?(state[id].variant+1)%4:0;
 const done=()=>areas.filter(a=>state[a.id]?.marks===7).length;


 function cards(items){
  return `<div class="labcards">${items.map(a=>{
   const r=state[a.id];
   return `<a class="casecard ${a.id}" href="#${vis(a.id,fresh(a.id))}">
    <div class="tileicon">${I(a.icon,25)}</div><div class="casewords"><div class="row"><small dir="ltr">${a.code}</small>${r?`<small class="marks" dir="ltr">${points(r.marks)} / 3</small>`:''}</div><h3>${tr(a.label)}</h3><p>${tr(a.summary).replace('4–20 mA','<bdi dir="ltr">4–20 mA</bdi>')}</p></div><span class="east">${arrow()}</span></a>`;
  }).join('')}</div>`;
 }
 function rail(){
  return `<section class="labrail"><div class="row section"><div><h2>${t('الهندسة العملية','Practical engineering')}</h2><p>${t('اختر تخصّصاً وجرّب قراءة بيانات من وردية افتراضية.','Choose a field and work through a simulated shift.')}</p></div>
    ${link('lab',t('كل التمارين','All exercises')+' '+arrow(),'','bare')}</div>${cards(tracks)}</section>`;
 }
 function catalogue(){
  return head(t('مختبر المواقف العملية','Hands-on practice'),t('أربع حالات في كل قسم. حلّ الحالة ثم راجع تفسير كل خطوة.','Four cases in each section. Solve one and review the reasoning behind each step.'),link('plan',t('نتائجي','My results'),'Target','btn soft'))+
   `<div class="labtitle"><span>${I('CircuitBoard')} ${t('الهندسة العملية','Practical engineering')}</span><small>${t('6 أقسام · 24 حالة','6 sections · 24 cases')}</small></div>${cards(tracks)}
    <div class="labtitle"><span>${I('BriefcaseBusiness')} ${t('مهارات مهنية','Professional skills')}</span><small>${t('3 أقسام · 12 حالة','3 sections · 12 cases')}</small></div>${cards(areas.slice(6))}
    <p class="labdisclaimer">${t('البيانات افتراضية للتدريب على تحليل الوثائق والقراءات. لا تستخدمها لتشغيل المعدات أو ضبط الحماية.','The data is fictional and intended for interpreting records. Do not use it to operate equipment or set protection parameters.')}</p>`;
 }
 function summary(){
  const list=areas.filter(a=>state[a.id]);
  const next=nextCase(state);
  return `<section class="panel stack labplan"><div class="row"><h2>${I('CircuitBoard',24)} ${t('المهارات العملية','Practical skills')}</h2><small>${done()} / ${areas.length} ${t('بدرجة كاملة','with full marks')}</small></div>
  ${list.length?`<div class="ledger">${list.map(a=>{const h=state[a.id];return `<a href="#review/${a.id}"><b>${tr(a.label)}</b><span>${t('أول محاولة','First')} <bdi>${h.first}/3</bdi></span><span>${t('آخر محاولة','Last')} <bdi>${points(h.marks)}/3</bdi></span>${arrow()}</a>`}).join('')}</div>`:''}
  <div class="row"><p>${personal()}</p>${next?link(vis(next.id,fresh(next.id)),(state[next.id]?t('تدرّب مجدداً','Practise again'):t('جرّب','Try'))+' · '+tr(next.label),'Play','btn soft'):link('lab',t('افتح المختبر','Open practice'),'CircuitBoard','btn soft')}</div></section>`;
 }
 function reference(c){
  const ref=references[c.ref];
  return `<section class="board"><div class="row"><b>${I(c.meta.icon,18)} ${t('بيانات التمرين','Case data')}</b><code dir="ltr">${c.meta.code}</code></div>
    ${visual(c)}
    ${c.formula?`<div class="logicEq" dir="ltr">${c.formula}</div>`:''}
    <div class="numbers">${c.stats.map(([key,value])=>`<div><span>${key}</span><bdi dir="ltr">${value}</bdi></div>`).join('')}</div>
    ${c.table?`<table dir="ltr"><thead><tr>${c.table[0].map(n=>`<th>${n}</th>`).join('')}</tr></thead><tbody>${c.table.slice(1).map(row=>`<tr>${row.map(n=>`<td>${n}</td>`).join('')}</tr>`).join('')}</tbody></table>`:''}
    </section><p class="hint caseinfo">${c.intro}</p>
    ${ref?`<a class="source" href="${ref[1]}" target="_blank" rel="noopener noreferrer">${t('مرجع المبدأ','Reference')} · ${ref[0]} ${I('ArrowUpRight',15)}</a>`:''}`;
 }
 function task(s,i,draft){
  const choice=draft?.[i]??'';
  return `<fieldset class="practiceItem"><legend><span>${i+1}</span> ${s.name}</legend><div class="ask">${s.ask}</div>
   ${s.options?`<div class="answers">${s.options.map((o,k)=>`<label class="option"><input type="radio" name="q${i}" value="${k}" ${String(k)===choice?'checked':''} required><bdi>${esc(o)}</bdi></label>`).join('')}</div>`:
   `<label class="calcin" dir="ltr"><input aria-label="${s.ask}" name="q${i}" type="text" inputmode="decimal" maxlength="17" placeholder="…" autocomplete="off" required value="${esc(choice)}"><b>${s.unit}</b></label>`}
   <details class="hintdrop"><summary>${I('Lightbulb',16)} ${t('تلميح','Hint')}</summary><p>${s.hint}</p></details></fieldset>`;
 }
 function page(id,index){
  if(!id)return catalogue();
  const v=index===undefined?fresh(id):Number(index);
  const c=makeCase(id,v,english());
  if(!c)return catalogue();
  const key=id+'-'+v;
  if(working?.key!==key)working={key,values:[],run:crypto.randomUUID()};
  const past=state[id];
  return `<div class="row labcrumb">${link('lab',t('كل التمارين','All exercises'),'LibraryBig','bare')}<div class="actions">${btn('shareCase',t('نسخ رابط التمرين','Copy case link'),'Link','bare',key)}</div></div>
   <div class="row section labheading"><div><small>${tr(c.meta.label)}</small><h1>${c.title}</h1></div>
   <nav-block class="variants"><b>${t('الحالة','Case')}</b>${[0,1,2,3].map(n=>`<a href="#${vis(id,n)}" ${n===v?'aria-current="page"':''}>${n+1}</a>`).join('')}</nav-block></div>
   <div class="briefgrid"><div class="reading">${reference(c)}${link('ask/'+id+'/'+v+'/lab',t('اسأل خبير','Ask a mentor'),'UsersRound','btn soft')}${tracks.includes(c.meta)?link('field/'+id,t('راجع قراءاتك في Fieldwise','Review readings in Fieldwise'),'Gauge','bare'):''}${past?link('review/'+id,t('عرض آخر نتيجة','View latest result'),'ChartNoAxesCombined','bare'):''}
   <p class="hint">${t('كل القيم تدريبية. لا تعتمدها كإعدادات أو تعليمات موقع.','Simulated readings only. Never use these as field settings or instructions.')}</p></div>
   <form class="panel stack workform" data-form="practice" data-track="${id}" data-v="${v}" data-run="${working.run}">
   ${c.steps.map((s,i)=>task(s,i,working.values)).join('')}
   <p class="hint">${personal()}</p><button class="btn">${I('ListChecks')} ${t('راجع إجاباتي','Review my answers')}</button></form></div>`;
 }
 function practiceBox(c){
  if(!c.logic)return '';
  return `<div class="panel stack"><h3>${t('جرّب المنطق بنفسك','Try the logic yourself')}</h3><p>${t('غيّر أي إشارة افتراضية ولاحظ النتيجة. هذا لا يغيّر درجتك.','Toggle a simulated input and watch the result. This does not affect your score.')}</p>
  <div class="switches" dir="ltr">${['A','B','REQ','FB'].map((name,i)=>`<label><input name="in${i}" type="checkbox" ${c.logic[i]?'checked':''}>${name}</label>`).join('')}</div>
  <output class="logicout" dir="ltr" aria-live="polite">${simulate(c.logic)}</output></div>`;
 }
 function simulate(inputs){
  let [a,b,r,fb]=inputs,per=Number(a&&b),cmd=Number(per&&r);
  return `PERM ${per}  ·  CMD ${cmd}  ·  FB ${Number(fb)}  ·  ${cmd===Number(fb)?t('تطابق','Match'):t('اختلاف','Mismatch')}`;
 }




 function review(id){
  const r=state[id];if(!r||!findArea(id))return catalogue();
  const c=makeCase(id,r.variant,english()),bad=c.steps.findIndex((s,i)=>!(r.marks&(1<<i)));
  const steps=last?.key===id+'-'+c.v?last.answers:null;
  const message=brief(c,r.marks,english());
  return `<div class="row labcrumb">${link('lab',t('كل التمارين','All exercises'),'LibraryBig','bare')}${btn('print',t('طباعة النتيجة','Print review'),'ClipboardList','bare')}</div>
   ${head(tr(c.meta.label),c.title+' · '+t('حالة','Case')+' '+(c.v+1),link(vis(id,fresh(id)),t('جرّب حالة جديدة','Try a new case'),'RefreshCw','btn'))}
   <div class="resultbar"><div class="scorebig" dir="ltr">${points(r.marks)}<span> / 3</span></div><div><h2>${bad<0?t('أجبت عن الخطوات الثلاث بشكل صحيح','All three steps are correct'):t('ابدأ بمراجعة ','Review first · ')+c.steps[bad].name}</h2>
   <p>${t('أول محاولة','First')} <bdi>${r.first}/3</bdi> · ${t('الأفضل','Best')} <bdi>${r.best}/3</bdi> · ${t('عدد المحاولات','Attempts')} ${r.attempts}</p></div></div>
   <div class="briefgrid reviewgrid"><div class="stack">
   <div class="panel breakdown">${c.steps.map((s,i)=>{
    const ok=Boolean(r.marks & (1<<i));const show=value=>s.options?s.options[Number(value)]:value+' '+s.unit;
    return `<section><small class="${ok?'passed':'again'}">${I(ok?'CircleCheck':'RefreshCw',16)} ${ok?t('صحيح','Correct'):t('للمراجعة','Review')}</small>
    <h3>${i+1}. ${s.name}</h3><p>${s.ask}</p>
    ${!ok&&steps?`<p>${t('إجابتك','You entered')} · <bdi>${esc(show(steps[i]))}</bdi></p>`:''}
    <bdi class="solution">${esc(show(s.answer))}</bdi><p>${s.hint}</p><bdi dir="auto" class="calcline">${esc(s.why)}</bdi></section>`;
   }).join('')}</div>
   ${c.compose?`<div class="panel stack"><h3>${t('النموذج المكتمل','Complete example')}</h3><p class="calcline" dir="ltr">${esc(c.steps.map(s=>s.options[s.answer]).join(c.compose))}</p></div>`:''}
   ${practiceBox(c)}
   ${tracks.includes(c.meta)?link('field/'+id,t('ارجع إلى قراءات Fieldwise','Return to Fieldwise'),'Gauge','btn soft'):''}
   <div class="actions">${link(vis(id,c.v),t('أعد نفس الحالة','Repeat this case'),'RefreshCw','btn soft')}${['loop','sql','english','bids'].includes(id)?link('lesson/'+id+'-'+Math.max(0,bad),t('راجع الدرس','Review lesson'),'BookOpen','bare'):''}</div>
   </div>
   <aside class="stack"><div class="panel stack consult"><small>${I('UsersRound',18)} ${t('من التمرين إلى الجلسة','From practice to mentoring')}</small>
   <h3>${t('سؤالك للخبير','Your question for a mentor')}</h3>
   <div class="casebrief" id="briefText">${esc(message)}</div>
   ${btn('copyBrief',t('نسخ السؤال مع رابط التمرين','Copy question and exercise link'),'Copy','btn soft',id+'-'+c.v)}
   ${link('ask/'+id+'/'+c.v+'/lab',t('اسأل خبير','Ask a mentor'),'Search')}
   ${btn('withFriend',t('تدرّب مع صديق','Practise with a friend'),'CalendarPlus','btn plain',id+'-'+c.v)}
   <p class="hint">${t('نسخ السؤال يشمل موضوع المراجعة. دعوة الصديق تفتح نفس الحالة بدون إجاباتك أو درجتك.','The question includes your review topic. Friend invitations open the same case without answers or scores.')}</p></div>
   <details class="panel viewdata"><summary>${t('بيانات التمرين','Case data')}</summary>${reference(c)}</details></aside></div>`;
 }
 async function submit(form){
  const id=form.dataset.track,v=Number(form.dataset.v);
  const data=new FormData(form),answers=[0,1,2].map(i=>data.get('q'+i));
  const marks=grade(id,v,answers);
  if(marks===null){
   const invalid=answers.findIndex(n=>!Number.isFinite(parseNumber(n)));
   if(invalid>=0)form.elements['q'+invalid].focus();
   return toast(t('أدخل رقماً فقط. تكتب الكسور مثل 2.5 أو ٢٫٥.','Use just a number, such as 2.5.'));
  }
  if(viewer())state=await api('practice',{track:id,variant:v,answers,run:form.dataset.run});
  else{state=advance(state,id,v,marks);save('eb-work',state)}
  last={key:id+'-'+v,answers};working=null;
  if(form.isConnected)go('review/'+id);
 }
 function listen(el){
  if(el.closest('.switches')){
   const values=[...document.querySelectorAll('.switches input')].map(s=>+s.checked);
   document.querySelector('.logicout').textContent=simulate(values);
  }
  if(working&&el.form?.dataset.form==='practice'&&/^q[012]$/.test(el.name))working.values[Number(el.name[1])]=el.value;
 }
 function setUser(data){state=data||get('eb-work',{});last=working=null}
 function erase(){state={};last=working=null;save('eb-work',{})}
 function prompt(id,v,expert=false){
  const c=makeCase(id,Number(v),english());
  if(!c)return '';
  return brief(c,expert&&state[id]?.variant===c.v?state[id].marks:7,english());
 }
 async function copy(act,key){
  const [id,index]=key.split('-'),v=+index;
  if(!makeCase(id,v))return;
  const value=(act==='copyBrief'?prompt(id,v,true)+'\n':'')+address(id,v);
  try{await navigator.clipboard.writeText(value);toast(t('تم النسخ','Copied'))}
  catch{window.prompt(t('انسخ النص يدوياً','Copy manually'),value)}
 }
 return {summary,rail,catalogue,review,page,submit,listen,setUser,erase,prompt,copy};

}
