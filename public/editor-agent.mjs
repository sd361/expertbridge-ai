// Proposals are data only. This module has no save, publish, storage or admin API.
const fields=/^(title|goal|ask|why|choice[12]|caption|notes|body|record|hint)$/;
const limits={title:350,choice1:350,choice2:350,caption:180};
export function reviewPatch(input,before){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('invalid');
 const out={};
 for(const [k,v] of Object.entries(input)){
  if(!fields.test(k)||!Object.hasOwn(before,k)||typeof v!=='string'||!v.trim()||v.length>(limits[k]||6000)||/https?:\/\/|<[^>]+>/i.test(v))throw Error('invalid');
  if(v.trim()!==before[k])out[k]=v.trim();
 }
 if(!Object.keys(out).length)throw Error('unchanged');
 return out;
}
export function directEdit(command,values){
 const s=command.trim().replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
 const price=s.match(/^(?:حدد|غيّر|غير|اجعل|خلي)?\s*(?:السعر|سعر الاستشارة|price)\s*(?:إلى|الى|:|=)?\s*([0-9]{1,9})\s*(?:دينار|IQD)?$/i);
 if(price&&Number(price[1])<=100000000)return {changes:{price:price[1]}};
 const source=s.match(/^(?:أضف|اضف|ضيف|add)\s+(?:رابط|مصدر|فيديو|link)\s*[:：]?\s*(https:\/\/\S+)(?:\s+(.+))?$/i);
 if(source){const u=new URL(source[1]);if(u.username||u.password||u.protocol!=='https:')throw Error('invalid');const v=[values.sources,[u.href,source[2]].filter(Boolean).join(' ')].filter(Boolean).join('\n');if(v.length>6000)throw Error('invalid');return {changes:{sources:v}}}
 const match=s.match(/^(?:(?:غيّر|غير|عدّل|عدل|اجعل|خلي|اكتب|set|change)\s+)?(العنوان|عنوان الموضوع|الهدف|السؤال|الاختبار|التفسير|عنوان الخطوة|الشرح|التمرين|المثال|التلميح|title|goal|ask|why|caption|notes|body|record|hint)\s*(?:إلى |الى |إلي |to |[:=：]\s*)([\s\S]+)$/i);
 if(match){
  const key=({'العنوان':'title','عنوان الموضوع':'title','الهدف':'goal','السؤال':'ask','الاختبار':'ask','التفسير':'why','عنوان الخطوة':'caption','الشرح':'notes','التمرين':'body','المثال':'record','التلميح':'hint'})[match[1]]||match[1].toLowerCase();
  return {changes:reviewPatch({[key]:match[2]},values)};
 }
 const add=s.match(/^(?:أضف|اضف|ضيف|add)\s+(?:خطوة|خطوه|step)\s*[:：]?\s*(.+)$/i);
 if(add){const [caption,notes='',body='']=add[1].split('|').map(v=>v.trim());if(!caption||caption.length>180||notes.length>6000||body.length>6000)throw Error('invalid');return {add:{caption,notes,body}}}
 const append=s.match(/^(?:أضف|اضف|ضيف)\s+(?:للشرح|إلى الشرح|الى الشرح)\s*[:：]?\s*([\s\S]+)$/);
 if(append)return {changes:reviewPatch({notes:[values.notes,append[1]].filter(Boolean).join('\n')},values)};
 const replace=s.match(/^(?:استبدل|بدل)\s+(.+?)\s+(?:بـ|ب|بكلمة)\s+(.+)$/);
 if(replace)return {changes:reviewPatch(Object.fromEntries(Object.entries(values).filter(([k])=>fields.test(k)).map(([k,v])=>[k,v.replaceAll(replace[1],()=>replace[2])]).filter(([k,v])=>v!==values[k])),values)};
 throw Error('unsupported');
}
export function editorAgent({t,btn,esc,link,api,owner,viewer,config,nodeFields}){
 const pending=new WeakMap();
 const names={price:'السعر الاسترشادي',sources:'مصادر الموضوع',title:'عنوان الموضوع',goal:'الهدف',ask:'السؤال',why:'تفسير الإجابة',choice1:'الخيار الأول',choice2:'الخيار الثاني',caption:'عنوان الخطوة',notes:'الشرح',body:'التمرين',record:'المثال',hint:'التلميح'};
 function panel(){
  const cfg=config();
  return `<section class="te-agent stack"><h2>${t('مساعد المدير','Owner assistant')}</h2>
   <label>${t('الخطوة المطلوبة','Target step')}<select data-target></select></label>
   <label>${t('اكتب أمرك','Instruction')}<textarea data-command maxlength="900" rows="3" placeholder="${t('غيّر العنوان إلى أساسيات الحماية','Change title to Protection fundamentals')}"></textarea></label>
   <select data-engine aria-label="${t('طريقة التنفيذ','Engine')}"><option value="local">${t('أوامر مباشرة على جهازك','Local commands')}</option>${cfg.tutorLinked?'<option value="router">OpenRouter</option>':''}${cfg.ai?'<option value="openai">OpenAI</option>':''}</select>
   <small>${t('محلياً جرّب «الشرح: نص جديد» أو «أضف خطوة: العنوان | الشرح | التمرين» أو «حدد السعر 25000» أو «أضف رابط https://example.org». للصياغة الحرة اختر نموذجاً. يرسل النموذج الأمر ونصوص الخطوة والموضوع وسؤال الاختبار فقط. احذف أي بيانات خاصة.','Locally try “title: New title” or “add step: Title | Explanation | Exercise”. A selected AI provider receives your instruction, topic, step and quiz text. Omit private data.')}</small>
   ${!cfg.tutorLinked?link('tutor',t('ربط نموذج من المساعد الذكي · احفظ مسودتك أولاً','Link a model via Tutor · save drafts first'),'','bare'):''}
   ${btn('te-propose',t('جهّز التعديل','Prepare edit'),'Sparkles')}
   <div data-proposal role="status"></div></section>`;
 }
 function targets(f){
  const sel=f?.querySelector('[data-target]');if(!sel)return;
  const prev=sel.value;
  sel.innerHTML=[...f.querySelectorAll('.te-node')].map((row,i)=>`<option value="${i}">${i+1} · ${esc(row.querySelector('[name=caption]')?.value||t('الشرح','Explanation'))}</option>`).join('');
  if(prev&&Number(prev)<sel.options.length)sel.value=prev;
 }
 async function run(op,f){
  if(!owner())return;
  const box=f.querySelector('#te-nodes'),i=Number(f.querySelector('[data-target]').value),row=box.children[i],out=f.querySelector('[data-proposal]');
  const command=f.querySelector('[data-command]').value.trim(),engine=f.querySelector('[data-engine]').value;
  const els={};
  for(const k of Object.keys(names)){
   if(engine!=='local'&&['price','sources'].includes(k))continue;
   const el=k.startsWith('choice')?f.querySelectorAll('[name=choice]')[Number(k.at(-1))-1]:(['caption','notes','body','record','hint'].includes(k)?row:f)?.querySelector('[name="'+k+'"]');
   if(el)els[k]=el;
  }
  const read=()=>Object.fromEntries(Object.entries(els).map(([k,el])=>[k,el.value]));
  const snapshot=()=>JSON.stringify([read(),box.children.length,i,command,engine]);
  const key=snapshot();
  if(op==='discard'){out.textContent='';pending.delete(f);return}
  if(op==='accept'){
   const p=pending.get(f);pending.delete(f);
   if(!p||p.key!==key||row!==p.row){out.textContent=t('تغيرت البيانات. أعد تجهيز التعديل.','Fields changed. Prepare again.');return}
   if(p.add){box.insertAdjacentHTML('beforeend',nodeFields({...p.add,title:p.add.caption}));targets(f);f.querySelector('[data-target]').value=String(box.children.length-1)}
   else for(const [k,v] of Object.entries(p.changes))els[k].value=v;
   targets(f);out.textContent=t('طُبّق في المحرّر فقط. راجع الحقول ثم احفظ مسودة أو انشر.','Applied to editor only. Review, then save or publish.');return
  }
  pending.delete(f);out.textContent=t('جارٍ إعداد المقترح…','Preparing…');
  try{
   if(!command)throw Error('unsupported');
   const before=read();
   const p=engine==='local'?directEdit(command,before):{changes:reviewPatch((await api('editor-agent',{engine,viewer:viewer().uid,command,fields:before,lang:t('ar','en')})).changes,before)};
   if(!owner()||!f.isConnected||key!==snapshot()||command!==f.querySelector('[data-command]').value.trim()||Number(f.querySelector('[data-target]').value)!==i)throw Error('changed');
   if(p.add&&(!els.caption||box.children.length>=24))throw Error('invalid');
   pending.set(f,{...p,key,row});
   out.innerHTML='<h3>'+t('راجع المقترح','Review changes')+'</h3>'+Object.entries(p.add||p.changes).map(([k,v])=>`<strong>${esc(t(names[k],k))}</strong>${p.add?'':`<del>${esc(before[k])}</del>`}<ins>${esc(v)}</ins>`).join('')+btn('te-accept',t('طبّق في المحرّر','Apply to editor'),'Check')+btn('te-discard',t('تجاهل','Discard'),'','bare');
  }catch(e){out.textContent=e.message==='unsupported'?t('استخدم صيغة الأوامر المعروضة أو اختر نموذجاً للطلبات الحرة.','Use a listed command or select AI.') : e.message==='unchanged'?t('لا يوجد تغيير.','No changes.'):t('لم يتم التعديل. تحقق من النص والنموذج والاتصال وحاول من جديد.','No changes applied. Check the input and provider, then retry.')}
 }
 return {panel,targets,run};
}
