// Stable project paths are separate from the six existing exercise and mentor categories.
export const phases=[
 {id:'construction',name:['الإنشاء','Construction'],focus:['مراجعة الرسومات وسجلات التركيب','Drawings and installation records']},
 {id:'commissioning',name:['التشغيل التجريبي','Commissioning'],focus:['مراجعة الاختبارات قبل التسليم','Test records and handover']},
 {id:'operation',name:['التشغيل','Operation'],focus:['قراءة الأحداث وتسليم الوردية','Operating logs and handover']}
];
export const departments=[
 {id:'electrical',name:['الكهرباء','Electrical'],icon:'bolt'},
 {id:'instrumentation',name:['أجهزة القياس والتحكّم','Instrumentation'],icon:'gauge'},
 {id:'mechanical',name:['الميكانيك','Mechanical'],icon:'gear'}
];
const branch=(id,ar,en,area,icon,keywords='')=>({id,name:[ar,en],area,icon,keywords});
export const branches={
 electrical:[
  branch('relay','ريليات الحماية','Protection relays','protection','relay','ريلي ريليه رلي حماية ريلاي CT VT trip relay'),
  branch('pms','نظام إدارة القدرة','PMS','logic','pms','SCADA HMI ادارة الطاقة بي ام اس قاطع'),
  branch('lab','مختبر فحص المعدات الكهربائية','Electrical test lab','protection','tester','المختبر فحوصات فحص عزل test lab ميكر ميجر قاطع قواطع بريكر محولة تيار محول محركات محرك موتور كهربائي كابل كيبل كابلات قدرة باور vcb circuit breaker cable transformer motor current power CT'),
  branch('power','القوى الكهربائية','Power','power','tower','باور البور SLD جهد محطات توليد switchgear سويج غير busbar مولد')
 ],
 instrumentation:[
  branch('instruments','أجهزة القياس والمعايرة','Instruments & calibration','loop','gauge','instrument transmitter PT HART calibration انسترومنت انسارومنت ضغط'),
  branch('loops','التوصيلات وفحص الحلقات','Wiring & loop checks','commission','cable','JB 4-20 mA مارشلنغ loops marshalling لوب جك'),
  branch('controls','أنظمة التحكّم','DCS & PLC','logic','pms','permissive interlock سماح انترلوك logic ICSS PID'),
  branch('valves','صمامات التحكّم','Control valves','loop','valve','positioner CV فالف valve')
 ],
 mechanical:[
  branch('pumps','المضخات','Pumps','pump','pump','فرق ضغط pump مضخة'),
  branch('compressors','الضواغط','Compressors','pump','gear','compressor كمبريسر ضاغط اهتزاز'),
  branch('turbines','التوربينات الغازية','Gas turbines','power','rotor','GT GTPP turbine توربين تورباين'),
  branch('piping','الأنابيب والصمامات','Piping & valves','pump','valve','line P&ID valve piping انابيب صمام')
 ]
};

// Each entry is a fictional reading exercise. The two choices are claims about
// the displayed records only. Never infer an operating procedure or a pass limit.
function item(ar,en,source,record,question,questionEn,yes,yesEn,no,noEn,why,whyEn){
 return {summary:[ar,en],source,record,question:[question,questionEn],yes:[yes,yesEn],no:[no,noEn],why:[why,whyEn]};
}
const cases={
 relay:[
 item('طابق الريليه مع مخطط الحماية ونسبة CT.','Match a relay to the protection drawing and CT ratio.','Protection drawing / Tag list','DWG · R12 / CT 400:5    |    TAG · R12 / CT 400:1',
 'شنو الاختلاف بين السجلّين؟','Where do the records disagree?','التيار الثانوي المسجّل','The listed secondary current','رقم الريليه','The relay ID','الريليه R12 في السجلّين. الثانوي مذكور مرة 5 ومرة 1. يلزم توثيق الاختلاف قبل اعتماد البيانات.','Both refer to R12. The secondary is listed as 5 and 1. Flag the discrepancy for review.'),
 item('قارن سجل الاستجابة بنموذج اختبار الريليه.','Compare a relay test entry with its event record.','Test record / Event log','TEST · R12 · 14:02:10.100    |    EVENT · R12 · 14:02:10.160',
 'كم فرق الوقت في سجلّين لهما نفس الساعة؟','What is the interval on this shared clock?','60 ملي ثانية','60 milliseconds','600 ملي ثانية','600 milliseconds','الفرق 160 ناقص 100 يساوي 60 ملي ثانية. نحتاج مرجع الاختبار للحكم على النتيجة.','160 minus 100 is 60 ms. Assessing the result requires the applicable test reference.'),
 item('رتّب أحداث الحماية قبل كتابة تقرير الفصل.','Order protection events for a trip report.','Sequence of events','12:10:03.120 · RELAY TRIP    |    12:10:03.165 · CB OPEN',
 'أي إشارة ظهرت أولاً بالسجل الموحّد؟','Which entry appeared first in the common log?','إشارة الفصل من الريليه','Relay trip','إشارة القاطع مفتوح','Breaker open indication','ظهرت إشارة الريليه أولاً بفارق 45 ملي ثانية. التسلسل وحده ما يثبت سبب العطل.','The relay entry comes first by 45 ms. Event order alone does not prove the cause.')
 ],
 pms:[
 item('راجع ربط إشارات القاطع بين اللوحة والـPMS.','Check breaker point tags against the PMS register.','PMS I/O list / Panel schedule','PMS · CB12 / DI-08    |    PANEL · CB12 / DI-18',
 'أي حقل يحتاج مراجعة بالوثائق؟','Which field needs a document review?','رقم قناة الإدخال','Input channel number','معرّف القاطع','Breaker tag','المعرّف CB12 متطابق. القناة DI-08 تختلف عن DI-18، فلا نختار إحداهما بلا مرجع.','Both identify CB12. DI-08 and DI-18 differ. Check the approved record before choosing either.'),
 item('ميّز بين أمر الغلق وإشارة وضع القاطع.','Distinguish the close command from position feedback.','PMS simulation','REQ = 1    |    PERM = 1    |    CMD = 1    |    CLOSED FB = 0',
 'هل أكّدت إشارة الوضع الغلق في هذه اللقطة؟','Does the feedback confirm closure in this snapshot?','لا، الأمر موجود والتأكيد غائب','No, a command is present but confirmation is absent','نعم، وجود الأمر يكفي','Yes, the command alone confirms it','الأمر مسجّل، وإشارة الغلق تساوي صفر. نحتاج توقيت الإشارتين وسجل الأحداث لفهم الفرق.','The command is recorded and closed feedback is zero. Compare timestamps and events to investigate.'),
 item('حلّل إنذار PMS وسجل الاستجابة أثناء الوردية.','Review a PMS alarm against the shift log.','PMS event history','08:15:10 · CLOSE REQ    |    08:15:12 · TIMEOUT    |    08:15:14 · CLOSED FB',
 'شنو اللي صار بعد إنذار التأخير؟','Which event followed the timeout?','ظهر تأكيد الغلق بعد ثانيتين','Closed feedback appeared two seconds later','لم تسجّل إشارة غلق','No closed feedback was recorded','تظهر الإشارة عند الثانية 14 والإنذار عند 12. هذا يصف ترتيب التسجيل دون تحديد سبب التأخير.','Feedback is logged at second 14 and the alarm at 12. The cause of the delay is still unknown.')
 ],
 lab:[
 item('راجع بيانات الاستلام وافتح سجلّاً لكل معدّة.','Check delivery IDs and open an equipment record.','Nameplate / Delivery record','PLATE · SN 4812    |    DELIVERY · SN 4821',
 'هل يصح ربط شهادة الاستلام بهذا الرقم مباشرة؟','Do the serial numbers match?','لا، الرقمان مختلفان','No, the numbers differ','نعم، أول رقمين متطابقان','Yes, the first two digits match','4812 و4821 رقمان مختلفان. راجع هوية المعدّة قبل نسبة أي قراءة إلها.','4812 and 4821 differ. Resolve the equipment identity before attributing readings.'),
 item('اختر المعدّة ووثّق نتائج الاختبار ومرجعها.','Select equipment and record results with their reference.','Test register','REPORT · REV B    |    TEST VALUE · 42    |    UNIT · —',
 'ما المعلومة الناقصة في خانة القياس؟','What is missing from the measurement?','وحدة القياس','The unit','رقم مراجعة التقرير','The report revision','الرقم 42 بلا وحدة لا يكفي للمقارنة. المراجعة B موجودة في رأس التقرير.','42 has no unit and cannot be compared yet. The report already identifies revision B.'),
 item('قارن تقارير الفحص السابقة حسب المعدّة.','Compare earlier records for the same equipment.','Inspection history','LOG 1 · M-08 / 0.8 GΩ    |    LOG 2 · M-08 / 800 MΩ',
 'هل القيمتان متساويتان بعد توحيد الوحدة؟','Are the values equal in the same unit?','نعم، القيمتان متساويتان','Yes, the values are equal','الثانية أكبر بألف مرة','The second is a thousand times greater','0.8 جيجا أوم تساوي 800 ميجا أوم. تقييم الحالة يحتاج ظروف القياس وحدود المرجع.','0.8 GΩ equals 800 MΩ. A condition assessment also requires comparable conditions and acceptance criteria.')
 ],
 power:[
 item('تتبّع المغذّي على المخطط الأحادي وجدول الكابلات.','Trace a feeder on the single-line diagram and cable schedule.','SLD / Cable schedule','SLD · F03 → MCC-2    |    CABLE · F03 → MCC-3',
 'شنو الاختلاف بين المخطط وجدول الكابل؟','What differs between the two records?','وجهة المغذّي','Feeder destination','رقم المغذّي','Feeder number','كلاهما F03، لكن الوجهة مذكورة MCC-2 في المخطط وMCC-3 في الجدول.','F03 is the same. The drawing lists MCC-2 and the schedule lists MCC-3.'),
 item('قارن وحدات الجهد في ملف تسليم السويچگير.','Check voltage units in a switchgear handover file.','Switchgear register','SLD · 6.6 kV    |    DATA SHEET · 6600 V',
 'هل الرقمان يعبّران عن نفس الجهد؟','Do the two values represent the same voltage?','نعم، بعد تحويل الوحدات','Yes, after conversion','لا، الجهد مختلف','No, they differ','6.6 مضروبة بألف تساوي 6600. تطابق هذا الحقل وحده لا يكفي لقبول المعدّة.','6.6 multiplied by 1,000 gives 6,600. This field alone does not establish acceptance.'),
 item('احسب طاقة الوردية من سجل أحمال المولّد.','Calculate energy from a generator load log.','Generation log','07:00–09:00 · 20 MW    |    09:00–10:00 · 35 MW',
 'كم الطاقة المولّدة خلال الساعات الثلاث؟','How much energy was generated over three hours?','75 ميغاواط ساعة','75 MWh','55 ميغاواط ساعة','55 MWh','الحمل الأول دام ساعتين والثاني ساعة. الطاقة تساوي 20 × 2 + 35 × 1.','The first load lasted two hours and the next one hour. Energy is 20 × 2 + 35 × 1 MWh.')
 ],
 instruments:[
 item('طابق مدى الترنسمتر مع ورقة البيانات.','Check transmitter range against the data sheet.','Instrument data sheet / Tag','DATA · PT-11 / 0–16 bar    |    TAG · PT-11 / 0–10 bar',
 'أي حد من المدى مختلف؟','Which range limit differs?','الحد الأعلى','Upper limit','الحد الأدنى','Lower limit','البداية صفر في الاثنين. النهاية 16 في ورقة البيانات و10 على البطاقة.','Both start at zero. The upper limits are 16 and 10.'),
 item('راجع نقاط المعايرة لإشارة 4–20 mA.','Review a 4–20 mA calibration record.','Linear scaling','4–20 mA ↔ 0–10 bar    |    SIGNAL · 12 mA',
 'كم القيمة النظرية عند منتصف الإشارة الخطية؟','What is the midpoint value on this linear scale?','5 بار','5 bar','6 بار','6 bar','النسبة تساوي (12 − 4) ÷ (20 − 4)، أي النصف.','The fraction (12 − 4) ÷ (20 − 4) equals one half.'),
 item('قارن قراءة الحقل بقراءة شاشة المشغّل.','Compare a local indication with the operator display.','Shift snapshot','LOCAL · 6.4 bar    |    HMI · 6.1 bar',
 'كم فرق القراءتين المطلق؟','What is the absolute difference?','0.3 بار','0.3 bar','0.03 بار','0.03 bar','الفرق 0.3 بار. قبل تفسيره راجع الوقت والوحدة ودقة المصدرين.','The difference is 0.3 bar. Compare time, unit and accuracy before interpreting it.')
 ],
 loops:[
 item('تتبّع الربط من الجهاز إلى الـJB والمارشالينغ.','Trace tags through the junction box and marshalling cabinet.','Loop diagram / JB schedule','LOOP · PT-7 / JB-03 / T12    |    SCHEDULE · PT-7 / JB-03 / T21',
 'وين الاختلاف في المسار المكتوب؟','Which part of the recorded path differs?','طرف الربط','Terminal','صندوق الربط','Junction box','الصندوق JB-03 في السجلين. الطرف T12 يقابله T21، فلا تستنتج الطرف الصحيح من دون الرسم المعتمد.','Both show JB-03. The terminal references T12 and T21 require reconciliation against the approved drawing.'),
 item('قارن مستند الـLoop Check بقناة الإدخال.','Match the loop check sheet to the input register.','Loop check / I/O map','SHEET · LT-08 → AI-14    |    MAP · LT-08 → AI-14',
 'هل معرّف الجهاز والقناة متطابقان؟','Do the instrument and channel identifiers match?','نعم، الاثنان متطابقان','Yes, both match','لا، القناة مختلفة','No, the channel differs','المعرّف LT-08 والقناة AI-14 مذكوران في السجلين. هذا تطابق وثائق فقط.','Both list LT-08 and AI-14. This confirms a match between the two documents only.'),
 item('قارن أوقات تحديث الإشارات على الشاشة.','Compare instrument update timestamps.','Signal history','PT-4 · 10:05:12    |    PT-7 · 10:02:12    |    NOW · 10:05:12',
 'أي قراءة أقدم حسب الوقت المعروض؟','Which reading has an older timestamp?','PT-7','PT-7','PT-4','PT-4','آخر تحديث لـPT-7 يسبق وقت الشاشة بثلاث دقائق. السجل ما يحدد السبب.','PT-7 was updated three minutes before the displayed time. The log does not explain why.')
 ],
 controls:[
 item('راجع مطابقة نقاط PLC وDCS مع قائمة الإشارات.','Match PLC and DCS points to the I/O schedule.','I/O register / Cabinet','REGISTER · RUN / DI-02    |    CABINET · RUN / DO-02',
 'هل نوع القناة مكتوب بنفس الشكل؟','Are the channel types the same?','لا، DI تختلف عن DO','No, DI differs from DO','نعم لأن رقم القناة 02','Yes, because both numbers are 02','اشتراك القناتين بالرقم 02 ما يعني تطابق الاتجاه. الأولى إدخال رقمي والثانية إخراج رقمي.','The index 02 matches, but DI is a digital input and DO is a digital output.'),
 item('فسّر شرط السماح من جدول المنطق الافتراضي.','Read a permissive from a simulated logic table.','Logic simulation','PERM = A AND B    |    A = 1    |    B = 0',
 'ما القيمة المنطقية لـPERM في المثال؟','What is PERM in this simulated case?','صفر','Zero','واحد','One','بوابة AND تحتاج أن يكون المدخلان 1. هنا B يساوي صفر.','AND requires both inputs to be 1. B is zero.'),
 item('افصل طلب التشغيل عن الأمر والتغذية الراجعة.','Separate a request from command and feedback.','DCS snapshot','REQ = 1    |    CMD = 0    |    RUN FB = 0',
 'شنو اللي تثبته اللقطة؟','What does the snapshot show?','يوجد طلب ولا يظهر أمر تشغيل','The request is present and the command is absent','الأمر موجود والاستجابة متأخرة','The command is present and feedback is delayed','REQ يساوي 1، بينما CMD وFB يساويان صفر. السبب يحتاج بيانات إضافية.','REQ is 1 while both CMD and FB are 0. The cause requires more information.')
 ],
 valves:[
 item('راجع رقم الصمام والـPositioner في قائمة الأجهزة.','Compare valve and positioner tags in the instrument list.','Valve index / Positioner record','INDEX · FV-21    |    POSITIONER FOR · FV-12',
 'هل يشير السجلّان إلى الصمام نفسه؟','Do the records identify the same valve?','لا، الرقم مختلف','No, the numbers differ','نعم، الحروف تكفي','Yes, the letters are sufficient','FV-21 وFV-12 معرّفان مختلفان. يلزم الرجوع لقائمة الأجهزة قبل ربط الوثيقتين.','FV-21 and FV-12 are distinct tags. Verify the index before associating these records.'),
 item('قارن طلب الفتح بموضع الصمام المسجّل.','Compare a travel request with recorded position.','Simulated travel record','REQUEST · 60%    |    POSITION · 56%',
 'كم الفرق بالنقاط المئوية؟','What is the gap in percentage points?','4 نقاط','4 points','6 نقاط','6 points','60 ناقص 56 يساوي 4 نقاط مئوية. السجل لا يبيّن زمن الاستقرار أو حد القبول.','60 minus 56 is four percentage points. The record provides no settling time or acceptance limit.'),
 item('تتبّع تغيّر موضع الصمام في سجل الوردية.','Track valve position over a shift.','Position trend','09:00 · 40%    |    09:05 · 52%    |    09:10 · 40%',
 'هل اختلف الموضع الأخير عن الأول؟','Does the final position differ from the initial one?','لا، رجع إلى 40%','No, it returned to 40%','نعم، انتهى عند 52%','Yes, it ended at 52%','القيمة الوسطى 52%، والبداية والنهاية 40%. ثلاث نقاط ما تكفي لتشخيص تذبذب مستمر.','The middle value is 52%. Start and end are 40%. Three points do not establish persistent oscillation.')
 ],
 pumps:[
 item('راجع أرقام المضخة والمحرك في سجل المحاذاة.','Check pump and motor tags on an alignment record.','Layout / Alignment sheet','LAYOUT · P-1A / M-1A    |    RECORD · P-1A / M-1B',
 'أي معدّة تغيّر رقمها؟','Which equipment tag changed?','المحرك','Motor','المضخة','Pump','المضخة P-1A في السجلّين، والمحرك انتقل من M-1A إلى M-1B.','Both show pump P-1A. The motor references are M-1A and M-1B.'),
 item('اقرأ ضغط السحب والطرد في سجل التجربة.','Review suction and discharge readings in a test log.','Pump test log','SUCTION · 1.5 bar    |    DISCHARGE · 6.0 bar',
 'كم فرق الضغط بين الطرد والسحب؟','What is discharge pressure minus suction pressure?','4.5 بار','4.5 bar','7.5 بار','7.5 bar','للضغطين نفس الأساس. اطرح 1.5 من 6 فيكون الفرق 4.5 بار.','Both pressures use the same reference. Subtract 1.5 from 6 to obtain 4.5 bar.'),
 item('قارن فرق الضغط بين ورديتين.','Compare pressure rise across two shifts.','Shift reports','SHIFT A · 2 → 8 bar    |    SHIFT B · 2 → 7 bar',
 'شلون تغيّر فرق الضغط؟','How did pressure rise change?','انخفض بمقدار بار واحد','It decreased by one bar','بقي ثابتاً','It stayed constant','الفرق الأول 6 والثاني 5 بار. التغيّر وحده لا يحدد حالة المضخة.','The rise changed from 6 to 5 bar. This alone cannot establish pump condition.')
 ],
 compressors:[
 item('طابق أرقام مراحل الضاغط مع مخطط الأنابيب.','Match compressor stage labels to the piping diagram.','P&ID / Line list','P&ID · K-1 / STAGE 2    |    LINE LIST · K-1 / STAGE 1',
 'شنو الحقل اللي يختلف؟','Which field differs?','مرحلة الضغط','Compression stage','رقم الضاغط','Compressor tag','الضاغط K-1 نفسه، لكن المخطط يذكر المرحلة الثانية والجدول يذكر الأولى.','The compressor is K-1 in both. The diagram lists stage 2 and the line list stage 1.'),
 item('راجع وحدات الاهتزاز في سجل التجربة.','Review vibration units in the trial record.','Vibration register','DE · 2.1 mm/s RMS    |    NDE · 2.1 µm peak',
 'هل تشابه الرقم يكفي حتى نعدّ القراءتين متساويتين؟','Does the same number imply equivalent readings?','لا، الوحدة ونوع القياس مختلفان','No, the units and measurement types differ','نعم لأن الرقم 2.1 في الاثنين','Yes, both numbers are 2.1','السرعة المسجّلة بقيمة فعالة والإزاحة المسجّلة بقيمة ذروة ما تنقارن بالأرقام وحدها.','Velocity RMS and peak displacement are different measurements. Their numbers alone are not comparable.'),
 item('اقرأ تتابع التحميل والتفريغ في سجل الضاغط.','Read the load and unload sequence.','Compressor event log','11:00 · LOAD    |    11:12 · UNLOAD    |    11:18 · LOAD',
 'كم دامت فترة التفريغ المسجّلة؟','How long was the recorded unloaded interval?','6 دقائق','6 minutes','12 دقيقة','12 minutes','من 11:12 إلى 11:18 ست دقائق. مدة التحميل الأولى 12 دقيقة.','The unloaded period runs from 11:12 to 11:18. The first loaded interval lasted 12 minutes.')
 ],
 turbines:[
 item('طابق بطاقات التوربين ومجموعة المعدات المساعدة.','Match auxiliary package tags to the turbine register.','Package register / Layout','REGISTER · GT-2 / AUX-B    |    LAYOUT · GT-2 / AUX-B',
 'هل رقم الوحدة والمجموعة متطابقان؟','Do the unit and package identifiers match?','نعم، كلاهما متطابق','Yes, both match','لا، رقم الوحدة مختلف','No, the unit differs','الوثيقتان تربطان GT-2 بالمجموعة AUX-B. هذا يثبت تطابق السجلين فقط.','Both link GT-2 to AUX-B. Only the document match is confirmed.'),
 item('اقرأ توقيت تسجيل نقاط الحمل في التجربة.','Review load point timing in the test record.','Trial log','10:02 · 10 MW    |    10:17 · 20 MW    |    10:32 · 30 MW',
 'كم المدة بين أول وآخر قراءة؟','How much time separates the first and last readings?','30 دقيقة','30 minutes','15 دقيقة','15 minutes','الفاصل بين كل قراءتين متتاليتين 15 دقيقة، والمدة الكاملة 30 دقيقة.','The readings are 15 minutes apart. Two intervals total 30 minutes.'),
 item('راجع فرق درجات حرارة العادم في السجل.','Review the spread of reported exhaust temperatures.','Simulated temperature snapshot','T1 · 490 °C    |    T2 · 502 °C    |    T3 · 497 °C',
 'كم الفرق بين أعلى وأدنى قراءة؟','What is the largest reading minus the smallest?','12 درجة مئوية','12 °C','5 درجات مئوية','5 °C','أعلى قراءة 502 وأدناها 490. هذا المثال يحسب الفرق بين القيم فقط.','The maximum is 502 and the minimum 490. This example only calculates the range of three readings.')
 ],
 piping:[
 item('تتبّع رقم الخط بين الـP&ID والرسم الأيزومتري.','Trace line IDs from P&ID to isometric drawing.','P&ID / Isometric','P&ID · L-301    |    ISO · L-310',
 'هل يمكن اعتبار الرقمين متطابقين؟','Do these line identifiers match?','لا، ترتيب الأرقام مختلف','No, the digits differ','نعم، الرمز L يكفي','Yes, the letter L is sufficient','L-301 يختلف عن L-310. راجع فهرس الخطوط قبل ربط الرسمين.','L-301 differs from L-310. Check the line index before associating the drawings.'),
 item('راجع اكتمال ملف اختبار الخط قبل التسليم.','Review the line test package for missing evidence.','Test package index','TP-08 · LOG ✓    |    DRAWING ✓    |    WITNESS SIGNATURE —',
 'شنو الناقص بحسب الفهرس؟','What is missing from this index?','توقيع الشاهد','Witness signature','الرسم','Drawing','السجل والرسم مذكوران، وخانة التوقيع فارغة. لا يُفترض قبول الاختبار من الفهرس وحده.','The log and drawing are present. The signature field is empty. The index alone does not prove acceptance.'),
 item('قارن ضغط نقطتين على خط واحد.','Compare two pressure readings on a line.','Line trend','UPSTREAM · 7.1 bar    |    DOWNSTREAM · 6.6 bar',
 'كم فرق القراءتين بنفس الوحدة؟','What is the difference in the same unit?','0.5 بار','0.5 bar','1.5 بار','1.5 bar','7.1 ناقص 6.6 يساوي 0.5 بار. ما نقدر نثبت وجود انسداد من هاتين القراءتين وحدهما.','7.1 minus 6.6 is 0.5 bar. These two readings alone cannot establish a blockage.')
 ]
};
export const isPhase=id=>phases.find(p=>p.id===id);
export const department=id=>departments.find(d=>d.id===id);
export function section(phaseId,deptId,branchId){
 const phase=isPhase(phaseId),dept=department(deptId);
 if(!phase||!dept)return null;
 const list=branches[dept.id],section=list.find(b=>b.id===branchId);
 if(!section)return null;
 const pos=phases.indexOf(phase);
 const part=cases[branchId][pos];
 const path=[phase.id,dept.id,section.id].join('/');
 return {...part,phase,dept,branch:section,area:section.area,variant:pos,path,
  correctIndex:(pos+list.indexOf(section)+departments.indexOf(dept))%2};
}
export function fromPath(path){
 if(typeof path!=='string'||path.split('/').length!==3)return null;
 return section(...path.split('/'));
}
export const pathList=phases.flatMap(p=>departments.flatMap(d=>branches[d.id].map(b=>section(p.id,d.id,b.id))));
export const pathName=(s,en=false)=>[s.phase,s.dept,s.branch].map(node=>node.name[+en]).join(' · ');
export const stageMode=(s,suffix='')=>'stage-'+s.path.replaceAll('/','-')+suffix;
export const stageAsk=s=>'ask/'+s.area+'/'+s.variant+'/'+stageMode(s);
export const termsFor=x=>x.toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[ً-ْـ]/g,'')
 .split(/[^a-z0-9ء-ي]+/).filter(Boolean).map(w=>w.length>3?w.replace(/^ال/,''):w);
export function searchSections(value){
 const words=termsFor(value);
 if(!words.length)return [];
 return pathList.filter(s=>{
  const terms=termsFor([s.phase.name,s.phase.id==='commissioning'?'كمشننك كومشننغ كوميشننغ فحص تسليم':s.phase.id==='construction'?'كونستركشن تركيب انشاءات':'اوبريشن عمليات',s.dept.name,s.dept.id==='instrumentation'?'انسترومنت انسارومنت انسترمنت':s.dept.id==='mechanical'?'ميكانيكا ميكانيكي':'كهرباء كهربائيه',s.branch.name,s.branch.keywords,s.summary,s.source,s.record].flat().join(' '));
  return words.every(w=>/^[a-z]{1,3}$/.test(w)?terms.includes(w):terms.some(term=>term.includes(w)));
 });
}
