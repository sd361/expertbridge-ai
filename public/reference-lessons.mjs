import {managementSource} from './management-academy.mjs';
import {generatorSource} from './generator-protection.mjs';
import {reviewedCatalog} from './reference-review-catalog.mjs';
import {science} from './reference-science.mjs';
import {referencesFor,nodeLearning} from './references.mjs';
// Directly read pages or public search excerpts used for original explanatory synthesis.
// Metadata, catalog/syllabus and standards abstracts are not full-text normative sources.
const revised={
1:['OMICRON','https://www.omicronenergy.com/products/cmc-ct-check.html','فحص CT والتشبع','CT checks and saturation'],
6:['Megger','https://www.megger.com/en/type/circuit-breaker-testing','تشخيص القواطع','Circuit breaker diagnostics'],
7:['Megger','https://www.megger.com/en-us/how_can_static_testing_diagnose_electrical_issues','فحوص العزل والمحركات','Insulation and motor tests'],
30:['OpenStax','https://openstax.org/books/prealgebra/pages/6-key-concepts','التناسب والنسب المئوية','Proportions and percent'],
35:['OpenStax','https://openstax.org/books/prealgebra/pages/6-5-solve-proportions-and-their-applications','النسب والتناسب','Ratios and proportions'],
37:['British Council','https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/can-could?page=4','الطلبات باستخدام can وcould','Can and could for requests'],
40:['OpenStax','https://openstax.org/books/prealgebra/pages/6-5-solve-proportions-and-their-applications','التناسب ومقارنة الوحدات','Proportions and unit comparisons'],
41:['OpenStax','https://openstax.org/books/introductory-statistics-2e/pages/2-5-measures-of-the-center-of-the-data','المتوسط والوسيط','Mean and median'],
43:['OpenStax','https://openstax.org/books/prealgebra/pages/6-key-concepts','النسب المئوية وأساس الحساب','Percent and base quantities'],
44:['OpenStax','https://openstax.org/books/statistics/pages/2-introduction','مقاييس المركز والتشتت','Measures of center and spread'],
46:['OpenStax','https://openstax.org/books/contemporary-mathematics/pages/10-7-volume-and-surface-area','المساحة والحجم','Volume and surface area'],
47:['OpenStax','https://openstax.org/books/prealgebra-2e/pages/9-key-terms','التشابه الهندسي والأبعاد','Similar figures and geometry'],
48:['OpenStax','https://openstax.org/books/physics/pages/6-section-summary','السرعة الزاوية والدوران','Rotation and angular velocity'],
49:['Megger','https://www.megger.com/en/et-online/november-2015/q-a-on-low-resistance-measurement','قياس المقاومة المنخفضة','Low-resistance measurement'],
50:['Megger','https://www.megger.com/en/products/trax-multifunction-transformer-and-substation-test-system','فئات فحوص المحول','Transformer test categories'],
51:['Megger','https://www.megger.com/en/type/power-transformer-testing-and-monitoring/transformer-turns-ratio-testing','اختبار نسبة اللفات','Turns ratio tests'],
52:['Megger','https://www.megger.com/en-us/how_can_static_testing_diagnose_electrical_issues','الفحوص الساكنة للمحرك','Static motor tests'],
53:['OMICRON','https://www.omicronenergy.com/products/cmc-ct-check.html','فحص CT الوظيفي','Functional CT checks'],
54:['OMICRON','https://www.omicronenergy.com/products/cmc-ct-check.html','منحنى الإثارة وتشبع CT','Excitation and CT saturation'],
55:['OMICRON','https://www.omicronenergy.com/products/cmc-ct-check.html','فئات فحص CT','CT functional test categories'],
56:['SEL','https://cms-cdn.selinc.com/assets/Literature/Publications/Technical%20Papers/6385_ModernLine_BK_20100108_Web.pdf?v=20151125-164750#page=5','عينات وفازورات الحماية التفاضلية','Differential samples and phasors'],
57:['IEEE PSRC','https://www.pes-psrc.org/kb/report/026.pdf#page=6','فصول حماية المولدات التزامنية','Synchronous-generator protection chapters'],
60:['NERC','https://www.nerc.com/globalassets/who-we-are/standing-committees/rstc/rs/reference_document_nerc_balancing_and_frequency_control.pdf#page=21','استجابة التردد والتحكم الأولي','Frequency response and primary control'],
63:['FieldComm Group','https://www.fieldcommgroup.org/technologies/hart/hart-technology-explained','شرح HART','HART technology explained'],
64:['Emerson','https://www.emerson.com/en/final-control/catalog/products-and-software/valves/control-valves/control-valves-sizing','حساب سعة صمام التحكم','Control valve sizing'],
66:['GE Vernova','https://www.gevernova.com/content/dam/gepower-new/global/en_US/downloads/gas-new-site/resources/reference/ger-3568g-dry-low-nox-for-hdgt.pdf#page=8','DLN-1: مراحل الاحتراق','DLN-1 operating modes'],
67:['Atlas Copco','https://www.atlascopco.com/content/dam/atlas-copco/local-countries/france/documents/compressor-technique/Compressed-Air-Manual-9th-edition_compressed.pdf#page=57','Suction valve unloading — ص55','Suction valve unloading, p.55'],
68:['Grundfos','https://www.grundfos.com/content/dam/global/page-assets/learn/ecademy/pdfs/us-course-36-about-pump-curves-module-4.pdf#page=5','خرائط المضخة والكفاءة','Pump curves and efficiency'],
69:['World Bank','https://thedocs.worldbank.org/en/doc/91fb360c22051e5c09809215cb32f117-0290012024/original/Contract-Management-Practice-Procurement-Guidance-June-2024.pdf','دليل إدارة العقود 2024','Contract management guidance 2024'],
82:['TE Connectivity','https://www.te.com/en/product-CAT-HVT-Z.html','مثال MV termination وstress control','MV termination stress control example'],
86:['Grundfos','https://api.grundfos.com/literature/Grundfosliterature-6512467.pdf#page=13','دعم أنابيب المضخة','Pump piping supports'],
89:['Emerson','https://www.emerson.com/en/final-control/catalog/products-and-software/valves/control-valves/control-valves-sizing','اختيار وحساب صمام التحكم','Control valve sizing and selection'],
96:['IEEE PSRC','https://www.pes-psrc.org/kb/report/026.pdf#page=13','منحنى القدرات والإثارة والحماية','Capability curve, excitation and protection'],
101:['GE Vernova','https://www.gevernova.com/content/dam/gepower-new/global/en_US/downloads/gas-new-site/resources/reference/GER-3620-P.pdf#page=19','اعتبارات التشغيل والصيانة','Operation and maintenance considerations'],
104:['HSE','https://www.hse.gov.uk/construction/safetytopics/site-rules-induction.htm','تعريف الموقع ومخاطره','Site rules and induction'],
105:['HSE','https://www.hse.gov.uk/comah/sragtech/techmeaspermit.htm','نظام تصاريح العمل','Permit-to-work systems'],
106:['RealPars','https://www.realpars.com/blog/pid-controller','مبدأ PID','PID controller principle']
};
const excerpts=new Set([1,6,7,30,35,37,40,41,43,44,46,47,48,49,50,51,52,53,54,55,56,63,64,66,82,86,89,101]);
const scope=new Set([0,2,14,57,59,61,65,73,74,75,76,77,79,87,90,102,103]);
const byUrl=new Map(reviewedCatalog.map((r,i)=>[r.url,i]));
const idGroups={
'construction-electrical-relay-ct-design':[54,55,1],
'commissioning-electrical-relay-differential':[57,56,54],
'operation-electrical-relay-reverse-power':[96,57],
'construction-electrical-relay-coordination':[57,1],
'operation-electrical-relay-generator-suite':[57,96],
'commissioning-electrical-lab-acceptance-evidence':[6,50,53],
'operation-instrumentation-controls-pid-control':[106,64,63],
'construction-electrical-lab-site-test-tools':[55,6,49],
'construction-electrical-relay-site-relay-install':[57,55],
'construction-electrical-relay-site-ct-vt-install':[55,54],
'construction-instrumentation-loops-site-junction-box':[79,13,61],
'construction-instrumentation-controls-site-dcs-plc-cabinets':[76,17,63],
'construction-instrumentation-controls-site-fire-gas':[65,79,61],
'construction-electrical-power-site-lighting':[71,79],
'construction-electrical-power-site-trunking':[78,79,71],
'construction-electrical-pms-site-pms-fit':[58,94,76],
'operation-electrical-pms-study-power':[95,96],
'operation-electrical-pms-study-modes':[60,95,94],
'commissioning-electrical-pms-study-sync':[94,96],
'operation-electrical-pms-study-load-shed':[97,94,60],
'operation-electrical-pms-study-fault-support':[96,95,98],
'operation-electrical-pms-study-excitation':[99,96],
'operation-electrical-pms-study-underexcitation':[99,96],
'operation-electrical-pms-study-capability':[96,99],
'commissioning-electrical-pms-study-test-studies':[94,15,97],
'construction-electrical-pms-study-career':[94,58,96],
'operation-mechanical-turbines-study-srv-gcv':[102,66,10],
'operation-mechanical-turbines-study-dln-modes':[66],
'operation-mechanical-turbines-study-dln-transfer':[66,102],
'operation-mechanical-turbines-study-temperature-spread':[101,102,10],
'operation-mechanical-turbines-study-diagnostics':[103,102,101],
'ready-roles':[24,27],'ready-induction':[104],'ready-permit':[105],'ready-drawings':[61,16],'ready-revision':[62,27],'ready-units':[40,35],'ready-materials':[27,71],'ready-quality':[15,27],'ready-planning':[26,28],'ready-report':[34,36],'ready-interface':[27,61],'ready-handover':[15,27]
};
export function referenceCard(k,m,i,en){
 const index=+!!en,card=science[k];if(!card)return null;
 const original=reviewedCatalog[k],replacement=revised[k];if(!original&&!replacement)return null;
 let [provider,url,ar,eng]=replacement||[original.provider,original.url,...original.title];
 let variant=i%card.length;
 if(k===96){
   if(m.id.includes('reverse-power')){variant=2;url='https://www.pes-psrc.org/kb/report/026.pdf#page=70';ar='فصل حماية فقد عزم المحرك الأولي';eng='Loss-of-prime-mover protection';}
   else if(m.id.includes('fault-support')){variant=1;url='https://www.pes-psrc.org/kb/report/026.pdf#page=12';}
   else variant=0;
 }
 if(k===27||k===69){
   variant=/change|notice|delay|dispute|claims|measurement/.test(m.id)?1:i===2||/payment|ipc|warranty|close|punch|documents/.test(m.id)?2:0;
   if(variant===1)url='https://thedocs.worldbank.org/en/doc/91fb360c22051e5c09809215cb32f117-0290012024/original/Contract-Management-Practice-Procurement-Guidance-June-2024.pdf#page=55';
   if(variant===2)url='https://thedocs.worldbank.org/en/doc/91fb360c22051e5c09809215cb32f117-0290012024/original/Contract-Management-Practice-Procurement-Guidance-June-2024.pdf#page=109';
 }
 if(k===66)variant=m.id.includes('dln-modes')?2+i:m.id.includes('dln-transfer')?1:i%2;
 if(k===95)variant=0;
 const mode=scope.has(k)?'scope':excerpts.has(k)?'excerpt':'page';
 return {key:k,provider,url,title:[ar,eng],mode,body:card[variant][index],checked:'2026-12-28',focus:[ar,eng],kind:'guide'};
}
const unique=(xs)=>[...new Set(xs.filter(x=>science[x]))];
export function sourceLesson(m,i,en=false){
 if(m.generatorStudy)return generatorSource(m,i,en);
 if(m.managementStudy)return managementSource(m,i,en);
 if(i<0||(!m.id.startsWith('ready-')&&i>=m.steps.length))return [];
 const explicit=idGroups[m.id];
 let candidates=explicit||unique([...(nodeLearning(m,i)?.sources||[]).map(r=>byUrl.get(r.url)),...referencesFor(m.id).map(r=>byUrl.get(r.url))]);
 if(!explicit&&/^\w+-electrical-pms$/.test(m.id))candidates=[94,58,...candidates];
 if(!explicit&&/^\w+-electrical-power$/.test(m.id))candidates=[71,95,...candidates];
 // Per-node focus: primary source at the start, complementary source on subsequent nodes.
 const keys=unique(candidates);
 const count=keys.length;
 if(!count)return [];
 const pick=keys[0];
 const second=keys.length>1?keys[1+(Math.max(0,i-1)%(count-1))]:undefined;
 const selected=i===0?(scope.has(pick)?[pick,second]:[pick]):i===1?[pick,second]:[second,pick];
 const cards=selected.filter(k=>k!==undefined).map(k=>referenceCard(k,m,i,en)).filter(Boolean);
 return cards.filter((c,n)=>!cards.slice(0,n).some(x=>x.url===c.url||x.body===c.body));
}
export function sourceLessonText(m,i,en=false){
 return sourceLesson(m,i,en).map(c=>c.body+'\n'+(en?'Source: ':'المصدر: ')+c.provider+' — '+c.title[+!!en]+' ('+c.url+')').join('\n\n');
}
