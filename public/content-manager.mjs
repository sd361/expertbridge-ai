import {layoutOf} from './site-agent.mjs';
import {menuItems,topicsInSection,effectiveSection,validParent,removeCollection,setTopicPlacement,structureOf} from './content-structure.mjs';

export function contentManager({t,esc,btn,link,owner,viewer,langKey,editAPI,api,install,topics,layout,missing}){
 let state=null;
 const identity=()=>viewer()?.uid+'-'+langKey(),key='site-layout-v1';
 const action=(op,label,value='',css='btn soft')=>btn('cm-'+op,label,'',css,value);
 const get=id=>document.getElementById(id);
 const guard=st=>state===st&&owner()&&st.who===identity();
 const menus=()=>menuItems(state.draft,t);
 const selected=()=>menus().find(x=>x.id===state.selected);
 const bySection=id=>topicsInSection(id,topics(),state.draft);
 const opt=(id,label,value)=>`<option value="${esc(id)}" ${id===value?'selected':''}>${esc(label)}</option>`;
 const message=(s)=>{const out=get('cm-status');if(out)out.textContent=s;};
 function sectionOptions(current='',exclude='',root=true){
  return (root?opt('',t('قسم رئيسي','Top level'),current):'')+menus().filter(x=>x.id!==exclude&&(!exclude||validParent(state.draft,exclude,x.id))).map(x=>opt(x.id,x.name,current)).join('');
 }
 async function page(){
  if(!owner())return missing();
  const who=identity(),[r,feed]=await Promise.all([editAPI({id:key,op:'read'}),api('topic-feed')]);
  if(!owner()||who!==identity())return missing();
  if(Array.isArray(feed))install(feed);
  const history=Array.isArray(r.history)?r.history:[],live=layout(),draft=history[0]?.state==='draft'?layoutOf(r.doc):structuredClone(live);
  state={who,rev:history[0]?.rev||0,history,live,draft,selected:'construction',busy:false,query:''};
  return `<article class="rm cm stack">${link('admin/content',t('لوحة الإدارة','Admin console'),'','bare')}<header class="cm-head"><div><h1>${t('إدارة الأقسام والمواضيع','Manage sections & topics')}</h1><p>${t('عدّل هيكل المنهج وأسماء الأقسام ومواقع المواضيع من هنا. لا يحتاج نشر الكود.','Edit the curriculum structure, section names and topic placement without a code deployment.')}</p></div><div class="actions">${link('edit-topic',t('كل المواضيع والمسودات','All topics & drafts'),'BookOpen','btn soft')}${link('edit-topic/new',t('موضوع جديد','New topic'),'Plus','btn')}</div></header><div id="cm-status" class="cm-status" role="status">${history[0]?.state==='draft'?t('تم تحميل آخر مسودة محفوظة.','Loaded the last saved draft.'):t('التغييرات محلية حتى تحفظ مسودة أو تنشر. احفظها قبل مغادرة الصفحة.','Changes are local until saved as a draft or published. Save before leaving the page.')}</div><div class="cm-grid"><aside class="panel stack"><h2>${t('الأقسام','Sections')}</h2><div id="cm-tree">${tree()}</div><label>${t('اسم القسم الجديد','New section name')}<input id="cm-name" maxlength="80" placeholder="${t('مثال: فحوصات المحولات','E.g. Transformer tests')}"></label><label>${t('يتبع القسم','Parent section')}<select id="cm-parent">${sectionOptions(state.selected)}</select></label>${action('create',t('إضافة قسم','Add section'),'','btn')}</aside><section id="cm-detail" class="panel stack">${detail()}</section></div><section class="cm-publish panel stack"><h2>${t('المعاينة والنشر','Preview & publish')}</h2><p>${t('التغييرات تخص لغة الواجهة الحالية. إخفاء قسم يخفيه من قائمة الدراسة فقط. أرشفة الموضوع تتم من محرر الموضوع.','Changes apply to the current interface language. Hiding a section removes it from study navigation only; archive individual topics in the topic editor.')}</p><div class="actions">${action('preview',t('معاينة','Preview'))}${action('draft',t('حفظ مسودة','Save draft'))}${action('publish',t('نشر التعديلات','Publish changes'),'','btn')}${action('discard',t('تجاهل التعديلات','Discard changes'))}</div><div id="cm-preview"></div><details><summary>${t('استعادة إصدار سابق','Restore earlier revision')}</summary>${state.history.map(x=>action('restore','#'+x.rev+' · '+esc(x.state),x.rev)).join('')}</details></section></article>`;
 }
 function tree(){
  const items=menus();
  const branch=(parent='',depth=0)=>items.filter(x=>x.parent===parent).map(x=>`<div class="cm-branch"><button type="button" class="cm-section ${state.selected===x.id?'cm-active':''}" data-act="cm-select" data-id="${esc(x.id)}" aria-current="${state.selected===x.id?'true':'false'}"><span>${esc(x.name)}${x.hidden?' · '+t('مخفي','Hidden'):''}</span><small>${bySection(x.id).length}</small></button>${depth<40?branch(x.id,depth+1):''}</div>`).join('');
  return branch();
 }
 function detail(){
  const s=selected();if(!s)return '';
  const rows=bySection(s.id),all=topics(),q=state.query.trim().toLowerCase(),matches=all.filter(m=>!rows.some(x=>x.id===m.id)&&(m.title+' '+m.series+' '+m.id).toLowerCase().includes(q));
  return `<div class="cm-detail-head"><h2>${esc(s.name)}</h2>${link('roadmaps/path-'+s.id,t('فتح القسم المنشور','Open published section'),'BookOpen','bare')}</div><label>${t('اسم القسم','Section name')}<input id="cm-rename" maxlength="80" value="${esc(s.name)}"></label>${!s.builtin?`<label>${t('القسم الأب','Parent section')}<select id="cm-reparent">${sectionOptions(s.parent,s.id)}</select></label>`:''}<div class="actions">${action('rename',t('اعتماد الاسم والموقع','Apply name & parent'))}${action('hide',s.hidden?t('إظهار القسم','Show section'):t('إخفاء من القائمة','Hide from menu'))}${action('up',t('تقديم القسم','Move section up'))}${action('down',t('تأخير القسم','Move section down'))}${!s.builtin?action('remove',t('إزالة القسم فقط','Remove section only')):''}</div><hr><div class="cm-detail-head"><h3>${t('المواضيع داخل القسم','Topics in section')} (${rows.length})</h3>${menuItems(state.live,t).some(x=>x.id===s.id)?link('edit-topic/new/'+s.id,t('إنشاء موضوع هنا','Create topic here'),'Plus','btn'):`<small>${t('انشر القسم أولاً لإنشاء موضوع بداخله.','Publish the section before creating a topic inside it.')}</small>`}</div><label>${t('ابحث عن موضوع موجود لنقله','Search for an existing topic to move')}<input id="cm-search" value="${esc(state.query)}" placeholder="${t('اسم الموضوع أو التخصص','Topic or department')}"></label><div class="cm-move"><select id="cm-topic" aria-label="${t('اختر الموضوع','Choose topic')}">${topicOptions(matches)}</select>${action('move',t('نقل إلى هذا القسم','Move into this section'))}</div><div class="cm-topic-list">${rows.map((m,i)=>`<div class="cm-topic"><div><b>${esc(m.title)}</b><small>${esc(m.series)}</small></div><div class="actions">${link('edit-topic/'+m.id,t('تعديل','Edit'),'','btn soft')}${action('topic-up',t('تقديم','Up'),m.id)}${action('topic-down',t('تأخير','Down'),m.id)}${effectiveSection(m,state.draft)!==s.id||m.edited?.placement||state.draft.moves.some(x=>x.id===m.id)?action('topic-reset',t('إرجاع لموقعه الأصلي','Return to original'),m.id):''}</div></div>`).join('')||`<p>${t('القسم فارغ. أنشئ موضوعاً أو انقل موضوعاً موجوداً.','Empty section. Create or move a topic.')}</p>`}</div>`;
 }
 const topicOptions=matches=>matches.map(m=>opt(m.id,m.title+' · '+m.series,'')).join('')||opt('',t('لا توجد نتائج','No matches'),'');
 function search(value){
  if(!state||!owner()||state.who!==identity())return;
  state.query=value;const same=new Set(bySection(state.selected).map(m=>m.id)),q=value.trim().toLowerCase(),el=get('cm-topic');
  if(el)el.innerHTML=topicOptions(topics().filter(m=>!same.has(m.id)&&(m.title+' '+m.series+' '+m.id).toLowerCase().includes(q)));
 }
 function refresh(msg=''){
  get('cm-tree').innerHTML=tree();get('cm-detail').innerHTML=detail();
  get('cm-parent').innerHTML=sectionOptions(state.selected);
  get('cm-preview').innerHTML='';if(msg)message(msg);
 }
 function siblingMove(arr,id,dir,parent){
  const i=arr.findIndex(x=>x.id===id);if(i<0)return;
  const sib=arr.map((x,j)=>({x,j})).filter(({x})=>(x.parent||'')===parent);
  const n=sib.findIndex(z=>z.j===i),j=sib[n+dir]?.j;if(j!==undefined)[arr[i],arr[j]]=[arr[j],arr[i]];
 }
 async function act(op,value){
  const st=state;if(!st||!guard(st)||st.busy)return;
  const d=st.draft,s=selected(),sRaw=(s?.builtin?d.main:d.sections).find(x=>x.id===st.selected);
  try{
   if(op==='select'){if(menus().some(x=>x.id===value)){st.selected=value;st.query='';refresh()}return}
   if(op==='create'){
    const title=get('cm-name').value.trim(),parent=get('cm-parent').value;
    if(!title||title.length>80||d.sections.length>=40){message(t('أدخل اسماً صالحاً (حد 40 قسماً مخصصاً).','Enter a valid name (limit 40 custom sections).'));return}
    const id='collection-'+crypto.randomUUID();if(!validParent(d,id,parent))return;
    d.sections.push({id,name:title,parent,hidden:false,ids:[]});st.selected=id;get('cm-name').value='';refresh(t('تمت إضافة القسم للمسودة.','Added section to draft.'));return;
   }
   if(op==='rename'){
    const title=get('cm-rename').value.trim(),parent=s.builtin?'':get('cm-reparent').value;
    if(!title||title.length>80||!validParent(d,s.id,parent)){message(t('اسم أو قسم أب غير صالح.','Invalid name or parent.'));return}
    sRaw.name=title;if(!s.builtin)sRaw.parent=parent;refresh(t('تم تعديل المسودة.','Draft updated.'));return;
   }
   if(op==='hide'){sRaw.hidden=!sRaw.hidden;refresh();return}
   if(op==='up'||op==='down'){siblingMove(s.builtin?d.main:d.sections,s.id,op==='up'?-1:1,s.parent||'');refresh();return}
   if(op==='remove'){
    if(!s.builtin&&confirm(t('إزالة القسم فقط؟ لن تحذف المواضيع؛ تعاد لمواقعها الأصلية وتنتقل الأقسام الفرعية إلى الأب.','Remove just this section? Topics are retained and return to original placement; children move to the parent.'))){removeCollection(d,s.id);st.selected=s.parent||'construction';refresh()}return;
   }
   if(op==='move'){
    const topic=get('cm-topic').value;if(!topics().some(m=>m.id===topic)||!setTopicPlacement(d,topic,s.id)){message(t('اختر موضوعاً صالحاً أو راجع حد النقل.','Select a valid topic or check the move limit.'));return}refresh(t('تم نقل الموضوع في المسودة.','Topic moved in draft.'));return;
   }
   if(op==='topic-reset'){if(!setTopicPlacement(d,value,'default'))return;refresh();return}
   if(op==='topic-up'||op==='topic-down'){
    const ids=bySection(s.id).map(m=>m.id),i=ids.indexOf(value),j=i+(op==='topic-up'?-1:1);if(i>=0&&j>=0&&j<ids.length){[ids[i],ids[j]]=[ids[j],ids[i]];d.orders[s.id]=ids;refresh()}return;
   }
   if(op==='preview'){
    const items=menus();const branch=(parent='',depth=0)=>items.filter(x=>x.parent===parent&&!x.hidden).map(x=>`<li><b>${esc(x.name)}</b> · ${bySection(x.id).length} ${t('موضوع','topics')}${depth<40?`<ul>${branch(x.id,depth+1)}</ul>`:''}</li>`).join('');
    get('cm-preview').innerHTML=`<h3>${t('هيكل القائمة بعد النشر','Menu after publishing')}</h3><ul>${branch()}</ul>`;return
   }
   if(op==='discard'){if(confirm(t('تجاهل تعديلات الهيكل؟','Discard structure edits?'))){st.draft=structuredClone(st.live);st.selected='construction';refresh(t('استعيدت النسخة المنشورة.','Restored published structure.'))}return}
   if(op==='restore'){
    st.busy=true;const r=await editAPI({op:'read',id:key,version:Number(value)});if(!guard(st))return;st.draft=layoutOf(r.doc);st.selected='construction';refresh(t('تم تحميل النسخة القديمة كمسودة. انشر لاستعادتها.','Older revision loaded as a draft; publish to restore.'));return
   }
   if(op==='draft'||op==='publish'){
    const clean={...d,...structureOf(d)};
    const doc={title:'Site layout',nodes:[{type:'layout'}],layout:clean};
    if(new TextEncoder().encode(JSON.stringify(doc)).length>56000){message(t('الهيكل كبير جداً؛ قلل قوائم الترتيب.','Structure too large; reduce ordering lists.'));return}
    if(op==='publish'&&!confirm(t('نشر هذا الهيكل للطلاب؟','Publish this structure to learners?')))return;
    st.busy=true;const r=await editAPI({op:op==='draft'?'draft':'published',id:key,rev:st.rev,doc});
    if(!guard(st))return;st.rev=r.rev;
    if(op==='publish'){st.live=structuredClone(clean);st.draft=structuredClone(clean);const feed=await api('topic-feed');if(!guard(st))return;install(feed);refresh(t('تم النشر وحفظ النسخة ','Published revision ')+r.rev)}else message(t('تم حفظ المسودة ','Draft saved ')+r.rev);
   }
  }catch(e){if(guard(st))message(e.message==='stale_report'?t('توجد نسخة أحدث؛ افتح الإدارة من جديد قبل الحفظ.','A newer revision exists; reopen management before saving.'):t('تعذر تأكيد العملية. أعد فتح الإدارة للتحقق من النسخة.','Could not confirm operation. Reopen management to check revision.'))}finally{if(guard(st))st.busy=false}
 }
 return {page,act,search};
}
