import {knowledgeSearch} from './knowledge-agent.mjs';
import {sensitive,hazardous,tutorCatalog} from './tutor-model.mjs';
import {I} from './icons.mjs';

// Only the already-published curriculum is eligible. No reports, account info,
// expert messages, private maps, draft topics or owner memory enter this index.
export function chatEvidence(items,question,scope='',step=-1,previous=''){
 if(sensitive(question)||hazardous(question))return [];
 const scoped=scope?items.filter(x=>x.id===scope):items;
 const clean=String(question).trim();
 const follow=/^(?:اشرح(?:لي)?(?:ها|ه)?|وضح(?:لي)?|بسط(?:ها)?|كمل|اكثر|مثال(?: اخر)?|شلون|ليش|شنو يعني|more|explain|simplify|example|continue|why|how)[.؟?!\s]*$/i.test(clean);
 if(follow&&(scope||previous)){
  const active=scoped.filter(x=>x.id===(scope||previous));
  return [...active].sort((a,b)=>Number(b.index===step)-Number(a.index===step)).slice(0,2);
 }
 const hits=knowledgeSearch(scoped,clean,8);
 if(hits.length)return hits.slice(0,3);
 // A short reference to the current roadmap selects its visible node.
 if(scope&&/^(?:هذا|هاي|هاذا|شرح هذا|اشرح هذا|شنو هذا|what is this|explain this)[.؟?!\s]*$/i.test(clean))return scoped.filter(x=>x.index===step).slice(0,1);
 return [];
}
export function specialistDomain(item){
 const id=item?.id||'';
 if(/-electrical-|^kit-|^field-(protection|power)|^practice-(protection|power)/.test(id))return 'electrical';
 if(/-instrumentation-|^lesson-loop|^field-(loop|logic)|^practice-(loop|logic)/.test(id))return 'instrumentation';
 if(/-mechanical-|^field-pump|^practice-pump/.test(id))return 'mechanical';
 if(/^mg-|^tool-|^register$|^practice-bids/.test(id))return 'management';
 return 'general';
}
export function specialtyItems(items,specialty){
 return specialty==='auto'||!['electrical','instrumentation','mechanical','management'].includes(specialty)?items:items.filter(x=>specialistDomain(x)===specialty);
}
export function createContextChat({t,esc,link,btn,api,maps,viewer,config,english,modal,dialog,parts}){
 let state=null,serial=0;
 const current=()=>viewer()?.uid||'';
 const domainLabel=k=>({electrical:t('مختص الكهرباء والحماية','Electrical specialist'),instrumentation:t('مختص أجهزة القياس والتحكم','Instrumentation specialist'),mechanical:t('مختص الميكانيك والطاقة','Mechanical specialist'),management:t('مختص الإدارة والعقود','Contracts specialist'),general:t('مساعد عام','General tutor'),auto:t('تلقائي · حسب السؤال والموضوع','Auto · based on question and topic')})[k];
 function close(){serial++;state=null}
 function availableModels(){
  const c=config();return ['local',...(viewer()&&!viewer().trial&&c.ai?['openai']:[]),...(viewer()&&!viewer().trial&&c.tutorLinked?['router']:[])];
 }
 function open(){
  close();
  const ctx=maps.chatContext(parts());
  state={uid:current(),index:maps.knowledgeItems(),scope:ctx.id,step:ctx.step,previous:'',rows:[],engine:'local'};
  const scope=state.index.find(x=>x.id===state.scope&&x.index===state.step)||state.index.find(x=>x.id===state.scope);
  modal(t('اسأل ExpertBridge','Ask ExpertBridge'),`<section id="context-chat" class="cc stack">
   <div class="cc-context" id="cc-context"><span>${I('BookOpen',18)}</span><div><small>${t('سياق المحادثة','Conversation context')}</small><b>${esc(scope?.title||t('كل المنهج الهندسي والإداري','Entire curriculum'))}</b>${scope?.step?'<small>'+esc(scope.step)+'</small>':''}</div>${scope?btn('context-global',t('كل المنهج','All topics'),'','btn soft'):''}</div>
   <div class="cc-controls"><label>${t('التخصص المعرفي','Knowledge specialty')}<select id="cc-specialty">${['auto','electrical','instrumentation','mechanical','management'].map(k=>'<option value="'+k+'">'+domainLabel(k)+'</option>').join('')}</select></label><label>${t('طريقة الإجابة','Answer mode')}<select id="cc-engine">${availableModels().map(k=>'<option value="'+k+'">'+(k==='local'?t('معرفة المنهج · محلي','Course knowledge · local'):k==='router'?'OpenRouter':'OpenAI')+'</option>').join('')}</select></label>${btn('context-reset',t('محادثة جديدة','New chat'),'Plus','bare')}</div>
   <div id="cc-thread" class="cc-thread" role="log" aria-live="polite"><p class="cc-welcome">${t('هلا بيك! اسألني عن الموضوع المفتوح أو ابحث في المنهج، مثلاً: شنو عندك عن الريلي؟','Hi! Ask about the open topic or search the course, e.g. What can I learn about relays?')}</p></div>
   <form data-form="context-chat" class="cc-compose" autocomplete="off"><label for="cc-question">${t('سؤالك','Your question')}</label><textarea id="cc-question" name="question" rows="2" maxlength="700" required dir="auto" placeholder="${t('اكتب سؤالك هنا…','Type your question…')}"></textarea><button class="btn" type="submit">${I('Send',18)} ${t('إرسال','Send')}</button></form>
   <small class="cc-note">${t('البحث المحلي لا يرسل أسئلتك إلى أي مزود. اختيار نموذج خارجي يطلب تأكيداً قبل الإرسال. لا تكتب بيانات خاصة.','Local search sends no questions to a provider. External models require confirmation before sending. Omit private data.')}</small>
   <div class="actions">${link('tutor',t('إعدادات المساعد والنماذج','Tutor and model settings'),'Sparkles','bare')}${viewer()?.staff==='owner'&&!viewer()?.trial?link('knowledge-agent',t('خبير المعرفة للمالك','Owner knowledge expert'),'BookOpen','bare'):''}</div></section>`);
  dialog.querySelector('#cc-question')?.focus();
 }
 function valid(st,k){return state===st&&serial===k&&st.uid===current()&&dialog.open&&!!dialog.querySelector('#context-chat')}
 function evidenceCard(x){
  return `<div class="cc-source"><strong>${esc(x.title)} — ${esc(x.step)}</strong><p dir="auto">${esc((x.explanation||x.text).slice(0,1700))}</p><div class="actions">${link(x.route,t('افتح الدرس','Open lesson'),'BookOpen','bare')}${(x.sources||[]).slice(0,2).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label)}</a>`).join('')}</div></div>`;
 }
 function paint(){
  if(!state)return;
  const el=dialog.querySelector('#cc-thread');if(!el)return;
  el.innerHTML=state.rows.map(r=>`<div class="cc-turn"><div class="cc-me" dir="auto">${esc(r.question)}</div><div class="cc-reply"><strong>${I('Sparkles',17)} ${esc(r.model||t('معرفة المنهج','Course knowledge'))}</strong><p dir="auto">${esc(r.answer||t('جارٍ إعداد الإجابة…','Preparing answer…'))}</p>${r.evidence?.map(evidenceCard).join('')||''}</div></div>`).join('')||'<p class="cc-welcome">'+t('اسأل عن أي موضوع في المنهج.','Ask about any curriculum topic.')+'</p>';
  el.scrollTop=el.scrollHeight;
 }
 function action(op){
  if(!state)return;
  if(op==='reset'){state.rows=[];state.previous='';serial++;paint()}
  if(op==='global'){state.scope='';state.step=-1;state.previous='';dialog.querySelector('#cc-context').innerHTML='<b>'+t('كل المنهج الهندسي والإداري','Entire curriculum')+'</b>'}
  dialog.querySelector('#cc-question')?.focus();
 }
 async function submit(form){
  const st=state;if(!st||st.uid!==current()||!dialog.open)return;
  const q=String(new FormData(form).get('question')||'').trim().slice(0,700);
  if(!q)return;
  const engine=dialog.querySelector('#cc-engine')?.value||'local';
  if(!availableModels().includes(engine))return;
  const safe=!sensitive(q)&&!hazardous(q);
  const specialty=dialog.querySelector('#cc-specialty')?.value||'auto',index=specialtyItems(st.index,specialty);
  const scope=specialty==='auto'?st.scope:index.some(x=>x.id===st.scope)?st.scope:'';
  const hits=safe?chatEvidence(index,q,scope,scope?st.step:-1,st.previous):[];
  if(hits.length)st.previous=hits[0].id;
  const row={question:safe?q:t('سؤال غير محفوظ لأسباب الخصوصية أو السلامة','Question not retained for privacy or safety'),answer:!safe?t('استخدم سؤالاً تعليمياً دون بيانات خاصة أو إجراءات خطرة على معدات فعلية.','Use a study question without private data or hazardous real-equipment instructions.'):hits.length?t('هذه أقرب المعلومات المنشورة في المنهج لسؤالك:','These are the closest published course explanations:'):t('لم أجد شرحاً مطابقاً. حدّد المصطلح أو استخدم زر كل المنهج، أو جرّب اسماً إنجليزياً.','No matching explanation found. Name a technical term, select all topics, or try its English name.'),evidence:hits.slice(0,2),model:domainLabel(specialty==='auto'?(hits.length?specialistDomain(hits[0]):'general'):specialty)};
  st.rows.push(row);st.rows=st.rows.slice(-8);form.reset();paint();
  if(engine==='local'||!safe)return;
  const isOwner=viewer()?.staff==='owner'&&!viewer()?.trial;
  if(!confirm(isOwner&&hits.length?t('هل توافق على إرسال السؤال ومقتطفات المنهج المنشور إلى النموذج؟','Send your question and published excerpts to this model?'):t('هل توافق على إرسال السؤال والموضوع التدريبي إلى النموذج؟','Send your question and study topic to this model?')))return;
  const k=++serial,person=st.uid;
  row.model=t('النموذج المتصل','Connected model');row.answer=t('جارٍ إعداد الإجابة…','Preparing an answer…');paint();
  try{
   let r;
   if(isOwner&&hits.length){
    r=await api('editor-agent',{scope:'knowledge',viewer:person,engine,command:q,lang:english()?'en':'ar',evidence:hits.slice(0,3).map(x=>({id:x.id,title:x.title.slice(0,350),step:x.step.slice(0,350),text:(x.explanation||x.text).slice(0,1600)}))});
   }else{
    const catalog=tutorCatalog(english()).byId,topic=hits[0]?.id||st.scope||st.previous;
    r=await api('coach',{viewer:person,engine,topic:catalog.has(topic)?topic:'',question:q,turns:[],lang:english()?'en':'ar'});
   }
   if(!valid(st,k))return;
   row.answer=r.answer;row.model=r.model||row.model;
  }catch(e){if(!valid(st,k))return;row.model=t('معرفة المنهج','Course knowledge');row.answer=t('النموذج غير متاح حالياً. بقيت نتائج المنهج المحلي أدناه.','Model unavailable. Local course results remain below.')}
  if(valid(st,k))paint();
 }
 return {open,close,action,submit};
}
