export const KNOWLEDGE_ID='owner-knowledge-v1';
const norm=s=>String(s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[\u064b-\u065f\u0640]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/(^| )ال(?=[\p{Script=Arabic}]{3})/gu,'$1').trim();
const groups=[['pms','power management','اداره الطاقه','اداره القدره'],['relay','relays','protection','ريليه','ريلي','حمايه'],['ct','current transformer','محول التيار'],['hart','هارت'],['plc','بي ال سي'],['dcs','دي سي اس'],['instrumentation','انسترومنت','انسترومنتيشن','اجهزه القياس'],['commissioning','كمشننك','كمشننج','التشغيل التجريبي'],['gas turbine','gtpp','توربين غازي','توربينات الغاز'],['contracts','contract','العقود','عقد'],['troubleshooting','fault','اعطال','تشخيص'],['pid','p id','بي اي دي'],['governor','governer','حوكمه السرعه','حاكم السرعه'],['reverse power','القدره العكسيه','عكس القدره']];
const stop=new Set('what how the of is for and explain about please to in a an لي عن ما هو هي كيف شنو عندك اشرح اريد ان في من علي على هذا هذه موضوع ال'.split(' '));
export function knowledgeSearch(items,question,limit=8){
 const q=norm(question);if(!q)return [];
 const words=[...new Set(q.split(' ').filter(w=>w.length>1&&!stop.has(w)))].slice(0,24);
 const aliases=groups.filter(g=>g.some(w=>(' '+q+' ').includes(' '+norm(w)+' '))).flat().map(norm);
 if(!words.length&&!aliases.length)return [];
 const contains=(hay,word)=>(' '+hay+' ').includes(' '+word+' ')||(word.length>=4&&hay.includes(word));
 return items.map(item=>{
  const title=norm([item.title,item.step,item.id].join(' ')),section=norm(item.section),body=norm(item.text);
  const terms=[...new Set([...words,...aliases])];
  let score=terms.reduce((a,w)=>a+(contains(title,w)?9:contains(section,w)?4:contains(body,w)?1:0),0);
  if(q.length>4&&title.includes(q))score+=14;
  return {...item,score};
 }).filter(v=>v.score>0).sort((a,b)=>b.score-a.score).slice(0,limit);
}
export function knowledgeMemory(doc){
 return (Array.isArray(doc?.memory)?doc.memory:[]).filter(v=>typeof v==='string'&&v.trim()&&v.length<=600).slice(0,30);
}
export function knowledgeAgent({t,btn,link,esc,owner,viewer,api,config,editAPI,install,items,missing,langKey}){
 let state=null;
 const identity=()=>viewer()?.uid+'-'+langKey();
 const b=(op,label)=>btn('ka-'+op,label,'','btn soft');
 async function page(){
  state=null;
  if(!owner())return missing();
  const who=identity();
  const [rows,record]=await Promise.all([api('topic-feed'),editAPI({id:KNOWLEDGE_ID,op:'read'})]);
  if(!owner()||identity()!==who)return missing();
  install(rows);
  const index=items();
  state={who,index,rev:record.history[0]?.rev||0,memory:knowledgeMemory(record.doc)};
  return `<article class="rm stack"><div class="actions">${link('site-agent',t('وكيل الإدارة','Site assistant'),'Sparkles','bare')} ${link('edit-topic',t('تحرير المواضيع','Topic editor'),'BookOpen','bare')}</div>
  <section class="te-agent stack"><h1>${t('خبير معرفة ExpertBridge','ExpertBridge knowledge expert')}</h1><p>${t('يقرأ المنهج المنشور بلغتك الحالية، ويبحث في الشرح والتمارين والمراجع. تُحدّث المعرفة عند فتح هذه الصفحة أو تحديثها.','Searches published explanations, exercises and references in the current language. Refresh this page to update knowledge.')}</p>
  <div class="actions"><b>${new Set(index.map(x=>x.id)).size} ${t('موضوعاً','topics')} · ${index.length} ${t('وحدة معرفية','knowledge units')}</b>${b('refresh',t('تحديث المعرفة','Refresh knowledge'))}</div>
  <label>${t('اسأل عن موضوع أو اطلب تطويره','Ask about a topic or request an improvement')}<textarea rows="3" id="ka-query" maxlength="900" placeholder="${t('اشرح الحماية أو ابحث عن PMS','Explain protection or find PMS')}"></textarea></label>
  <div class="actions">${btn('ka-search',t('بحث في المعرفة','Search knowledge'),'Search')}${config().ai||config().tutorLinked?'<select id="ka-engine" aria-label="AI"><option value="local">'+t('بحث محلي بلا نموذج','Local search, no model')+'</option>'+(config().ai?'<option value="openai">OpenAI</option>':'')+(config().tutorLinked?'<option value="router">OpenRouter</option>':'')+'</select>'+b('answer',t('اطلب إجابة أو مقترحاً','Request answer or proposal')):''}</div>
  <small>${t('البحث المحلي مجاني ولا يرسل محتوى للمزود. الإجابة التوليدية تتطلب نموذجاً متصلاً وتُرسل فقط السؤال والمقتطفات المنشورة التي تختارها بالبحث.','Local search sends nothing to a provider. Generative answers require a connected model and send only the question and retrieved published excerpts.')}</small></section>
  <div class="stack" id="ka-output" role="status"></div>
  <section class="panel stack"><h2>${t('ذاكرة المالك الخاصة','Private owner memory')}</h2><p>${t('احفظ توجيهاتك العامة المعتمدة للوكيل، لا تضف أسماء الشركات أو مستنداتها أو أسرارها. التوجيهات لا تُنشر مع المنهج، ولا تُرسل للنموذج الخارجي.','Save approved general instructions; omit company names, documents and secrets. Instructions are not published or sent to external models.')}</p>
  <div id="ka-memory">${memoryHTML()}</div>
  <label>${t('توجيه جديد','New instruction')}<textarea id="ka-note" rows="3" maxlength="600"></textarea></label>
  <div class="actions">${b('save',t('اعتماد وحفظ التوجيه','Approve and save instruction'))}${btn('ka-example',t('اقتراح توجيه هندسي','Suggest engineering instruction'),'','btn soft')}</div><small>${t('إزالة توجيه تخفيه من الذاكرة النشطة؛ النسخ السابقة تبقى في السجل الخاص.','Removing an instruction removes it from active memory; earlier versions remain in private history.')}</small></section></article>`;
 }
 function memoryHTML(){
  return state.memory.map((v,i)=>`<div class="rd-bar"><span>${esc(v)}</span>${btn('ka-remove',t('إزالة','Remove'),'','btn soft',i)}</div>`).join('')||t('لا توجد توجيهات محفوظة بعد.','No saved instructions yet.');
 }
 async function act(op,value){
  const st=state,output=document.querySelector('#ka-output'),query=document.querySelector('#ka-query');
  const valid=()=>st&&state===st&&owner()&&identity()===st.who&&output?.isConnected;
  if(!valid())return;
  if(op==='refresh'){location.reload();return}
  if(op==='example'){document.querySelector('#ka-note').value=t('في موضوعات PMS والريليهات والانسترومنت والتوربينات والكمشننك والعقود، ابدأ بالأساسيات، اشرح فلسفة التصميم، اربط الشرح بمثال تعليمي وتمرين ومصدر، وميّز المعلومات الناقصة عن المؤكدة.','For PMS, relays, instrumentation, turbines, commissioning and contracts, start with fundamentals, explain design rationale, add a fictional example, exercise and reference, and distinguish uncertainty.');return}
  if(op==='save'||op==='remove'){
   const el=document.querySelector('#ka-note'),note=el.value.trim();
   const next=op==='save'?[...st.memory,note]:st.memory.filter((_,i)=>i!==Number(value));
   if(op==='save'&&(!note||note.length>600||next.length>30||st.memory.includes(note)))return;
   if(!confirm(t('حفظ التغيير في ذاكرة المالك الخاصة؟','Save this change in private owner memory?')))return;
   const result=await editAPI({id:KNOWLEDGE_ID,op:'draft',rev:st.rev,doc:{title:'Owner knowledge',memory:next}});
   if(!valid())return;
   st.rev=result.rev;st.memory=next;el.value='';document.querySelector('#ka-memory').innerHTML=memoryHTML();
   output.textContent=t('تم حفظ الذاكرة الخاصة.','Private memory saved.');return;
  }
  const question=query.value.trim();if(!question)return;
  const found=knowledgeSearch(st.index,question);
  const guidance=knowledgeSearch(st.memory.map((v,i)=>({id:String(i),title:'',text:v})),question,4);
  const evidence=found.map(x=>`<section class="panel stack"><small>${esc(x.section)} · ${esc(x.id)}</small><h3>${esc(x.title)} — ${esc(x.step)}</h3><p style="white-space:pre-line">${esc(x.text.slice(0,1800))}</p><div class="actions">${link(x.route,t('افتح الموضوع','Open topic'),'BookOpen','bare')} ${link('edit-topic/'+x.id,t('عدّل الشرح','Edit explanation'),'','bare')}</div>${(x.sources||[]).map(s=>`<a target="_blank" rel="noopener noreferrer" href="${esc(s.url)}">${esc(s.label)}</a>`).join('')}</section>`).join('');
  const notes=guidance.length?`<section class="panel"><h3>${t('توجيهاتك المعتمدة ذات الصلة','Relevant approved instructions')}</h3>${guidance.map(x=>'<p>'+esc(x.text)+'</p>').join('')}</section>`:'';
  output.innerHTML=notes+(evidence||'<p>'+t('لا يوجد تطابق واضح في المنهج. جرّب اسم التخصص أو المصطلح الإنجليزي.','No clear curriculum match. Try the subject or English technical term.')+'</p>');
  if(op!=='answer'||!found.length)return;
  const engine=document.querySelector('#ka-engine')?.value;
  if(!engine||engine==='local')return;
  if(!confirm(t('إرسال السؤال ومقتطفات المنهج المنشور إلى النموذج المختار؟ لا تُرسل توجيهاتك الخاصة.','Send question and published excerpts to the selected model? Private memory is not sent.')))return;
  const result=await api('editor-agent',{scope:'knowledge',engine,viewer:viewer().uid,lang:langKey(),command:question,evidence:found.slice(0,5).map(x=>({id:x.id,title:x.title,step:x.step,text:x.text.slice(0,1600)}))});
  if(!valid()||query.value.trim()!==question)return;
  output.insertAdjacentHTML('afterbegin',`<section class="panel stack"><h2>${t('إجابة النموذج للمراجعة','Model answer for review')}</h2><p style="white-space:pre-line">${esc(result.answer)}</p><small>${t('هذه إجابة مقترحة؛ لا تُنشر تلقائياً. راجع الأدلة أدناه.','Draft answer only; nothing is published automatically. Review the evidence below.')}</small></section>`);
 }
 return {page,act};
}
