import {pathList} from './phases.mjs';
import {keyOf} from './management-data.mjs';
// Training prompts only. The public catalogue contains no copies, source identifiers or site settings.
export const notes=[];
function card(id,branch,phase,related,ar,en,field,source,question,prompt,answer,why){
 const route=pathList.find(s=>s.branch.id===branch&&s.phase.id===phase);
 notes.push({id,branch,route,related,name:[ar,en],source:[field,source],question:[question,prompt],answer:[answer,why]});
}
card('events','relay','operation','warranty','الإنذار الأول وسجل الفصل','First alarm & trip record','تدريب فني الكهرباء · سجل أحداث الريليه','Electrical training · relay events',
 'ظهر إنذار مراقبة دائرة الفصل وحدث فصل للقاطع في سجلين مختلفين. أيهما يثبت سبب التوقف؟','A trip supervision alarm and a breaker trip appear in different logs. Which establishes the cause?',
 'ابدأ بمصدر كل حدث وتزامن الساعتين ووصف وظيفة الريليه. ميّز تنبيه المراقبة عن إشارة عمل الحماية، ثم طابق سجل العطل وتقرير التحقيق. تتابع الزمن وحده لا يثبت السببية.',
 'Check sources, clock alignment and relay function. Distinguish a supervision alert from a protection operation, then reconcile the fault record with the investigation. Sequence alone cannot prove cause.');
card('reserve','pms','operation','risk','الاحتياطي عند فقد وحدة توليد','Reserve after a generator loss','دليل إدارة القدرة · المخطط الأحادي','PMS study guide · single-line diagram',
 'مجموعة وحدات لديها احتياطي مسجّل 6 MW وخسارة افتراضية 8 MW. ماذا تعني المقارنة؟','A fictional group has 6 MW of recorded reserve against an 8 MW loss. What follows?',
 'الفارق الحسابي 2 MW. راجع زمن القياس والوحدات المتصلة وحدود الاستجابة ومصدر حالة القواطع. لا تحدد هذه الأرقام وحدها استجابة المنظومة أو الأحمال المتأثرة.',
 'The arithmetic difference is 2 MW. Check the timestamp, connected units, response limits and source of breaker states. These totals cannot predict the actual system response or affected loads.');
card('status','pms','commissioning','punch','الحالة المؤكدة والحالة المستبدلة','Reported vs substituted status','دليل إدارة القدرة · عرض الحالات','PMS guide · indication quality',
 'رمز قاطع مغلق على الشاشة يحمل علامة قيمة بديلة. هل يكفي لإقفال اختبار الاستجابة؟','A closed symbol on a display is marked as a substituted value. Does this close a feedback test?',
 'سجّل مصدر الإشارة وجودتها وتوقيتها كما ظهرت في التقرير. ابحث عن دليل مستقل للحالة الفعلية في سجل الاختبار المعتمد وافصل الأمر عن دليل الاستجابة.',
 'Record the source, quality flag and timestamp as shown. Look for independent confirmation in the approved test record. A command and actual feedback are separate evidence.');
card('insulation','lab','commissioning','quality','قراءة تقرير مقاومة العزل','Reading an insulation record','نموذج اختبار مقاومة العزل','Insulation test data sheet',
 'نتيجتان بوحدة MΩ بلا درجة حرارة أو رطوبة لإحداهما. هل يمكن وصف الفرق كتدهور مؤكد؟','Two results use MΩ but one has no temperature or humidity. Is deterioration established?',
 'أثبت ظروف القياس ومدة الاختبار ومرجع الجهاز ونقطة القياس. سجّل البيانات المفقودة ثم راجع قابلية المقارنة حسب المرجع المعتمد. لا تقدّر قيماً مفقودة.',
 'Check ambient conditions, duration, instrument reference and test point. Flag missing evidence and verify comparability against the applicable method. Never invent missing conditions.');
card('spares','power','construction','rfq','قطع غيار لوحات المحركات','Motor control spares','جدول قطع الغيار · أساس التصميم','Spares schedule · design basis',
 'صفّان لهما نفس وصف الوحدة القابلة للسحب، لكن قائمة المواصفات مختلفة. هل تجمع الكميات؟','Two withdrawable modules share a name but differ in specification. Can their quantities be merged?',
 'كوّن مفتاح مطابقة من نوع الوحدة ووظيفتها والبيانات المقننة ومرجع التوافق، ثم اجمع المتطابق فقط. افصل الكمية المركبة عن المخزون والاحتياج المطلوب.',
 'Match module type, function, ratings and compatibility reference before totaling like items. Keep installed quantity, stock and required spares separate.');
card('handoff','power','operation','minutes','تسليم الوردية وتأكيد الرسالة','Shift log & read-back','تدريب التشغيل · سجل الاتصالات','Operator training · communications log',
 'كتب المستلم «تمّ» في سجل الوردية. هل يقصد تلقي الرسالة أم إنجاز الإجراء؟','A shift log says “done.” Was the message acknowledged or the task completed?',
 'اكتب وقت البلاغ والدور المرسل والمستلم ومحتوى الرسالة كما فُهم وتأكيده، ثم سجّل التنفيذ ودليله في خانة مستقلة. أبقِ المعلّق واضحاً للوردية التالية.',
 'Record time, roles, the message as read back and its confirmation. Capture completion and evidence separately. Highlight outstanding items for the incoming shift.');
card('tags','instruments','construction','documents','تتبّع الوسم بين الرسم والقائمة','Tracing instrument identifiers','دليل ترقيم الأجهزة · قائمة الأجهزة','Numbering guide · instrument index',
 'يتفق وصف جهازي قياس ويختلف الرمز النهائي. كيف توثّق المطابقة؟','Two instruments have identical descriptions but different suffixes. How do you reconcile them?',
 'راجع مفتاح الترقيم وإصدار الرسم وقائمة الأجهزة. احتفظ بالسطرين، واربط كل سطر بوظيفته ومرجعه. ارفع استفساراً إذا تعذر حسم الفرق.',
 'Check the numbering legend, drawing revision and instrument index. Retain both entries and map their functions and references. Raise a query if unresolved.');
card('detectors','loops','commissioning','quality','تدقيق حلقة كشف الحريق','Detector loop reconciliation','قوائم الكواشف ومفهوم الكشف','Detector schedules & design concept',
 'عنوان نقطة متطابق في سجلين، أحدهما لكاشف دخان والآخر لنقطة نداء يدوية. ما الفجوة؟','One point address appears as a smoke detector and a manual call point. What is missing?',
 'تحقق من اسم الحلقة ونوع الجهاز ومعرّفه وإصدار القائمة في سجلي الاختبار. العنوان وحده لا يثبت التطابق عبر حلقات مختلفة. ارفع الفرق كمسألة توثيق.',
 'Compare loop identity, device class, identifier and revision across records. An address alone cannot match points on different loops. Log the documentation gap.');
card('matrix','controls','commissioning','hse','قراءة مصفوفة السبب والأثر','Reading cause & effect','مصفوفات الإيقاف والكشف','Shutdown & detection matrices',
 'في جدول تدريبي يوجد صف إنذار وعمود أثر وعلامة بينهما. ما الذي تثبته العلامة؟','A training matrix contains an alarm row, an effect column and a mark. What does the mark establish?',
 'حدّد اتجاه الصفوف والأعمدة من المفتاح واقرأ الملاحظات المرتبطة بالعلامة. المصفوفة تصف العلاقة التصميمية. إثبات الاستجابة يحتاج سجل اختبار مستقل مطابق للإصدار.',
 'Read row and column direction, symbol legend and relevant notes. The matrix states a design relationship. Evidence of actual response requires a separate test record for the same revision.');
card('position','valves','commissioning','punch','أمر الصمام وموضعه','Valve demand & position','دليل رموز الأنابيب وفلسفة التحكم','P&ID legend · control philosophy',
 'يظهر طلب فتح 60% في السجل، وحقل الموضع فارغ. أي قيمة تُنقل إلى تقرير الاستلام؟','The log shows a 60% demand and a blank position field. What belongs in the handover record?',
 'انقل 60% إلى خانة الطلب فقط. اترك الموضع غير موثّق حتى يتوفر مصدر التغذية الراجعة وتعريف تدريج الإشارة واتجاهها. لا تستنتج وضع الفشل من الطلب.',
 'Record 60% as demand only. Leave position unverified until feedback and the scaling direction are documented. Demand cannot establish the fail position.');
card('aux','pumps','construction','scope','حدود منظومة زيت التزييت','Lubrication system boundary','فهرس مخططات الأنظمة المساعدة','Auxiliary drawing index',
 'رسم المضخّة ينتهي بسهم إلى ورقة أخرى. كيف تحدد إن كان المبرّد ضمن حزمة التوريد؟','A pump drawing ends at an off-sheet arrow. Is the cooler within the package?',
 'تتبّع مرجع الاستمرار في ورقة المنظومة التالية ثم طابق قائمة المعدات مع حدود التوريد في العقد. وجود توصيل على الرسم لا يحدد الطرف المسؤول عن التوريد.',
 'Follow the continuation reference to the next system drawing. Reconcile the equipment list with the contractual boundary. A line connection alone does not allocate supply responsibility.');
card('unloader','compressors','operation','warranty','التحكم في تحميل الضاغط','Compressor loading control','فلسفة الضاغط · سجل الأعطال','Compressor philosophy · failure record',
 'سُجّل تغيّر طلب التحميل من دون ملاحظة تغيّر في السعة. هل تعطل جهاز رفع الحمل؟','A load demand changed without a visible capacity change. Has the unloader failed?',
 'افصل طلب المتحكّم عن تغذية موضع المشغّل وقياس السعة. طابقها زمنياً ضمن نمط التشغيل الموثق وسجّل الحلقات غير المثبتة قبل إسناد السبب.',
 'Distinguish controller demand, actuator feedback and capacity measurement. Align them in time with the recorded operating mode. Flag missing links before assigning a cause.');
card('air','compressors','commissioning','scope','قبول خدمة الهواء المؤقت','Temporary air acceptance','بيانات الضاغط والمجفف · نموذج الربط','Compressor & dryer data · tie-in scope',
 'يوجد سجل ساعات تشغيل وضغط تسليم، بينما بند الخدمة يتطلب إثبات جودة الهواء أيضاً. هل اكتمل ملف القياس؟','Run hours and delivery pressure are recorded. The scope also requires air quality evidence. Is the record complete?',
 'افصل زمن الخدمة عن مطابقة الهواء عند نقطة التسليم. طابق مرجع الجودة وقياس نقطة الندى عند الضغط إذا طلبهما النطاق. سجّل أي فجوة قبل تقييم البند المالي.',
 'Separate service duration from air quality at the agreed boundary. Check the quality reference and pressure dew point evidence when specified. Record gaps before valuation.');
card('turbine','turbines','operation','risk','تمييز السرعة والحمل ودرجة الحرارة','Speed, load and temperature','تدريب غرفة السيطرة · التحكم بالتوربين','Control room training · turbine controls',
 'ظهر تغيّر في حمل المولد ومتوسط حرارة العادم. هل يمكن استنتاج أن متحكّم السرعة هو السبب؟','Generator load and average exhaust temperature changed. Does that implicate speed control?',
 'رتّب على محور زمني موحّد نمط التشغيل والطلب والحمل والسرعة وقياسات الحرارة المتاحة. فرّق بين المتوسط والتفاوت بين الحساسات. اذكر ما ينقص قبل طرح تفسير.',
 'Align mode, demand, output, speed and available temperature readings on one timeline. Separate average from spread among sensors. Identify missing evidence before attributing cause.');
card('vibration','turbines','commissioning','quality','مراجعة قناة الاهتزاز','Vibration channel review','دليل القياس · قائمة القنوات','Transducer guide · channel list',
 'تقرير يذكر إزاحة وآخر سرعة اهتزاز. هل يمكن ترتيب القيم رقمياً لتحديد الأكبر؟','One report lists displacement, another vibration velocity. Can you rank the numbers directly?',
 'طابق نوع القياس ووحدته وموضع الحساس واتجاهه وطريقة تلخيص القراءة. وثّق كل نوع على حدة وارجع إلى مرجع القناة قبل المقارنة.',
 'Match quantity, unit, sensor position, orientation and measurement convention. Keep different quantities separate and check the channel reference before comparing.');
card('lines','piping','construction','documents','استمرار خط الغاز بين الأوراق','Process line continuations','مخطط الأنابيب والأجهزة · دليل الرموز','Process P&ID · symbol legend',
 'يخرج خط من ورقة ويدخل خط آخر بورقة تالية. هل يكفي تشابه اتجاه السهم؟','A line leaves one sheet and a line enters another. Is arrow direction sufficient?',
 'طابق مرجع الاستمرار ووصف الخدمة ومعرّف الخط وإصدار الورقتين. قارِن حدود الحزمة. إذا بقي الرابط غامضاً سجّله كاستفسار ولا تستنتج التوصيل.',
 'Match the continuation reference, service, line identifier and both revisions. Check package boundaries. Log any remaining ambiguity as a query instead of inferring a connection.');
card('coolers','compressors','construction','subcontract','المبرّد البيني والمبرّد النهائي','Intercooler and aftercooler','محاكاة قراءة مخطط الضاغط','Compressor drawing exercise',
 'يوجد مبرّدان في مخطط ضاغط ذي مرحلتين. كيف تعرف أيّهما يخص تسليم الغاز للمرحلة التالية وأيّهما يأتي بعد الضغط النهائي؟','A two-stage compressor drawing shows two coolers. Which serves the next stage and which follows the final compression step?',
 'اتبع مسار المائع من مخرج كل مرحلة على مخطط التدريب. المبرّد البيني يقع بين المرحلتين، أما النهائي فيقع بعد الثانية. دوّن حدود كل حزمة من قائمة التوريد وتحقّق من مسؤولية الملحقات قبل اعتماد الكميات.',
 'Trace the fluid path from each stage outlet in the training drawing. The intercooler is between stages. The aftercooler follows the second stage. Record supply boundaries and accessory responsibility before accepting quantities.');
card('signals','instruments','commissioning','documents','إشارة قياس أم حالة مفتاح؟','Measurement or switch state?','محاكاة قراءة رموز أجهزة القياس','Instrument symbol exercise',
 'يظهر في الرسم PT وPSH للخدمة نفسها. هل تضع لكل منهما رقماً بوحدة الضغط في قائمة الإشارات؟','A drawing shows PT and PSH for the same service. Should both entries carry a continuously measured pressure?',
 'في مفتاح هذا المثال يمثّل PT مرسل قياس الضغط وPSH مفتاح ضغط عالٍ. افصل قيمة القياس عن حالة المفتاح. تحقّق من نوع قناة كل إشارة في قائمة الإدخال والإخراج وسجّل الاختلاف إن وجد.',
 'In this example legend PT is a pressure transmitter and PSH a high pressure switch. Distinguish a measured value from a switch state. Verify channel type in the I/O list and log any discrepancy.');
export const findNote=id=>notes.find(n=>n.id===id);
export const noteAsk=n=>'ask/'+n.route.area+'/'+n.route.variant+'/note-'+n.id;
export function searchNotes(q){
 const words=keyOf(q).split(/\s+/);
 return notes.filter(n=>{
  const index=keyOf([...n.name,...n.source,...n.question,...n.route.branch.name,...n.route.dept.name].join(' '));
  return words.every(w=>index.includes(w));
 });
}
