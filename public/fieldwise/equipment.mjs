import {fromPath,stageMode} from '../phases.mjs';
const insulation=['مقاومة العزل','Insulation resistance','MΩ'];
const windings=['مقاومة الملفات','Winding resistance','Ω'];
const asset=(id,ar,en,tests)=>({id,name:[ar,en],tests});
export const equipment=[
 asset('breaker','قاطع كهربائي','Circuit breaker',[
  ['مقاومة العزل','Insulation resistance','GΩ'],['مقاومة التلامس','Contact resistance','µΩ'],
  ['حركة الفتح والغلق','Open / close operation',''],['دائرة الفصل','Trip circuit','']
 ]),
 asset('transformer','محولة قدرة','Power transformer',[
  ['نسبة التحويل','Turns ratio',''],windings,insulation,['وضع مغير النقرات','Tap position','']
 ]),
 asset('motor','محرك كهربائي','Motor',[
  insulation,['مقاومة الملف U','Winding U resistance','Ω'],['مقاومة الملف V','Winding V resistance','Ω'],['مقاومة الملف W','Winding W resistance','Ω']
 ]),
 asset('cable','كابل قدرة','Power cable',[
  ['استمرارية الموصل','Conductor continuity',''],insulation,['مقاومة الموصل','Conductor resistance','Ω'],['تطابق تعريف الأطراف','End identification','']
 ]),
 asset('ct','محولة تيار','Current transformer (CT)',[
  ['نسبة التيار','Current ratio',''],['القطبية','Polarity',''],windings,['رقم القلب','Core ID','']
 ])
];
export const kitFor=id=>equipment.find(k=>k.id===id);
export const testsFor=doc=>kitFor(doc?.kit)?.tests||equipment[0].tests;
export const kitArea=(kit,i)=>kit==='breaker'&&i===2?'logic':'protection';
export function reportAsk(doc,index){
 const scope=fromPath(doc.section);
 const kit=kitFor(doc.kit);
 if(Number.isInteger(index)){
  if(!kit)return 'ask/'+kitArea('breaker',index)+'/'+index+'/test';
  const asset=kit;
  return 'ask/'+kitArea(asset.id,index)+'/'+index+'/asset-'+asset.id+(scope?'-'+scope.phase.id:'');
 }
 if(scope)return 'ask/'+scope.area+'/'+scope.variant+'/'+stageMode(scope,'-report'+(kit?'-'+kit.id:''));
 return 'ask/'+doc.track+'/0/report';
}
