const uuid=/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
export function expertMapAllowed(user){return !!user&&!user.trial&&(user.approved===true||user.application==='approved'||user.staff==='owner');}
const text=(v,n,required=false)=>typeof v==='string'&&v.length<=n&&(!required||v.trim())?v.trim():null;
export function expertMapUrl(v){
 if(v==='')return '';
 if(typeof v!=='string'||v.length>500||/\s|[\\\x00-\x1f]/.test(v)||!v.startsWith('https://'))return null;
 try{const u=new URL(v);return u.protocol==='https:'&&u.hostname&&!u.username&&!u.password?v:null}catch{return null}
}
export function expertMapBody(body){
 if(!body||typeof body!=='object'||Array.isArray(body)||!Array.isArray(body.nodes)||body.nodes.length<1||body.nodes.length>18)return null;
 const title=text(body.title,100,true),description=text(body.description,1000);
 if(title===null||description===null)return null;
 const nodes=[];
 for(const [i,n] of body.nodes.entries()){
  if(!n||typeof n!=='object'||!Number.isInteger(n.parent)||n.parent < -1||n.parent>=i)return null;
  const title=text(n.title,100,true),summary=text(n.summary,1000,true),url=expertMapUrl(n.url);
  if(title===null||summary===null||url===null)return null;
  nodes.push({parent:n.parent,title,summary,url});
 }
 return {title,description,nodes};
}
export function expertMapRequest(a){
 if(!a||!['list','get','save','delete'].includes(a.op))return null;
 if(a.op==='list')return {};
 if(!uuid.test(a.id||''))return null;
 const out={id:a.id};if(a.op==='get')return out;
 if(!Number.isInteger(a.revision)||a.revision<0||a.revision>999999999)return null;
 out.revision=a.revision;
 if(a.op==='save'){const b=expertMapBody(a.body);if(!b)return null;out.body=b;}
 return out;
}
export function expertMapUI({t,esc,api,viewer,btn,link,go,render,toast}){
 let draft=null,owner='',busy=false,selected=0;
 const identity=()=>{const id=viewer()?.uid||'';if(owner!==id){owner=id;draft=null;selected=0;busy=false;}};
 const can=()=>expertMapAllowed(viewer());
 const empty=()=>({title:'',description:'',nodes:[{parent:-1,title:'',summary:'',url:''}]});
 const request=(op,rest={})=>api('expert-maps',{op,viewer:owner,...rest});
 const guard=id=>{if(viewer()?.uid!==id||!can())throw Error('sign_in')};
 function preview(b){
  const nodes=b.nodes;const branch=p=>`<ul class="em-tree">${nodes.map((n,i)=>n.parent===p?`<li><button type="button" data-act="em-select" data-id="${i}" aria-pressed="${i===selected}" class="em-node">${esc(n.title||t('عقدة جديدة','New node'))}</button>${branch(i)}</li>`:'').join('')}</ul>`;
  const n=nodes[selected]||nodes[0],url=expertMapUrl(n?.url||'');
  return `<section class="panel em-preview" id="em-preview"><h2>${t('معاينة الخريطة','Map preview')}</h2><div class="em-root">${esc(b.title||t('خريطة جديدة','New map'))}</div>${branch(-1)}<div class="em-reading"><h3>${esc(n?.title||t('اختر عقدة','Choose a node'))}</h3><p>${esc(n?.summary||'')}</p>${url?`<a class="btn soft" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${t('المصدر التفصيلي','Detailed resource')}</a>`:''}</div></section>`;
 }
 function editor(){
  const b=draft.body;
  return `<section id="em-editor" class="em-grid"><form class="panel stack" id="em-form" data-form="em-save"><h2>${t('تحرير الخريطة الخاصة','Edit private roadmap')}</h2><label>${t('العنوان','Title')}<input name="title" maxlength="100" required value="${esc(b.title)}"></label><label>${t('الوصف','Description')}<textarea name="description" maxlength="1000" rows="3">${esc(b.description)}</textarea></label>
  <p>${t('اربط العقدة بالجذر أو بإحدى العقد السابقة. لا تضع بيانات أو ملفات سرية.','Attach a node to the root or to an earlier node. Do not enter confidential information or files.')}</p>
  ${b.nodes.map((n,i)=>`<fieldset class="em-field"><legend>${t('العقدة','Node')} ${i+1}</legend><label>${t('العقدة الأم','Parent')}<select name="parent-${i}"><option value="-1"${n.parent===-1?' selected':''}>${t('جذر الخريطة','Map root')}</option>${b.nodes.slice(0,i).map((p,j)=>`<option value="${j}"${n.parent===j?' selected':''}>${j+1} · ${esc(p.title||t('عقدة','Node'))}</option>`).join('')}</select></label><label>${t('العنوان','Title')}<input name="title-${i}" maxlength="100" required value="${esc(n.title)}"></label><label>${t('الشرح المختصر','Brief explanation')}<textarea name="summary-${i}" maxlength="1000" required rows="3">${esc(n.summary)}</textarea></label><label>${t('رابط مقال أو فيديو HTTPS (اختياري)','Article or video HTTPS link (optional)')}<input name="url-${i}" maxlength="500" type="url" dir="ltr" placeholder="https://" value="${esc(n.url)}"></label>${b.nodes.length>1?btn('em-remove',t('إزالة العقدة','Remove node'),'','btn soft',i):''}</fieldset>`).join('')}
  <div class="actions">${b.nodes.length<18?btn('em-add',t('أضف عقدة','Add node'),'','btn soft'):''}<button type="submit" class="btn">${t('حفظ خاص','Save privately')}</button></div><p class="em-error" role="status"></p></form>${preview(b)}</section>`;
 }
 function collect(){
  const form=document.querySelector('#em-form');if(!form||!draft)return false;
  const a=new FormData(form);draft.body={title:String(a.get('title')||''),description:String(a.get('description')||''),nodes:draft.body.nodes.map((n,i)=>({parent:Number(a.get('parent-'+i)),title:String(a.get('title-'+i)||''),summary:String(a.get('summary-'+i)||''),url:String(a.get('url-'+i)||'')}))};return true;
 }
 function rerender(){const el=document.querySelector('#em-editor');if(el)el.outerHTML=editor()}
 async function page(id){
  identity();if(!can())return `<section class="panel"><h1>${t('خرائط الخبراء','Expert roadmaps')}</h1><p>${t('هذه المساحة للخبير المعتمد أو مالك المنصة.','This workspace is for approved experts or the platform owner.')}</p>${link('experts',t('الخبراء','Experts'))}</section>`;
  const account=owner,heading=`<div class="row section"><div><h1>${t('خرائطي الخاصة','My private roadmaps')}</h1><p>${t('لا تظهر هذه الخرائط في الخرائط العامة أو لحساب آخر.','These maps do not appear in public roadmaps or other accounts.')}</p></div>${link('expert-maps',t('خرائطي','My maps'),'BookOpen','btn soft')}</div>`;
  if(id==='new'||uuid.test(id||'')){
   if(!draft||draft.key!==id){
    if(id==='new')draft={key:id,id:crypto.randomUUID(),revision:0,body:empty()};
    else{const r=await request('get',{id});guard(account);const body=expertMapBody(r.body);if(!body)throw Error('invalid');draft={key:id,id,revision:r.revision,body};}
    selected=0;
   }
   return heading+editor();
  }
  if(id)return heading;
  draft=null;const rows=await request('list');guard(account);
  return heading+link('expert-maps/new',t('إنشاء خريطة','Create roadmap'),'','btn')+`<div class="rm-grid" style="margin-top:16px">${rows.map(r=>`<article class="panel stack"><h3>${esc(r.title)}</h3><p><bdi>${r.count}</bdi> ${t('عقدة','nodes')}</p><div class="actions">${link('expert-maps/'+r.id,t('فتح وتعديل','Open and edit'),'BookOpen','btn soft')}${btn('em-delete',t('حذف','Delete'),'','bare',r.id+'|'+r.revision)}</div></article>`).join('')||`<p>${t('لا توجد خرائط خاصة بعد.','No private maps yet.')}</p>`}</div>`;
 }
 async function act(action,id){
  identity();if(!can()||busy)return;
  if(action==='em-delete'){
   const [map,rev]=String(id).split('|');if(!uuid.test(map)||!confirm(t('حذف هذه الخريطة الخاصة؟','Delete this private roadmap?')))return;
   busy=true;const account=owner;try{await request('delete',{id:map,revision:Number(rev)});guard(account);await render()}finally{if(owner===account)busy=false}return;
  }
  if(!draft||!collect())return;
  if(action==='em-select'){selected=Math.max(0,Math.min(Number(id)||0,draft.body.nodes.length-1));document.querySelector('#em-preview').outerHTML=preview(draft.body);return;}
  if(action==='em-add'&&draft.body.nodes.length<18){draft.body.nodes.push({parent:draft.body.nodes.length-1,title:'',summary:'',url:''});selected=draft.body.nodes.length-1;}
  else if(action==='em-remove'&&draft.body.nodes.length>1){
   const i=Number(id),nodes=draft.body.nodes;if(!Number.isInteger(i)||i<0||i>=nodes.length)return;
   const p=nodes[i].parent;nodes.splice(i,1);for(const n of nodes){if(n.parent===i)n.parent=p;else if(n.parent>i)n.parent--;}selected=0;
  }else return;
  rerender();
 }
 async function submit(){
  identity();if(!can()||busy||!draft||!collect())return;
  const body=expertMapBody(draft.body),error=document.querySelector('.em-error');
  if(!body){if(error)error.textContent=t('راجع العناوين والشروحات والروابط HTTPS.','Check the titles, summaries and HTTPS links.');return;}
  const account=owner,current=draft;busy=true;
  try{const result=await request('save',{id:current.id,revision:current.revision,body});guard(account);if(draft!==current)return;current.revision=result.revision;current.body=body;current.key=current.id;toast(t('تم الحفظ الخاص','Saved privately'));go('expert-maps/'+current.id);}
  catch(e){if(owner===account&&draft===current&&error)error.textContent=t('تعذّر الحفظ. تحقق من الاتصال أو أعد فتح الخريطة إذا تغيّرت النسخة.','Save failed. Check connection or reopen the map if the revision changed.');}
  finally{if(owner===account)busy=false;}
 }
 function input(){if(!can()||!collect())return;const e=document.querySelector('#em-preview');if(e)e.outerHTML=preview(draft.body)}
 return {page,act,submit,identity,can,input};
}
