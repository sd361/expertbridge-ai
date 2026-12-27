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

export function referencesFor(id){return Object.hasOwn(mapping,id)?mapping[id].map(key=>refs[key]):[]}
export function referenceCoverage(catalog){return {topics:catalog.length,covered:catalog.filter(m=>referencesFor(m.id).length>0).length,sources:new Set(catalog.flatMap(m=>referencesFor(m.id).map(r=>r.url))).size}}
