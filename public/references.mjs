import {managementReferences} from './management-academy.mjs';
import {generatorReferences} from './generator-protection.mjs';
import {turbineReferences} from './turbine-curriculum.mjs';
import {pmsReferences} from './pms-curriculum.mjs';
import {constructionReferences} from './construction-curriculum.mjs';
import {advancedReferences} from './advanced-curriculum.mjs';
// Curated public link metadata only. No remote content, extracted text, user data,
// frames, private company files, or page requests before a learner clicks.
const source=(provider,url,kind,ar,en,focusAr,focusEn)=>({provider,url,kind,title:[ar,en],focus:[focusAr,focusEn],checked:'2026-12-27'});
const refs={
 relay:source('SEL','https://selinc.com/selu/courses/cbt/101/','course','مقدمة في ريليات الحماية','Introduction to SEL relays','راجع مبادئ الريليه وواجهته ووظائفه الأساسية. التدريب مرتبط بمعدات SEL.','Review basic relay functions and interfaces; this course is specific to SEL equipment.'),
 feeder:source('SEL','https://selinc.com/selu/courses/cbt/751/','course','حماية المغذيات','Feeder protection training','استكمل مفاهيم الحماية والـOvercurrent. لا تعتمد إعدادات المثال لمعدّة حقيقية.','Study feeder and overcurrent principles, not live equipment settings.'),
 ct:source('Megger','https://www.megger.com/en/et-online/july-2009/current-transformers','article','محولات التيار','Current transformers','راجع علاقة الابتدائي والثانوي وخصائص CT.','Review primary and secondary relationships and CT characteristics.'),
 scada:source('RealPars','https://www.realpars.com/blog/scada','article','مقدمة إلى SCADA','SCADA overview','اربط أنظمة المراقبة وواجهات المشغّل بالأجهزة الميدانية؛ مرجع مساند لـPMS وليس شرحاً كاملاً له.','Connect supervisory systems and interfaces to field devices; supporting background for PMS, not a complete PMS guide.'),
 rtu:source('RealPars','https://www.realpars.com/blog/rtu','article','وحدة RTU','Remote terminal units','راجع دور RTU في نقل الحالات والتحكم والإشارات.','Review the RTU role in collecting status and communicating control signals.'),
 fat:source('RealPars','https://www.realpars.com/blog/factory-acceptance-test','article','التحقق قبل التسليم FAT','Factory acceptance testing','راجع مفهوم التحقق الموثق قبل التسليم.','Review documented verification before handover.'),
 breaker:source('Megger','https://www.megger.com/en/et-online/may-2015/diagnostic-testing-of-high-voltage-circuit-breaker','article','اختبارات القواطع','Circuit breaker diagnostics','راجع توقيت التلامسات ومقاومتها ومفهوم فحص القاطع.','Review contact timing, resistance and breaker diagnostic concepts.'),
 insulation:source('Megger','https://www.megger.com/en/et-online/june-2019/q-a-insulation-resistance-testing','article','مقاومة العزل','Insulation resistance questions','افهم الغرض من القياس والعوامل المؤثرة على النتائج.','Understand measurement purpose and factors affecting results.'),
 transformer:source('Megger','https://www.megger.com/en-ca/applications/transformers/commissioning','guide','اختبارات المحولات','Transformer commissioning tests','راجع فئات الاختبار ومقارنة نتائج المحول.','Review transformer test categories and comparison of results.'),
 ratio:source('Megger','https://www.megger.com/en-us/type/power-transformer-testing-and-monitoring/transformer-turns-ratio-testing','guide','نسبة لفات المحول','Turns ratio testing','راجع هدف TTR وعلاقته بنسبة الجهد؛ الصفحة تتضمن معدات اختبار.','Review TTR and voltage ratio; the page includes test equipment.'),
 motor:source('Megger','https://www.megger.com/en-gb/how_can_static_testing_diagnose_electrical_issues','article','الفحص الكهربائي للمحركات','Static motor testing','راجع أنواع الفحوص الساكنة وعلاقتها بملفات المحرك.','Review static test types and their relation to motor windings.'),
 resistance:source('Megger','https://www.megger.com/en-ca/support/technical-library/academic-papers/continuity-and-low-resistance-testing','article','الاستمرارية والمقاومة المنخفضة','Continuity and low resistance','راجع الفرق بين إثبات الاتصال وقياس المقاومة بدقة.','Review continuity versus precision resistance measurement.'),
 power:source('RealPars','https://www.realpars.com/blog/3-phase-motor-wiring-diagram','article','مبادئ دوائر المحركات ثلاثية الطور','Three-phase motor wiring basics','راجع أساسيات التغذية ثلاثية الطور والرموز؛ مرجع جزئي للقوى الكهربائية.','Review three-phase supply and symbols; partial background for electrical power.'),
 transmitter:source('RealPars','https://www.realpars.com/blog/transmitter','article','أجهزة الإرسال الصناعية','Industrial transmitters','راجع تحويل القياس إلى إشارة معيارية والفرق بين المتغير والإشارة.','Review how measurement becomes a standard signal and distinguish the variable from the signal.'),
 wiring:source('RealPars','https://www.realpars.com/blog/transmitter-wiring','article','دوائر الإرسال سلكين وأربعة','Two- and four-wire loops','راجع طرق نقل الإشارة والتغذية، واقرأ المخطط قبل المقارنة.','Review signal and power wiring concepts and drawing interpretation.'),
 calibration:source('RealPars','https://www.realpars.com/courses/temperature-transmitter','course','معايرة أجهزة إرسال الحرارة','Temperature transmitter calibration','توسع في أجهزة الحرارة والمعايرة؛ محتوى الدورة قد يتطلب اشتراكاً.','Extend into temperature instrumentation and calibration; course access may require membership.'),
 dcs:source('RealPars','https://www.realpars.com/blog/difference-between-plc-and-dcs','article','الفرق بين PLC وDCS','PLC versus DCS','قارن البنية والتحكم المركزي والموزع.','Compare controller architectures and distributed control.'),
 interlock:source('RealPars','https://www.realpars.com/blog/interlock','article','منطق Interlock','Interlock concepts','ميّز شرط السماح عن الأمر والحالة الراجعة.','Distinguish permissive logic, command and feedback.'),
 valve:source('RealPars','https://www.realpars.com/blog/control-valve','article','صمامات التحكم','Control valve fundamentals','راجع وظيفة الصمام والمشغل وعلاقتهما بالتحكم.','Review valve and actuator roles in process control.'),
 pid:source('RealPars','https://www.realpars.com/blog/p-id','article','قراءة P&ID','Reading P&IDs','راجع الرموز ومسارات العملية وعلاقة الوسم بالمخطط.','Review symbols, process paths and equipment tags.'),
 pump:source('Grundfos','https://www.grundfos.com/eg/learn/research-and-insights/pump-curves','article','منحنيات المضخات','Pump curves','اربط التدفق بالرفع ومنحنى أداء المضخة.','Relate flow, head and pump performance curves.'),
 npsh:source('Grundfos','https://www.grundfos.com/solutions/learn/research-and-insights/npsh-net-positive-suction-head','article','مفهوم NPSH','Net positive suction head','راجع مفهوم ضغط السحب وحدود التقييم النظري.','Review suction head and the limits of theoretical assessment.'),
 compressor:source('Atlas Copco','https://www.atlascopco.com/en-au/compressors/air-compressor-blog/how-does-an-air-compressor-work','article','مبادئ ضاغط الهواء','Air compressor fundamentals','راجع فكرة تحويل الطاقة إلى هواء مضغوط؛ لا يغطي كل ضواغط الغاز الصناعية.','Review compression principles; it is not a comprehensive industrial gas-compressor guide.'),
 turbine:source('U.S. Department of Energy','https://www.energy.gov/hgeo/how-gas-turbine-power-plants-work','article','فلسفة محطات التوربين الغازي','Gas turbine power plant principles','راجع الضاغط والاحتراق والتوربين وعلاقتها بالتوليد.','Review the compressor, combustion and turbine sections and their role in generation.'),
 siemens:source('Siemens SITRAIN','https://www.siemens.com/en-gb/training/sitrain/access/','catalog','كتالوج التدريب الصناعي','Industrial learning catalog','ابحث في المسارات الصناعية عن تدريب يطابق تخصصك؛ اشتراك أو تسجيل محتمل.','Browse industrial courses matching the specialty; membership or registration may be required.'),
 interplay:source('Interplay Learning','https://www.interplaylearning.com/industries/industrial/industrial-plant-and-facilities-maintenance/','catalog','محاكاة الصيانة الصناعية','Industrial maintenance training catalog','اطّلع على مسارات الصيانة والتدريب الافتراضي؛ ليست محاكاة مفتوحة داخل ExpertBridge.','Explore maintenance and simulation training; not a free simulator embedded in ExpertBridge.'),
 realpars:source('RealPars','https://www.realpars.com/course-map','catalog','مسارات الأتمتة الصناعية','Automation course map','انتقل إلى المسار التدريبي المتخصص بعد مراجعة المادة الأساسية.','Find a specialized training path after reviewing the fundamentals.'),
 procedures:source('MaintainX','https://help.getmaintainx.com/about-procedures','guide','إجراءات الفحص والعمل','Work procedures','قارن توثيق خطوات الفحص وقوائم التحقق والملاحظات.','Compare documentation of inspections, checklists and observations.'),
 orders:source('MaintainX','https://help.getmaintainx.com/about-work-orders','guide','أوامر العمل','Work orders','راجع تنظيم المهمة ومسؤوليتها وتوثيق إنجازها.','Review task organization, ownership and completion records.'),
 pmi:source('PMI','https://www.pmi.org/learning/library/managing-leading-small-projects-7245','article','تأسيس المشروع وتوزيع الأدوار','Project initiation and roles','راجع الهدف والنطاق والمسؤوليات وأساسيات التخطيط.','Review objectives, scope, roles and planning fundamentals.'),
 wbs:source('PMI','https://www.pmi.org/learning/library/2019/04/07/15/47/project-management-getting-back-basics-9313','article','النطاق وهيكل تقسيم العمل','Scope and work breakdown','اربط التسليمات والنطاق بالتخطيط والمتابعة والإقفال.','Relate deliverables and scope to planning, monitoring and closeout.'),
 schedule:source('PMI','https://www.pmi.org/learning/library/time-management-project-functions-schedules-5723','article','إدارة وقت المشروع','Project time management','راجع الاعتماديات والجدولة والمراقبة؛ مقال تأسيسي وليس أحدث معيار.','Review dependencies, scheduling and control; foundational reading, not a current standard.'),
 risk:source('PMI','https://www.pmi.org/learning/library/2019/04/07/15/23/project-risk-management-success-tool-6078','article','إدارة المخاطر','Project risk management','راجع تحديد المخاطر والاستجابة والمتابعة والتواصل.','Review risk identification, responses, monitoring and communication.'),
 earned:source('U.S. Department of Energy','https://www.energy.gov/projectmanagement/earned-value-management','guide','إدارة القيمة المكتسبة','Earned value management','راجع العلاقة بين النطاق والتكلفة والجدول ومستويات الانحراف.','Review integration of scope, cost and schedule and performance variance.'),
 rated:source('World Bank','https://www.worldbank.org/ext/en/what-we-do/project-procurement/rated-criteria','guide','معايير تقييم العطاءات','Rated procurement criteria','راجع معايير التقييم النوعية إلى جانب الكلفة؛ خاصة بسياق مشتريات البنك.','Review qualitative evaluation alongside cost in the Bank procurement context.'),
 contract:source('World Bank','https://thedocs.worldbank.org/en/doc/91fb360c22051e5c09809215cb32f117-0290012024/original/Contract-Management-Practice-Procurement-Guidance-June-2024.pdf','guide','دليل ممارسة إدارة العقود (2024)','Contract management practice (2024)','استخدم فهرس الدليل للبحث عن البند المقابل لموضوعك. ليس بديلاً عن عقدك أو قانون بلدك.','Use the guide contents to find your topic; not a substitute for the actual contract or local law.'),
 procurement:source('World Bank','https://thedocs.worldbank.org/en/doc/ae0f8a5bf130bce9c3bf23f088a6c3a9-0290012024/original/PPSD-Procurement-Guidance-FINAL-Aug-24-WEB.pdf','guide','استراتيجية المشتريات (2024)','Procurement strategy guidance (2024)','راجع التخطيط للمشتريات ومقارنة البدائل وإدارة الموردين ضمن سياق البنك.','Review procurement planning, alternatives and supplier management in the Bank context.'),
 safety:source('OSHA','https://www.osha.gov/control-hazardous-energy','guide','العزل والتحكم بالطاقة الخطرة','Hazardous energy control','مرجع أمريكي لوعي السلامة؛ اتبع إجراءات وتصاريح الموقع والقانون المحلي.','US safety awareness reference; follow authorized site procedures and local law.'),
 english:source('British Council','https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/present-tense?page=1','article','الأزمنة الحالية','Present tense','راجع صياغة الملاحظة والحالة الحالية باللغة الإنجليزية.','Review phrasing observations and present states in English.'),
 requests:source('British Council','https://learnenglish.britishcouncil.org/free-resources/grammar/english-grammar-reference/requests-offers-invitations','article','صياغة الطلبات','Requests and offers','راجع الصياغات المهنية المهذبة لطلب إجراء أو متابعة.','Review polite wording for action requests and follow-up.'),
 sql:source('PostgreSQL','https://www.postgresql.org/docs/14/tutorial-select.html','guide','الاستعلام عن جدول','Querying tables','راجع SELECT واختيار الأعمدة والتصفية، ببيانات افتراضية.','Review SELECT, column selection and filtering with synthetic data.'),
 order:source('PostgreSQL','https://www.postgresql.org/docs/current/queries-order.html','guide','ترتيب نتائج SQL','Sorting query results','راجع ORDER BY وطريقة تحديد معيار ترتيب السجلات.','Review ORDER BY and choosing a sorting criterion.'),
 proportions:source('Khan Academy','https://www.khanacademy.org/test-prep/v2-sat-math/x0fcc98a58ba3bea7%3Aproblem-solving-and-data-analysis-medium/x0fcc98a58ba3bea7%3Aratios-rates-and-proportions-medium/a/v2-sat-lesson-ratios-rates-and-proportions','article','النسب والمعدلات والتناسب','Ratios, rates and proportions','راجع النسبة والوحدة والتحويل قبل تطبيق المثال الهندسي.','Review ratios, units and proportional reasoning before applying the engineering example.'),
 percent:source('Khan Academy','https://www.khanacademy.org/math/arithmetic/arith-decimals/arith-percent/v/finding-percentages-example','video','النسب المئوية','Finding percentages','تدرّب على حساب النسبة المئوية من القيم.','Practice calculating percentages from values.'),
 median:source('Khan Academy','https://www.khanacademy.org/math/statistics-probability/summarizing-quantitative-data/mean-median-basics/a/mean-and-median','article','المتوسط والوسيط','Mean and median','راجع معنى المتوسط والوسيط وتفسير كل منهما.','Review interpretation of the mean and median.'),
 range:source('Khan Academy','https://en.khanacademy.org/math/statistics-probability/summarizing-quantitative-data/interquartile-range-iqr/a/range-and-interquartile-range-worksheet','article','مدى القراءات','Range and interquartile range','راجع معنى انتشار القراءات والفرق بين الحدين.','Review spread and the difference between extreme values.'),
 units:source('Khan Academy','https://www.khanacademy.org/math/6th-grade-illustrative-math/unit-3-unit-rates-and-percentages/x6d0461550282bed1%3Ameasuring-with-different-size-units/a/comparing-units-of-measure','article','وحدات القياس','Comparing measurement units','راجع تحويل الوحدات ومقارنة الكميات على أساس واحد.','Review unit conversions and comparisons on a common basis.'),
 scale:source('Khan Academy','https://www.khanacademy.org/math/tesda-foundational-skills-bridge-program/x322e07246fdeb08b%3Anumeracy-2b/x322e07246fdeb08b%3Aread-a-scaled-drawing-and-a-grid-reference/a/how-a-scale-ratio-works','article','مقياس الرسم','Scale ratios','راجع تحويل طول النموذج إلى الطول الحقيقي والعكس.','Review converting between model and actual dimensions.'),
 rotation:source('Khan Academy','https://www.khanacademy.org/math/geometry-home/transformations/geo-rotations/a/rotations-review','article','الدوران والزوايا','Rotation review','راجع اتجاه الدوران وقياس الزوايا.','Review rotation direction and angular measure.'),
 energy:source('U.S. Department of Energy','https://www1.eere.energy.gov/education/pdfs/lesson301.pdf#page=14','guide','القدرة واستهلاك الطاقة','Power and energy consumption','راجع الفرق بين القدرة والطاقة وعلاقة الواط بزمن الاستخدام؛ المثال منزلي.','Review power vs energy and the relation between watts and time; household example.'),
 changePercent:source('Khan Academy','https://www.khanacademy.org/test-prep/v2-sat-math/x0fcc98a58ba3bea7%3Aproblem-solving-and-data-analysis-medium/x0fcc98a58ba3bea7%3Apercentages-medium/a/v2-sat-lesson-percentages','article','حساب التغير النسبي','Percent change','راجع حساب التغير نسبةً إلى القيمة الابتدائية.','Review calculating relative change from an initial value.'),
 ctCheck:source('OMICRON','https://www.omicronenergy.com/en/products/cmc-ct-check','guide','فحص CT أثناء الكمشننك','CT checks during commissioning','صفحة معدات مساندة لفهم فئات اختبار النسبة والقطبية والقلب.','Equipment overview supporting ratio, polarity and core test categories.'),
 plc:source('RealPars','https://www.realpars.com/blog/plc-programming-tutorial-1','article','مقدمة إلى برمجة PLC','PLC programming introduction','راجع مفهوم المنطق والمدخلات والمخرجات في نموذج تدريبي.','Review logic, inputs and outputs in a training example.'),
 volume:source('Khan Academy','https://www.khanacademy.org/math/get-ready-for-7th-grade/xa46d6dd638f86863%3Aget-ready-for-geometry/xa46d6dd638f86863%3Asurface-area/a/surface-area-versus-volume','article','المساحة والحجم','Surface area and volume','ميّز الوحدات المساحية والحجمية في المثال.','Distinguish area and volume units in the example.')
};
// An explicit topic mapping; no guessed search URLs or fallback to unrelated material.
const branches={
 relay:['relay','ct','feeder'],pms:['scada','rtu','realpars'],lab:['breaker','insulation','procedures'],power:['power','turbine','siemens'],
 instruments:['transmitter','wiring','calibration'],loops:['wiring','fat','pid'],controls:['dcs','interlock','siemens'],valves:['valve','pid','realpars'],
 pumps:['pump','npsh','interplay'],compressors:['compressor','interplay'],turbines:['turbine','interplay'],piping:['pid','valve']
};
const mapping=Object.create(null);
const assign=(ids,keys)=>{for(const id of ids.split(' '))mapping[id]=keys.split(' ')};
for(const phase of ['construction','commissioning','operation']){
 for(const [branch,keys] of Object.entries(branches)){
  const dept=['relay','pms','lab','power'].includes(branch)?'electrical':['instruments','loops','controls','valves'].includes(branch)?'instrumentation':'mechanical';
  mapping[phase+'-'+dept+'-'+branch]=[...keys];
 }
}
assign('mg-charter mg-resources mg-meetings','pmi risk');
assign('mg-scope mg-quality mg-punch mg-close','wbs contract');
assign('mg-schedule mg-delay','schedule contract');
assign('mg-earned tool-earned','earned percent');
assign('mg-risk','risk pmi');
assign('mg-compliance','safety contract');
assign('mg-rfq mg-award mg-vendor mg-types lesson-bids-0 lesson-bids-1','procurement contract');
assign('mg-evaluate tool-bids lesson-bids-2 practice-bids','rated procurement percent');
assign('mg-terms mg-subcontract mg-documents mg-measurement mg-ipc mg-change mg-notice mg-dispute mg-warranty tool-payment tool-change','contract procurement');
assign('register','orders procedures pmi');
assign('lesson-loop-0 lesson-loop-1 lesson-loop-2 practice-loop field-loop','transmitter wiring proportions');
assign('lesson-english-0 lesson-english-1 practice-english','english requests');
assign('lesson-english-2','requests english');
assign('lesson-sql-0 lesson-sql-1','sql');
assign('lesson-sql-2 practice-sql','sql order');
assign('practice-protection field-protection','relay ct');
assign('practice-logic field-logic','interlock dcs');
assign('practice-pump field-pump','pump npsh');
assign('practice-power field-power','turbine power');
assign('practice-commission field-commission','wiring fat');
assign('reports','procedures orders');
assign('note-pack note-slots note-queue note-length','proportions units');
assign('note-scale','scale units');
assign('note-turns','rotation proportions');
assign('note-repeat note-charts','percent proportions');
assign('note-saving note-percent','changePercent percent');
assign('note-peak note-median','median');
assign('note-range','range');
assign('note-budget','proportions procurement');
assign('note-energy','energy proportions');
assign('note-rate','proportions units');
assign('note-table','plc interlock');
assign('note-volume','volume units');
assign('kit-breaker kit-breaker-2 kit-breaker-3','breaker relay');
assign('kit-breaker-0','insulation breaker');
assign('kit-breaker-1','breaker resistance');
assign('kit-transformer','transformer ratio');
assign('kit-transformer-0','ratio transformer');
assign('kit-transformer-1','transformer resistance');
assign('kit-transformer-2','insulation transformer');
assign('kit-transformer-3','ratio transformer');
assign('kit-motor kit-motor-1 kit-motor-2 kit-motor-3','motor resistance');
assign('kit-motor-0','insulation motor');
assign('kit-cable kit-cable-0 kit-cable-2 kit-cable-3','resistance wiring');
assign('kit-cable-1','insulation resistance');
assign('kit-ct kit-ct-0 kit-ct-1 kit-ct-3','ct ctCheck');
assign('kit-ct-2','ct resistance');

export function referencesFor(id){return Object.hasOwn(mapping,id)?mapping[id].map(key=>refs[key]):([...advancedReferences(id),...constructionReferences(id),...pmsReferences(id),...turbineReferences(id),...generatorReferences(id),...managementReferences(id)])}
export function referenceCoverage(catalog){return {topics:catalog.length,covered:catalog.filter(m=>referencesFor(m.id).length>0).length,sources:new Set(catalog.flatMap(m=>referencesFor(m.id).map(r=>r.url))).size}}

// Prefer the material that explains the selected node; other topic sources remain
// available below the diagram. These are reading recommendations, not scraped lessons.
const engineeringReading={
 relay:[['ct','relay'],['ct','feeder'],['relay','procedures']],
 pms:[['scada','rtu'],['rtu','scada'],['fat','procedures']],
 lab:[['insulation','breaker'],['breaker','resistance'],['procedures','fat']],
 power:[['power','turbine'],['power','turbine'],['procedures','fat']],
 instruments:[['transmitter','wiring'],['transmitter','calibration'],['calibration','procedures']],
 loops:[['wiring','pid'],['wiring','fat'],['fat','procedures']],
 controls:[['dcs','interlock'],['interlock','plc'],['fat','procedures']],
 valves:[['valve','pid'],['valve','pid'],['procedures','fat']],
 pumps:[['pump','npsh'],['pump','npsh'],['interplay','procedures']],
 compressors:[['compressor','interplay'],['compressor','interplay'],['procedures','interplay']],
 turbines:[['turbine','interplay'],['turbine','interplay'],['procedures','interplay']],
 piping:[['pid','valve'],['pid','valve'],['procedures','fat']]
};
const conceptNotes={
 relay:[['محول التيار CT يمثل تيار الابتدائي بإشارة ثانوية تتناسب معه ضمن شروط التصميم. يستخدم الريليه القياس وشروط الحماية لتحديد وقوع حالة غير طبيعية.','A CT represents primary current as a proportional secondary signal within design limits. A relay uses this measurement and protection logic to detect abnormal conditions.'],['تُقارن القراءات على أساس واحد: أولي أو ثانوي وبالنسبة المسجلة. الاختلاف في النسبة أو الزمن أو التشبع قد يمنع المقارنة الصحيحة؛ لا يثبت السجل بمفرده سبب العطل.','Compare readings on one basis: primary or secondary, with the documented ratio. Ratio, timing or saturation differences may invalidate comparisons; a record alone does not prove a fault cause.']],
 pms:[['يجمع نظام PMS حالة المصادر والأحمال والقواطع ويطبق منطق إدارة القدرة. طلب الغلق والسماح والأمر والتأكيد إشارات مختلفة؛ لا يعني صدور الأمر أن القاطع أغلق فعلاً.','A PMS collects source, load and breaker states and applies power management logic. Close request, permissive, command and feedback are distinct; an issued command does not prove closure.'],['رتّب الطلب والسماح والأمر والـFeedback على محور زمني واحد. حدّد آخر إشارة مؤكدة وأول إشارة غائبة، دون الجزم بالسبب قبل مراجعة سجل الأحداث والمخطط.','Align request, permissive, command and feedback on one timeline. Identify the last confirmed and first missing signal without asserting a cause before reviewing events and drawings.']],
 lab:[['لكل فحص كهربائي هدف وكمية ووحدة: فحص العزل يختلف عن فحص مقاومة التلامسات أو زمن الحركة. تُقارن النتائج مع مرجع معتمد لنوع المعدة.','Each electrical test has a purpose, quantity and unit: insulation differs from contact resistance or timing. Results need an approved equipment-specific reference.'],['سجل القيمة ووحدتها وظروف القياس والمرجع. لا يمكن مساواة قيمتين لمجرد تشابه الأرقام، ولا إصدار حكم قبول دون حد معتمد.','Record value, unit, measurement conditions and reference. Equal-looking numbers are not necessarily equivalent, and acceptance requires approved criteria.']],
 power:[['الجهد والتيار والقدرة والطاقة كميات مختلفة. ترتبط القدرة بالتغذية والحمل ومعامل القدرة، بينما الطاقة هي القدرة المتراكمة خلال الزمن.','Voltage, current, power and energy are different quantities. Power relates to supply, load and power factor; energy accumulates over time.'],['قارن القراءات باستخدام الوحدة والفترة والمرحلة نفسها. تغير الحمل أو معامل القدرة قد يغير العلاقة بين التيار والقدرة.','Compare readings using matching units, intervals and phases. Changes in load or power factor may change the relationship between current and power.']],
 instruments:[['في الإشارة الخطية 4–20 mA تمثل 4 mA الحد الأدنى و20 mA الحد الأعلى للمدى. الموضع النسبي للإشارة هو (I − 4) ÷ 16؛ تُحوّل النسبة إلى قيمة هندسية حسب مدى الجهاز.','For a linear 4–20 mA signal, 4 mA maps to the lower range and 20 mA to the upper range. Relative position is (I − 4) ÷ 16; convert it using the device range.'],['المعايرة تقارن الاستجابة المقاسة بالمرجع عبر المدى، بينما التحويل الحسابي يتنبأ بالقيمة المتوقعة. انتبه إلى الحد الأدنى غير الصفري والوحدة.','Calibration compares measured response against a reference across the range; arithmetic predicts the expected value. Note non-zero lower limits and units.']],
 loops:[['مسار الحلقة يربط الجهاز الميداني عبر الأطراف وصناديق الربط إلى قناة الإدخال أو الإخراج. لكل انتقال وسوم ومراجع يجب أن تتطابق.','A loop connects the field instrument through terminals and junction boxes to an I/O channel. Tags and references must agree at each transition.'],['مطابقة الوسم وحده غير كافية؛ قارن رقم الطرف والقناة ونوع الإشارة وإصدار الرسم. التعارض يحتاج تحققاً موثقاً قبل تعديل السجل.','Matching the tag alone is insufficient; compare terminals, channel, signal type and drawing revision. A mismatch needs documented verification.']],
 controls:[['يستقبل PLC أو DCS المدخلات ويقيّم منطق التحكم وشروط السماح ويصدر مخرجات. الحالة الراجعة دليل مستقل عن الأمر؛ ليست كل شروط السماح أو الحمايات متكافئة.','A PLC or DCS reads inputs, evaluates control and permissive logic and issues outputs. Feedback is separate evidence from the command; permissives and protective functions are not interchangeable.'],['جدول الحقيقة يبين النتيجة المتوقعة من حالات المدخلات. عند مقارنة سجل فعلي أو افتراضي انتبه إلى التوقيت والحالة السابقة وأي شرط غير مسجل.','A truth table shows expected outputs from input states. When comparing a record, consider timing, previous state and unrecorded conditions.']],
 valves:[['يحوّل المشغل أمر التحكم إلى حركة الصمام، وقد يقيس Positioner موضعه ليحقق الطلب. الأمر والموضع والتدفق ليست كميات مترادفة.','The actuator converts demand to valve movement; a positioner may measure position to achieve demand. Demand, travel and flow are not interchangeable.'],['قارن الأمر والموضع بنفس الزمن والتدريج والاتجاه. وجود فرق لا يحدد السبب وحده؛ يلزم سياق القياس وحالة المعدة.','Compare demand and travel on matching time, scale and direction. A discrepancy alone does not determine cause; measurement context and equipment state matter.']],
 pumps:[['تنقل المضخة الطاقة إلى السائل. فرق الضغط بين الطرد والسحب يساعد على وصف الأداء، بينما يعتمد الرفع على خصائص السائل وأساس القياس.','A pump transfers energy to a liquid. The discharge-to-suction pressure difference helps describe performance; head also depends on fluid properties and measurement basis.'],['قارن فرق الضغط عند ظروف تشغيل قابلة للمقارنة، مع مراعاة التدفق والسرعة والوحدات. قراءة واحدة لا تكفي لتشخيص المضخة.','Compare differential pressure at comparable conditions, considering flow, speed and units. One reading cannot diagnose a pump.']],
 compressors:[['يزيد الضاغط ضغط الغاز بإضافة طاقة ميكانيكية؛ تؤثر حالة التحميل والتدفق ودرجات الحرارة على أداء المراحل.','A compressor raises gas pressure by adding mechanical energy; loading state, flow and temperature affect stage performance.'],['يجب مقارنة القراءات في حالة تحميل وفترة قياس متشابهة. افصل زمن التحميل عن التفريغ، ولا تعمم مثال ضاغط الهواء على كل ضواغط الغاز.','Compare readings under matching load state and intervals. Separate loaded from unloaded periods; an air compressor example does not cover every gas compressor.']],
 turbines:[['يضغط الضاغط الهواء ثم يسخن الاحتراق الغاز الذي يتمدد داخل التوربين، منتجاً قدرة ميكانيكية يمكن تحويلها إلى كهرباء. السرعة والحمل وحرارة العادم متغيرات منفصلة.','The compressor raises air pressure, combustion heats the gas, and expansion in the turbine produces shaft power that can generate electricity. Speed, load and exhaust temperature are distinct variables.'],['قارن درجات الحرارة والسرعة والحمل مع نفس حالة التشغيل؛ انتشار الحرارة هو اختلاف القراءات، وليس وحده سبباً مؤكداً لخلل احتراق.','Compare temperature, speed and load under matching operating states; temperature spread is a difference between readings, not proof of a combustion fault.']],
 piping:[['يمثل P&ID ارتباط المعدات والأنابيب والصمامات والإشارات. رقم الخط والاتجاه والمرجع يربطون المخطط بالعنصر المطلوب؛ ليس الرسم مخططاً مكانياً بالضرورة.','A P&ID represents equipment, piping, valves and signals. Line identification, direction and references connect drawing to asset; it is not necessarily a physical layout.'],['طابق رقم الخط ونقطتي الربط والتدفق وإصدار المخطط. دوّن الاختلاف بدل افتراض أن رسمين متباينين يمثلان الحالة نفسها.','Match line number, endpoints, direction and drawing revision. Record discrepancies rather than assuming different drawings describe the same condition.']]
};
const phaseNotes={
 construction:['في الإنشاء يُراجع التوافق بين الرسم والسجل والمواصفة قبل طلب التوضيح. صغ التعارض بمرجع وإصدار واضحين؛ لا تعالج اختلافاً فعلياً دون مسار اعتماد.','Construction review checks drawings, records and specifications before clarification. Document discrepancies with revision and reference; do not resolve an actual deviation without authorization.'],
 commissioning:['في الكمشننك تُفصل النتيجة المتوقعة عن المسجلة، ثم يدوّن الفرق والدليل المطلوب والقبول وفق مرجع معتمد. مثال التطبيق تعليمي وليس إجراء تشغيل.','Commissioning separates expected and recorded results, documents differences and evidence, and assesses acceptance against approved references. The app example is educational, not an operating instruction.'],
 operation:['في التشغيل يُسجل الزمن والحالة والمتغيرات ثم يُفصل الملاحظة عن تفسيرها. التسليم الجيد يحدد ما نعرفه وما يلزم التحقق منه.','Operations records time, state and variables, then separates observations from interpretations. A good handover states what is known and what needs verification.']
};
const stepContext={
 management:[['قبل اتخاذ القرار، حدد نطاق المقارنة وأساسه ومتطلبات العقد.','Before deciding, identify scope, comparison basis and contract requirements.'],['طبّق المنهج على نفس الأساس لكل بديل؛ افصل الحساب عن الحكم المهني.','Apply the method on a consistent basis; separate calculation from professional judgment.'],['اجعل القرار قابلاً للتدقيق: سجل الأدلة والافتراضات والمسؤول والمتابعة.','Make the decision auditable: record evidence, assumptions, ownership and follow-up.']],
 tools:[['النتيجة تعتمد على تعريف المدخلات ووحداتها؛ صنّفها قبل الحساب.','A result depends on its input definitions and units; classify them before calculation.'],['أعد الحساب بطريقة مستقلة وقارن الناتج بالتطبيق على نفس المدخلات.','Calculate independently and compare the result with the app using the same inputs.'],['غيّر مدخلاً واحداً لفهم حساسية النتيجة، لا باعتباره قراراً معتمداً.','Vary one input to understand sensitivity, not as an authorized decision.']],
 equipment:[['ابدأ بتحديد نوع الاختبار والكمية التي يقيسها، واربطهما بوسم المعدة.','Identify the test and quantity it measures, and connect them with the asset tag.'],['قارن القيم على نفس الأساس والوحدة؛ التفسير يتطلب مرجع المعدة وظروف القياس.','Compare values on the same basis and unit; interpretation requires equipment reference and conditions.'],['وثق القراءة والمرجع وأي نقص في البيانات دون ادعاء قبول أو رفض غير مؤكد.','Record reading, reference and missing data without asserting unsupported acceptance or rejection.']],
 lessons:[['افهم القاعدة قبل استخدام المثال؛ اربط المصطلح بالوظيفة أو العملية التي يصفها.','Understand the rule before applying the example; connect the term to its function.'],['استخدم المثال لتطبيق القاعدة على حالة محددة، ثم تحقق من نتيجة التطبيق.','Apply the rule to a particular example, then verify the result.'],['استرجع القاعدة من الذاكرة وطبقها على مثال مختلف لاكتشاف نقاط الضعف.','Recall the rule and apply it to a different example to identify gaps.']],
 practice:[['حدّد المعطيات والوحدات وما يُطلب حسابه قبل اختيار الطريقة.','Identify givens, units and the required quantity before choosing a method.'],['قارن الحل والافتراضات مع الأدلة بدلاً من الاعتماد على النتيجة النهائية فقط.','Compare solution and assumptions with the evidence, not just the final result.'],['أعد الحل بدون تلميحات، وحدّد الخطأ المحتمل وما يلزم للتحقق.','Solve without hints, identifying likely errors and required verification.']],
 field:[['عرّف حالة المعدة والفترة وأساس القياس؛ التفسير يعتمد على هذه الشروط.','Define equipment state, time window and measurement basis; interpretation depends on these conditions.'],['اختبر فرضيتك على مثال اصطناعي وقارن النتائج قبل استخلاص استنتاج.','Test your hypothesis on a synthetic example and compare results before drawing a conclusion.'],['لا يمكن إثبات سبب العطل من بيانات ناقصة؛ دوّن ما رُصد وما يلزم جمعه.','Incomplete evidence cannot establish a fault cause; record what was observed and what remains needed.']],
 library:[['حدد الكمية المطلوبة والمعطيات والوحدات لتختار العملية المناسبة.','Identify required quantity, givens and units to choose the operation.'],['حل المسألة ثم افحص الوحدات ومعقولية النتيجة بدلاً من حفظ العدد فقط.','Solve and check units and plausibility rather than memorizing a number.'],['طبّق الفكرة على قيمة مختلفة لتمييز العلاقة الرياضية العامة عن المثال.','Apply the idea to a different value to distinguish the general relationship from the example.']]
};
export function nodeLearning(m,index){
 if(!Number.isInteger(index)||index<0||index>m.steps.length)return null;
 const isCheck=index===m.steps.length,branch=m.id.split('-').slice(-1)[0],phase=m.id.split('-')[0];
 const topic=referencesFor(m.id);
 const specialized=m.group==='engineering'&&engineeringReading[branch];
 let picks=isCheck?topic:(specialized?specialized[index]?.map(k=>refs[k])||topic:topic);
 // A routed practice, specific apparatus, or calculator is also relevant.
 const route=m.steps[index]?.route||'';
 const [name,a,b]=route.split('/');
 const linked=name==='roadmap'?a:name==='lesson'?'lesson-'+a:name==='lab'?'practice-'+a:name==='library'?'note-'+a:name==='management'&&a==='tools'?'tool-'+b:'';
 const extra=linked?referencesFor(linked):[];
 const sources=[...new Map([...picks,...extra,...topic].map(r=>[r.url,r])).values()].slice(0,3);
 const notes=!isCheck&&(m.advanced||m.constructionGuide||m.pmsStudy||m.turbineStudy||m.generatorStudy||m.managementStudy)&&m.steps[index]?.detail?m.steps[index].detail:isCheck?['هذا التحقق يقيس استرجاع الفكرة وتطبيقها على مثال جديد؛ راجع الشرح والمراجع قبل الإجابة إن احتجت.','This check tests recall and application to a new example; review the explanation and sources before answering if needed.']:
  m.group==='engineering'?(conceptNotes[branch]?.[index]||phaseNotes[phase]):stepContext[m.group]?.[Math.min(index,2)];
 return {notes:notes||stepContext.lessons[0],sources,route,isCheck};
}
