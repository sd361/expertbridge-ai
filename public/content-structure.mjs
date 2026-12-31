// Menu structure is versioned with the existing owner-only site-layout record.
export const mainIds=['construction','commissioning','operation','equipment','management','tools','lessons','practice','field','library'];
const idPattern=/^[a-z0-9-]{2,95}$/;
const collectionPattern=/^collection-[a-f0-9-]{36}$/;
const validId=x=>typeof x==='string'&&idPattern.test(x);
const name=x=>typeof x==='string'?x.trim().slice(0,80):'';
export function structureOf(d={}){
 const seen=new Set();
 const sections=(Array.isArray(d.sections)?d.sections:[]).filter(s=>collectionPattern.test(s?.id)&&name(s.name)&&!seen.has(s.id)&&seen.add(s.id)).slice(0,40).map(s=>({id:s.id,name:name(s.name),ids:[...new Set((Array.isArray(s.ids)?s.ids:[]).filter(validId))].slice(0,250),parent:typeof s.parent==='string'?s.parent:'',hidden:s.hidden===true}));
 const known=new Set([...mainIds,...sections.map(s=>s.id)]),by=new Map(sections.map(s=>[s.id,s]));
 for(const s of sections){
  if(!known.has(s.parent))s.parent='';
  const visited=new Set([s.id]);let p=s.parent;
  while(by.has(p)){if(visited.has(p)){s.parent='';break}visited.add(p);p=by.get(p).parent;}
 }
 const main=[],done=new Set();
 for(const x of [...(Array.isArray(d.main)?d.main:[]),...mainIds.map(id=>({id}))])if(mainIds.includes(x?.id)&&!done.has(x.id)){done.add(x.id);main.push({id:x.id,name:name(x.name),hidden:x.hidden===true});}
 const moves=[],moved=new Set();
 for(const x of (Array.isArray(d.moves)?d.moves:[]))if(validId(x?.id)&&(known.has(x.section)||x.section==='default')&&!moved.has(x.id)&&moves.length<500){moves.push({id:x.id,section:x.section});moved.add(x.id);}
 const orders={};let count=0;
 for(const [key,ids] of Object.entries(d.orders&&typeof d.orders==='object'?d.orders:{}))if(known.has(key)&&Array.isArray(ids)&&count<1200){orders[key]=[...new Set(ids.filter(validId))].slice(0,Math.min(300,1200-count));count+=orders[key].length;}
 return {sections,main,moves,orders};
}
export function menuItems(d,t){
 const labels={construction:t('الإنشاء','Construction'),commissioning:t('التشغيل التجريبي','Commissioning'),operation:t('التشغيل','Operation'),equipment:t('فحص المعدات','Equipment'),management:t('الإدارة والعقود','Management & contracts'),tools:t('أدوات المشاريع','Project tools'),lessons:t('الدروس','Lessons'),practice:t('التدريب','Practice'),field:t('الميدان والتقارير','Fieldwise & reports'),library:t('المكتبة','Library')};
 return [...d.main.map(m=>({...m,name:m.name||labels[m.id],parent:'',builtin:true})),...d.sections.map(s=>({...s,builtin:false}))];
}
export function nativeSection(m){return m.group==='engineering'?(m.edited?.base||m.id).split('-')[0]:m.group;}
export function effectiveSection(m,d){
 const move=d.moves.find(x=>x.id===m.id);
 const requested=move?move.section:m.edited?.placement;
 return requested&&requested!=='default'&&[...mainIds,...d.sections.map(x=>x.id)].includes(requested)?requested:nativeSection(m);
}
export function topicsInSection(id,topics,d){
 const c=d.sections.find(x=>x.id===id);
 const assigned=topics.filter(m=>effectiveSection(m,d)===id);
 // Collections created with the older assistant were copies, not exclusive moves.
 const legacy=c?c.ids.map(k=>topics.find(m=>m.id===k)).filter(m=>m&&!d.moves.some(x=>x.id===m.id)&&!m.edited?.placement):[];
 const rows=[...new Map([...legacy,...assigned].map(m=>[m.id,m])).values()];
 const order=new Map((d.orders[id]||[]).map((k,i)=>[k,i]));
 return rows.sort((a,b)=>(order.get(a.id)??Infinity)-(order.get(b.id)??Infinity));
}
// Group PMS in the learner interface only. Keep all original owner placements,
// source links and stable progress keys available to the content editor.
export function isPmsTopic(m){
 const key=m?.custom?m.edited?.base:m?.id;
 return key==='note-charts'||/^(construction|commissioning|operation)-electrical-pms(?:-|$)/.test(key);
}
export function learningSection(id,topics,d){
 const rows=topicsInSection(id,topics,d);
 return ['construction','commissioning','operation','practice','library'].includes(id)
  ?rows.filter(m=>!isPmsTopic(m)||d.moves.some(x=>x.id===m.id&&x.section===id)||m.edited?.placement===id)
  :rows;
}
export function isVisible(id,d){
 const items=new Map([...d.main,...d.sections].map(x=>[x.id,x]));let p=id,visited=new Set();
 while(p){const m=items.get(p);if(!m||visited.has(p)||m.hidden)return false;visited.add(p);p=m.parent||'';}
 return true;
}
export function setTopicPlacement(d,id,section){
 if(!validId(id)||![...mainIds,...d.sections.map(s=>s.id),'default'].includes(section))return false;
 if(!d.moves.some(x=>x.id===id)&&d.moves.length>=500)return false;
 d.moves=d.moves.filter(x=>x.id!==id);d.moves.push({id,section});
 // Explicit relocation supersedes old copies.
 for(const s of d.sections)s.ids=s.ids.filter(k=>k!==id);
 return true;
}
export function removeCollection(d,id){
 const s=d.sections.find(x=>x.id===id);if(!s)return false;
 d.sections=d.sections.filter(x=>x.id!==id);for(const c of d.sections)if(c.parent===id)c.parent=s.parent;
 d.moves=d.moves.map(x=>x.section===id?{id:x.id,section:'default'}:x);
 delete d.orders[id];return true;
}
export function validParent(d,id,parent){
 if(!parent)return true;
 if(![...mainIds,...d.sections.map(s=>s.id)].includes(parent))return false;
 let p=parent;const seen=new Set([id]);
 while(p){if(seen.has(p))return false;seen.add(p);p=d.sections.find(s=>s.id===p)?.parent||'';}
 return true;
}
