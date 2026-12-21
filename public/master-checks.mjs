// Short transfer problems. All records, prices and dates are fictional.
export function numberCheck(ask,answer,unit,why){
 return {ask,answer,unit,why};
}
export function pickCheck(ask,correct,other,why){
 // Use a stable position in both languages by ordering on an ID in the caller.
 return {ask,options:[correct,other],answer:0,why};
}
export function engineeringCheck(phase,id,t){
 const n=numberCheck,p=pickCheck;
 const cases={
  construction:{
   relay:p(t('في رسم CT 600/1 وفي القائمة 600/5. أي قيمة تحتاج مراجعة؟','A drawing lists CT 600/1 and the register lists 600/5. Which rating needs review?'),t('الثانوي','Secondary'),t('الابتدائي','Primary'),t('الابتدائي 600 في الاثنين. الاختلاف بين 1 و5 في الثانوي.','Both primaries are 600. The secondary entries are 1 and 5.')),
   pms:p(t('نقطة CB7 مغلق مسجلة DI-14 في PMS وDI-41 في جدول اللوحة. ماذا توثّق؟','CB7 closed is DI-14 in PMS and DI-41 on the panel list. What do you flag?'),t('اختلاف قناة الإدخال','An input mapping conflict'),t('فشل القاطع في الإغلاق','A failed breaker closure'),t('السجلّان يختلفان في عنوان الإشارة فقط. لا توجد تجربة حركة.','The evidence concerns an input address. There is no movement test.')),
   lab:p(t('قاطعان من النوع نفسه، رقماهما 112 و121. أي حقل يربط تقرير فحص بأحدهما؟','Two breakers share a model but carry numbers 112 and 121. What ties a report to one of them?'),t('الرقم التسلسلي المطابق','Matching serial number'),t('اسم الموديل فقط','Model alone'),t('قد يتكرر النوع. الرقم التسلسلي يميّز العيّنة ضمن هذه المجموعة.','The model is shared. The serial identifies the individual item in this set.')),
   power:p(t('المغذّي F8 من اللوحة A إلى B بالمخطط وإلى C بالجدول. أين الاختلاف؟','F8 leaves board A for B on the diagram and C on the list. Where is the mismatch?'),t('جهة الاستقبال','Receiving end'),t('لوحة المصدر','Source board'),t('المصدر A ثابت. راجع مرجع الوجهة B أو C.','Both start at A. Check the destination reference for B or C.')),
   instruments:n(t('مدى مرسل في سجل تدريبي من 15 إلى 95 بار. احسب عرض المدى.','A simulated transmitter is listed from 15 to 95 bar. What is its span?'),80,'bar','95 − 15 = 80 bar'),
   loops:p(t('يتطابق الطرف 14 والصندوق JB-3، لكن الوسمين PT-8 وPT-9. ما الخطوة المكتبية التالية؟','Terminal 14 and JB-3 agree but the tags are PT-8 and PT-9. What should the desk review record?'),t('تعارض في الوسم','A tag conflict'),t('تطابق كامل','A complete match'),t('تطابق الصندوق والطرف لا يثبت هوية الوسم.','The box and terminal alone do not resolve the tag identity.')),
   controls:p(t('كُتب AI-12 في فهرس الإشارات وAO-12 في الرسم. أي جزء مختلف؟','The index says AI-12 and the drawing says AO-12. What differs?'),t('اتجاه الإشارة','Signal direction'),t('رقم القناة','Channel number'),t('الرقم نفسه، لكن الأول دخل تماثلي والثاني خرج تماثلي.','Both use 12. One is an analog input and the other an analog output.')),
   valves:p(t('يربط الفهرس الموضع P7 بالصمام FV-30. البطاقة تذكر P7 مع FV-03. ما الذي تعلّمه للمراجعة؟','The index pairs positioner P7 with FV-30. The card pairs P7 with FV-03. What needs review?'),t('ربط الموضع بالصمام','Positioner-to-valve pairing'),t('زمن حركة الصمام','Valve travel time'),t('البيانات تصف هوية المعدة ولا تتضمن أزمنة.','These records describe identity. They contain no timing data.')),
   pumps:p(t('الزوج المعتمد في المثال P-6A مع M-6A، وسجل الاستلام P-6B مع M-6A. أي وسم تغيّر؟','The example lists P-6A with M-6A and the receipt lists P-6B with M-6A. Which tag changed?'),t('وسم المضخة','Pump tag'),t('وسم المحرك','Motor tag'),t('بقي M-6A وتغيّر حرف المضخة من A إلى B.','M-6A stayed constant. The pump suffix changed from A to B.')),
   compressors:p(t('يظهر الخط L8 عند مخرج المرحلة الأولى في الرسم وعند مخرج الثانية في الجدول. ماذا تطلب توضيحه؟','L8 appears at first-stage discharge on a drawing and second-stage discharge in a schedule. What needs clarification?'),t('المرحلة المرتبط بها الخط','Stage association'),t('سرعة الدوران','Rotational speed'),t('يوجد مرجعان مختلفان للمرحلة ولا توجد قراءة سرعة.','There are two stage references and no speed data.')),
   turbines:p(t('المخطط GT-3 / AUX-C والقائمة GT-3 / AUX-B. أي عبارة أدق؟','The layout shows GT-3 / AUX-C and the list GT-3 / AUX-B. Which is precise?'),t('الوحدة تتطابق والملحق يختلف','Same unit, different auxiliary'),t('الوحدة والملحق متطابقان','Both match'),t('رقم الوحدة واحد لكن الحرف الأخير للملحق مختلف.','GT-3 matches, while the auxiliary suffix differs.')),
   piping:p(t('الرسمان يذكران L-203. أحدهما بالإصدار C والآخر B. ماذا تسجّل قبل المقارنة؟','Both drawings list L-203. One is revision C, the other B. What should you record before comparison?'),t('رقمي الإصدار وحالة الاعتماد','Both revisions and approval status'),t('أن الإصدار C معتمد تلقائياً','C is automatically approved'),t('حرف الإصدار وحده لا يثبت الاعتماد.','A revision letter alone does not establish approval.'))
  },
  commissioning:{
   relay:n(t('الختمان من ساعة واحدة عند 10:30:04.980 و10:30:05.045. احسب الفاصل بالمللي ثانية.','On one clock, events occur at 10:30:04.980 and 10:30:05.045. Find the elapsed milliseconds.'),65,'ms','(1000 − 980) + 45 = 65 ms'),
   pms:p(t('في لقطة المحاكاة REQ=1 وPERM=1 وCMD=0 وFB=0. أين أول إشارة غائبة في هذا التسلسل؟','In the simulated sequence REQ=1, PERM=1, CMD=0, FB=0. Which is the first absent signal?'),'CMD','FB',t('الأمر صفر قبل النظر إلى التأكيد. لا تكفي اللقطة لإثبات السبب.','Command is zero before confirmation is considered. The snapshot cannot establish cause.')),
   lab:p(t('سجلان لنفس العينة يعرضان 30 و0.03 دون وحدات. هل يمكن إثبات التكافؤ؟','Two records show 30 and 0.03 for one sample without units. Can equivalence be established?'),t('نحتاج الوحدات ومرجع القياس','Units and measurement basis are needed'),t('نعم، فرق الأرقام يكفي','Yes, the numerical difference suffices'),t('أي تحويل يحتاج وحدات ومقداراً فيزيائياً محدداً.','Conversion requires a defined quantity and units.')),
   power:n(t('حوّل 11.5 كيلو فولت في سجل المحاكاة إلى فولت.','Convert 11.5 kV on a simulated record to volts.'),11500,'V','11.5 × 1000 = 11500 V'),
   instruments:n(t('مقياس خطي من 20 إلى 100 بار يقابل 4 إلى 20 ملي أمبير. ما قيمة 16 ملي أمبير؟','A linear 4–20 mA scale represents 20–100 bar. What does 16 mA represent?'),80,'bar','20 + (16 − 4) ÷ 16 × 80 = 80 bar'),
   loops:p(t('الجدول TT-4 إلى AI-20 والخريطة TT-4 إلى AI-02. ما الذي يتطابق؟','The schedule shows TT-4 to AI-20 and the map shows TT-4 to AI-02. What matches?'),t('وسم الجهاز فقط من بين الوسم ورقم القناة','The tag, but not the channel number'),t('رقم القناة والوسم','Both tag and channel number'),t('AI-02 وAI-20 قناتان مختلفتان في المثال.','AI-02 and AI-20 are different channels in this example.')),
   controls:n(t('في المحاكاة، إذا كان A=1 وB=1 وC=0 فما ناتج (A AND B) AND C؟','In a simulator, A=1, B=1, C=0. Evaluate (A AND B) AND C.'),0,'0 / 1','(1 AND 1) AND 0 = 0'),
   valves:n(t('الطلب 72% والموضع 65%. ما الفرق المطلق بالنقاط المئوية؟','Demand is 72% and position is 65%. Find the absolute gap in percentage points.'),7,t('نقطة','pp'),'|72 − 65| = 7'),
   pumps:n(t('في نموذج تدريبي، الدخول 2.2 والخروج 7.7 بار على الأساس نفسه. ما ارتفاع الضغط؟','The simulated inlet and outlet are 2.2 and 7.7 bar on the same basis. What is the pressure rise?'),5.5,'bar','7.7 − 2.2 = 5.5 bar'),
   compressors:p(t('قراءتان بوحدة mm/s، الأولى RMS والثانية peak. هل المقارنة المباشرة كافية؟','Two readings in mm/s use RMS and peak respectively. Is direct comparison sufficient?'),t('لا، يجب توحيد وصف القياس','No, match the measurement convention'),t('نعم لأن الوحدات واحدة','Yes, the units match'),t('قد تختلف القمة والقيمة الفعالة لنفس الموجة.','Peak and RMS can differ for the same waveform.')),
   turbines:n(t('بدأ تسجيل منحنى حمل المحاكي 09:48 وانتهى 10:15. كم دقيقة استغرق؟','A simulator load trace starts at 09:48 and ends at 10:15. Find the duration in minutes.'),27,'min','12 + 15 = 27 min'),
   piping:p(t('يحتاج ملف افتراضي إلى رسم وسجل وتوقيع شاهد. يوجد رسم وتوقيع فقط. ما الناقص؟','A fictional package needs a drawing, log and witness signature. Only drawing and signature are present. What is missing?'),t('السجل','Log'),t('توقيع الشاهد','Witness signature'),t('قارن قائمة المطلوب بالمرفقات واحداً واحداً.','Compare every required item with the attachments.'))
  },
  operation:{
   relay:n(t('على الساعة نفسها ظهر TRIP عند 15:12:09.410 ثم OPEN عند 15:12:09.495. احسب الفاصل المسجل.','On one clock TRIP appears at 15:12:09.410 and OPEN at 15:12:09.495. Find the logged interval.'),85,'ms','495 − 410 = 85 ms'),
   pms:n(t('طلب عند 13:05:00، انتهاء المهلة عند 13:05:04، والتأكيد عند 13:05:07. بكم ثانية تأخر التأكيد عن انتهاء المهلة؟','Request at 13:05:00, timeout at 13:05:04, confirmation at 13:05:07. How many seconds after timeout was confirmation logged?'),3,'s','7 − 4 = 3 s'),
   lab:n(t('حوّل قراءة تدريبية 1.25 GΩ إلى MΩ.','Convert a training record of 1.25 GΩ to MΩ.'),1250,'MΩ','1.25 × 1000 = 1250 MΩ'),
   power:n(t('حمل افتراضي 30 ميغاواط لساعتين ثم 12 ميغاواط لنصف ساعة. ما الطاقة؟','A virtual load is 30 MW for two hours, then 12 MW for half an hour. Find total energy.'),66,'MWh','30 × 2 + 12 × 0.5 = 66 MWh'),
   instruments:n(t('يعرض المقياس 7.45 والشاشة 7.20 بار في اللحظة نفسها. ما الفرق المطلق؟','Gauge and screen show 7.45 and 7.20 bar at the same instant. Find the absolute difference.'),0.25,'bar','|7.45 − 7.20| = 0.25 bar'),
   loops:n(t('آخر عينة مسجلة 08:54:30، والساعة الآن 08:56:00. ما عمر العينة بالثواني؟','The last sample is timestamped 08:54:30. At 08:56:00, how old is it in seconds?'),90,'s','30 + 60 = 90 s'),
   controls:p(t('سجل المحاكي طلباً وأمراً وتأكيد تشغيل بقيم 1 و1 و0. ما التقرير الدقيق؟','A simulator records request, command and running feedback as 1, 1, 0. What can you report?'),t('الأمر موجود والتأكيد غير ظاهر في اللقطة','Command present, no confirmation in the snapshot'),t('المحرك تالف بالتأكيد','The motor has definitely failed'),t('وصف البتّات لا يكفي لتشخيص السبب.','The bit pattern alone cannot diagnose the cause.')),
   valves:n(t('المواضع المتتالية 30% و48% و35%. احسب التغير الصافي من البداية للنهاية بالنقاط.','Positions are 30%, 48%, 35%. Find the net change from first to last in percentage points.'),5,t('نقطة','pp'),'35 − 30 = 5'),
   pumps:n(t('الارتفاع في الوردية الأولى 7 بار. في الثانية الدخول 1.5 والخروج 7 بار. بكم انخفض الارتفاع؟','First shift pressure rise is 7 bar. Next shift inlet is 1.5 and outlet 7 bar. How much did the rise decrease?'),1.5,'bar','7 − (7 − 1.5) = 1.5 bar'),
   compressors:n(t('فترتا تفريغ الحمل 08:10–08:17 و08:30–08:39. كم دقيقة بلغ المجموع؟','Unloaded periods are 08:10–08:17 and 08:30–08:39. Find the total minutes.'),16,'min','7 + 9 = 16 min'),
   turbines:n(t('في لقطة واحدة، قراءات المحاكي 477 و493 و485 درجة مئوية. ما الانتشار بين أعلى وأدنى قراءة؟','One simulated snapshot reads 477, 493 and 485 °C. Find the highest-to-lowest spread.'),16,'°C','493 − 477 = 16 °C'),
   piping:n(t('ضغطا طرفي الخط 8.65 و8.05 بار عند الوقت نفسه. ما الهبوط من الطرف الأول للثاني؟','Line pressures are 8.65 and 8.05 bar at one instant. What is the drop from first to second?'),0.6,'bar','8.65 − 8.05 = 0.60 bar')
  }
 };
 return cases[phase][id];
}

export function managementCheck(id,t){
 const n=numberCheck,p=pickCheck;
 const amount=t('وحدة نقدية','currency units'),days=t('يوم','days');
 return ({
  charter:p(t('أي هدف يصلح لمراجعة افتتاح مركز التدريب؟','Which opening target can be verified?'),t('إكمال 30 متدرباً حصة مسجلة بنهاية الأسبوع','30 learners finish a recorded class by week end'),t('رفع جودة التدريب قريباً','Improve training quality soon'),t('للهدف مخرج وعدد وموعد ودليل.','It specifies an output, count, deadline and evidence.')),
  resources:n(t('ثلاث قاعات متزامنة تحتاج كل منها مدرّباً واحداً. يتوفر مدرّبان. ما العجز؟','Three simultaneous rooms each need one instructor. Two are available. Find the shortfall.'),1,t('مدرّب','instructor'),'3 − 2 = 1'),
  meetings:p(t('أي بند يمكن إقفاله والتحقق منه في الاجتماع القادم؟','Which action can be checked at the next meeting?'),t('تسلّم نور قائمة الحضور لفريق المراجعة يوم الأحد','Noor submits the attendance list to reviewers on Sunday'),t('تتابع الإدارة الأمر عند الإمكان','Management follows up when possible'),t('تم تحديد المسؤول والمستند والمستلم والموعد.','Owner, document, recipient and due date are explicit.')),
  scope:p(t('طلب المستخدم غرفة إضافية خارج النطاق المتفق عليه. أين تسجّلها أولاً في التمرين؟','A user requests a room outside the agreed scope. Where does it go first in the exercise?'),t('طلب تغيير للمراجعة','A change request for review'),t('ضمن الكميات المعتمدة','Approved quantities'),t('وثّق المقترح وتقييمه وصلاحية اعتماده.','Record the proposed addition, its impact and approval authority.')),
  schedule:n(t('مهمتان متوازيتان مدتهما 6 و9 أيام. بعدهما مراجعة يومين. احسب أقصر مدة بلا انقطاع.','Parallel tasks take 6 and 9 days. A two-day review waits for both. Find the minimum uninterrupted duration.'),11,days,'max(6, 9) + 2 = 11'),
  earned:n(t('القيمة المكتسبة 450 والمخططة 500. احسب SPI.','Earned value is 450 and planned value is 500. Find SPI.'),0.9,'SPI','EV ÷ PV = 450 ÷ 500 = 0.90'),
  risk:n(t('في نموذج مبسط، احتمال الخسارة 25% وأثرها 800. احسب الخسارة المتوقعة.','A simplified model gives a 25% chance of a loss of 800. Find the expected loss.'),200,amount,'0.25 × 800 = 200'),
  quality:p(t('أُصلح خلل في عرض الدرس. ما الدليل القابل للمقارنة؟','A lesson display defect was fixed. Which evidence is comparable?'),t('إعادة الاختبار نفسه وتوثيق النتيجة','Repeat the same test and record the result'),t('تغيير معيار النجاح بعد الاختبار','Change the success criterion after testing'),t('ثبات المعيار يسمح بمقارنة النتيجتين.','A consistent criterion makes the two results comparable.')),
  compliance:p(t('يتطلب النموذج موافقة خطية، والمتاح رسالة تطلب الموافقة فقط. ما الحالة؟','This exercise requires written approval. Only a request for approval is on file. What is the status?'),t('بانتظار الموافقة','Awaiting approval'),t('مكتمل','Complete'),t('طلب الموافقة لا يثبت صدورها.','The file documents the request only.')),
  rfq:p(t('اشترطت وثيقة المحاكاة شهادة إلزامية. أين تضعها في مصفوفة المقارنة؟','The exercise requires a mandatory certificate. Where does it belong?'),t('شرط أهلية مستقل','A separate eligibility gate'),t('نقاط تفضيلية فقط','Optional bonus points only'),t('تُفحص الأهلية وفق قاعدة التمرين قبل المفاضلة.','The exercise checks eligibility before scoring.')),
  evaluate:n(t('الفني 80 بوزن 60% والمالي 90 بوزن 40%. احسب المجموع الموزون.','Technical score 80 carries 60%, financial score 90 carries 40%. Find the weighted total.'),84,'/100','80 × 0.6 + 90 × 0.4 = 84'),
  award:p(t('لجنة المحاكاة توصي والراعي وحده يعتمد. أصدرت اللجنة توصيتها. ماذا تسجّل؟','In the exercise the committee recommends and the sponsor approves. The committee has recommended a bid. What do you record?'),t('توصية بانتظار قرار الراعي','Recommendation pending sponsor decision'),t('ترسية نهائية','Final award'),t('تتبع حالة القرار حدود الصلاحية المحددة في الحالة.','Use the authority assigned in the scenario.')),
  vendor:n(t('من 25 توريداً وصل 20 في الموعد. احسب النسبة المئوية للالتزام.','20 of 25 deliveries arrived on time. Find the on-time percentage.'),80,'%','20 ÷ 25 × 100 = 80%'),
  types:n(t('نموذج سعر وحدة ثابتة 35، والكمية المقبولة 14. ما القيمة قبل أي خصم؟','The exercise has a unit rate of 35 and 14 accepted units. Find the value before deductions.'),490,amount,'35 × 14 = 490'),
  terms:p(t('سجل التزامات فيه تاريخ لنهاية ضمان، لكن دون مسؤول. ماذا تضيف؟','An obligation log lists a security expiry date but no owner. What do you add?'),t('مسؤول المتابعة وموعد المراجعة ودليلها','Review owner, review date and evidence'),t('افتراض التجديد تلقائياً','An assumption of automatic renewal'),t('اجعل المتابعة قابلة للتحقق وراجع النص المعتمد.','Make the follow-up checkable against the applicable document.')),
  subcontract:p(t('يتولى طرفان إعداد وتسلم رسم. أي معلومة تحسم مسؤولية التسلم؟','One party prepares a drawing and another receives it. What makes the handover checkable?'),t('مستلم محدد وسجل استلام بالإصدار','Named receiver and versioned receipt'),t('عدد موظفي الطرفين','Headcount of both parties'),t('سجل التسلم يربط النسخة بالطرف المستلم.','A receipt links a specific version to a receiver.')),
  documents:p(t('وصل رد على استفسار مرتبط بالإصدار B بعد نشر C. كيف تحفظ أثر القرار؟','A reply about revision B arrives after C was issued. How do you preserve traceability?'),t('اربط الرد بـ B وتحقق من أثره على C','Link the reply to B and check its impact on C'),t('استبدل تاريخ الرد بتاريخ C','Change the reply date to match C'),t('احتفظ بالمرجع الأصلي وسجّل المراجعة الجديدة مستقلة.','Keep the original reference and record the new review separately.')),
  measurement:n(t('الكمية المقبولة التراكمية 42 وحدة، سبق إدراج 29 وحدة. احسب كمية الفترة.','Cumulative accepted quantity is 42 units. Previously included quantity is 29. Find this period’s quantity.'),13,t('وحدة','units'),'42 − 29 = 13'),
  ipc:n(t('قيمة تراكمية 20000 واستقطاع 5% وسبق التصديق على صافي 14000. لا خصومات أخرى. ما صافي الفترة؟','Gross to date is 20000, retention 5%, prior certified net 14000. No other deductions. Find the current period net.'),5000,amount,'20000 × 0.95 − 14000 = 5000'),
  change:n(t('قيمة الأساس 50000، إضافة معتمدة 4000، حذف معتمد 1500، مقترح معلّق 3000. ما المعتمد حالياً؟','Base 50000, approved addition 4000, approved omission 1500, pending change 3000. Find the current approved value.'),52500,amount,'50000 + 4000 − 1500 = 52500'),
  notice:p(t('لديك سجل حدث مؤرخ وتقدير كلفة غير مدعوم. كيف تعرضهما؟','You have a dated event record and an unsupported estimate. How do you present them?'),t('افصل الواقعة عن التقدير وحدد الدليل الناقص','Separate the event and estimate, listing missing support'),t('اعتبر التقدير مبلغاً مؤكداً','Treat the estimate as verified'),t('إثبات الحدث وتوثيق الكلفة مهمتان منفصلتان.','An event log and cost evidence serve different purposes.')),
  delay:n(t('نشاط له سماح زمني 3 أيام وتأخر 5 أيام. افترض مساراً وحيداً دون تعويض أو تداخل. كم يوم تحرك تاريخ النهاية؟','One activity has three days of float and slips by five. Assume no recovery or other changes. How many days does completion shift?'),2,days,'max(0, 5 − 3) = 2'),
  dispute:p(t('يتضمن جدول النزاع موقفَي الطرفين. أي إضافة تسهّل مراجعة الخلاف؟','A dispute table shows both positions. Which addition makes it easier to review?'),t('نقاط الاتفاق ومرجع كل واقعة والمسألة المفتوحة','Common ground, a source for each fact and the open issue'),t('حذف الرأي المخالف','Delete the other position'),t('مقارنة الأدلة تتطلب الحفاظ على الموقفين ومصادرهما.','Preserve both positions and their sources to compare evidence.')),
  punch:n(t('قائمة فيها 17 بنداً. أُغلق 9 بدليل و3 تنتظر التحقق والباقي لم يبدأ. كم بنداً لا يزال مفتوحاً؟','A list has 17 items. Nine have verified closure, three await verification and the rest are untouched. How many are still open?'),8,t('بند','items'),'17 − 9 = 8'),
  warranty:n(t('بدأ بلاغ الساعة 09:15 ووصل أول رد الساعة 10:05. احسب زمن الاستجابة بالدقائق.','A ticket opens at 09:15 and receives its first reply at 10:05. Calculate response time in minutes.'),50,'min','45 + 5 = 50 min'),
  close:n(t('الصافي النهائي في المحاكاة 96000 والمدفوع 93500. لا بنود أخرى. احسب الرصيد الحسابي.','Simulated final net is 96000, paid to date is 93500. With no other items, what balance remains?'),2500,amount,'96000 − 93500 = 2500')
 })[id];
}

export function exerciseCheck(id,t){
 const n=numberCheck;
 return ({
  pack:n(t('ثمانية مقاعد تحتاج كل منها 4 نماذج. تضم العبوة 6. ما أقل عدد عبوات؟','Eight benches each need four models. Each pack holds six. How many whole packs are required?'),6,t('عبوة','packs'),'8 × 4 = 32 · 5 × 6 < 32 ≤ 6 × 6'),
  repeat:n(t('نجحت 32 محاولة أولى من أصل 40، ثم نجحت 5 إعادات. ما نسبة النجاح الأولي؟','32 of 40 initial attempts passed, followed by five successful retries. Find the first-pass percentage.'),80,'%','32 ÷ 40 × 100 = 80%'),
  charts:n(t('أضف 12 مخططاً إلى 24 ووزّعها بالتساوي على 4 شاشات. كم لكل شاشة؟','Add 12 charts to 24 and distribute equally across four screens. How many per screen?'),9,t('مخططات','charts'),'(24 + 12) ÷ 4 = 9'),
  peak:n(t('أحمال فترات متساوية 12 و16 و20. بكم بالمئة تتجاوز الذروة المتوسط؟','Loads over equal periods are 12, 16 and 20. By what percent does the peak exceed the mean?'),25,'%','(20 − 16) ÷ 16 × 100 = 25%'),
  slots:n(t('11 طالباً و3 مقاعد، 8 دقائق لكل جولة دون فواصل. ما أقل مدة بالدقائق؟','Eleven learners, three seats and eight minutes per round with no breaks. Find the shortest time in minutes.'),32,'min','(3 + 3 + 3 + 2) → 4 × 8 = 32 min'),
  budget:n(t('ترخيص سنوي شامل 540 أو 30 لكل متعلم. عند أي عدد تتساوى الكلفتان؟','An annual licence is 540, or 30 per learner. At how many learners are costs equal?'),18,t('متعلّم','learners'),'540 ÷ 30 = 18'),
  energy:n(t('حمل 4 كيلوواط لمدة 45 دقيقة ثم 2 كيلوواط لمدة 30 دقيقة. احسب الطاقة الكلية.','A load draws 4 kW for 45 minutes then 2 kW for 30 minutes. Find the total energy.'),4,'kWh','4 × 0.75 + 2 × 0.5 = 4 kWh'),
  saving:n(t('انخفض استهلاك نموذج من 120 إلى 90. ما نسبة التوفير؟','A simulated process drops from 120 to 90 units. What percentage was saved?'),25,'%','(120 − 90) ÷ 120 × 100 = 25%'),
  median:n(t('ما وسيط القراءات 4 و14 و6 و10 و12؟','Find the median of 4, 14, 6, 10 and 12.'),10,'','4 < 6 < 10 < 12 < 14'),
  range:n(t('احسب مدى القراءات 4.5 و9 و7 و3.','Find the range of 4.5, 9, 7 and 3.'),6,'','9 − 3 = 6'),
  queue:n(t('وزّع 31 تمريناً على 6 فرق بأكبر توازن ممكن. كم تمريناً لدى الفريق الأكثر عملاً؟','Share 31 whole exercises among 6 teams as evenly as possible. How many for the busiest team?'),6,t('تمارين','tasks'),'31 = 5 × 6 + 1 → 5 + 1 = 6'),
  table:n(t('كم صفاً يغطي جميع احتمالات 5 مداخل ثنائية مستقلة؟','How many rows cover five independent binary inputs?'),32,t('صف','rows'),'2⁵ = 32'),
  rate:n(t('3 سجلات في الثانية، 40 بايت لكل سجل، لمدة دقيقتين. احسب الحجم الخام.','Three records per second, 40 bytes each, for two minutes. Compute raw size.'),14400,'B','3 × 40 × 120 = 14400 B'),
  percent:n(t('زاد الموضع من 60% إلى 75%. احسب الزيادة النسبية بالمئة.','Position rose from 60% to 75%. Find the relative percentage increase.'),25,'%','(75 − 60) ÷ 60 × 100 = 25%'),
  volume:n(t('تدفق 15 لتراً في الدقيقة لمدة 12 دقيقة. كم متراً مكعباً؟','A flow of 15 litres per minute lasts 12 minutes. Find cubic metres.'),0.18,'m³','15 × 12 ÷ 1000 = 0.18 m³'),
  scale:n(t('طول الجسم 6 أمتار والمقياس 1 إلى 40. ما طول النموذج بالسنتمتر؟','An object is 6 metres long. At a scale of 1 to 40, what is its length in cm?'),15,'cm','6 × 100 ÷ 40 = 15 cm'),
  turns:n(t('تظهر المحاكاة 120 دورة بالدقيقة. كم دورة خلال 35 ثانية؟','The animation runs at 120 revolutions per minute. How many revolutions in 35 seconds?'),70,t('دورة','rev'),'120 × 35 ÷ 60 = 70'),
  length:n(t('شرائح طولها 90 سم. نحتاج 10 قطع من 25 سم دون وصل أو فاقد قص. ما أقل عدد شرائح؟','Cut ten 25 cm pieces from 90 cm strips. Ignore cutting loss and do not join scraps. How many strips?'),4,t('شرائح','strips'),'3 × 25 ≤ 90 < 4 × 25 · 3 + 3 + 3 + 1 = 10')
 })[id];
}

export function appliedCheck(id,t){
 const n=numberCheck,p=pickCheck,m=t('وحدة نقدية','currency units');
 return ({
  'lesson-loop-0':n(t('على مدى 4–20 mA، ما نسبة 14 mA؟','On a 4–20 mA scale, what percentage does 14 mA represent?'),62.5,'%','(14 − 4) ÷ 16 × 100 = 62.5%'),
  'lesson-loop-1':n(t('مدى خطي 0–40 بار يقابل 4–20 mA. احسب قيمة 8 mA.','A linear 4–20 mA range represents 0–40 bar. Convert 8 mA.'),10,'bar','(8 − 4) ÷ 16 × 40 = 10 bar'),
  'lesson-loop-2':n(t('مدى خطي 10–70 بار يقابل 4–20 mA. احسب قيمة 12 mA.','A linear 4–20 mA range represents 10–70 bar. Convert 12 mA.'),40,'bar','10 + 0.5 × (70 − 10) = 40 bar'),
  'lesson-english-0':p(t('أي عبارة تسجل ملاحظة مؤرخة دون تخمين؟','Which sentence logs a timed observation without speculation?'),'The alarm appeared at 07:25.','The sensor must be broken.',t('الجملة القابلة للتحقق تذكر الحدث والوقت فقط.','An observation states what happened and when.')),
  'lesson-english-1':p('We have been waiting ___ three hours.','for','since',t('استخدم for مع المدة وsince مع نقطة البداية.','Use for with a duration and since with a starting point.')),
  'lesson-english-2':p(t('أي إجراء له مسؤول وموعد محددان؟','Which follow-up has both an owner and a deadline?'),'Maya will check the log by noon.','Someone should look at this.',t('مايا مسؤولة عن مراجعة السجل قبل الظهر.','Maya owns the check and noon is the deadline.')),
  'lesson-bids-0':p(t('يتضمن عرض التركيب، والعرض الثاني صامت عنه. ما العبارة الدقيقة للثاني؟','One bid includes installation. The other says nothing. How do you label the second?'),t('غير محدد ويحتاج توضيحاً','Unspecified, clarification needed'),t('مشمول مجاناً','Included at no charge'),t('سجّل ما ينقص من نطاق العرض قبل مقارنة الأسعار.','Record missing scope before comparing prices.')),
  'lesson-bids-1':n(t('8 وحدات سعر الواحدة 45 والشحن 25 للطلب كاملاً. ما الكلفة؟','Eight units at 45 each plus 25 freight per order. Find delivered cost.'),385,m,'8 × 45 + 25 = 385'),
  'lesson-bids-2':n(t('المطلوب خلال 12 يوماً، والعرض 18 يوماً. ما مقدار تجاوز المهلة؟','Requested delivery is 12 days, offered delivery is 18 days. Find the overrun.'),6,t('أيام','days'),'18 − 12 = 6'),
  'lesson-sql-0':p(t('أي استعلام يعرض عمود الوسم وحده؟','Which query returns only the tag column?'),'SELECT tag FROM faults','SELECT * FROM faults',t('تحدد قائمة SELECT الأعمدة المطلوبة.','The SELECT list specifies the requested columns.')),
  'lesson-sql-1':n(t('الحالات Open، Closed، Open، Open. كم صفاً يطابق شرط Open؟','Statuses are Open, Closed, Open, Open. How many match Open?'),3,t('صفوف','rows'),'1, 3, 4 → 3'),
  'lesson-sql-2':n(t('الأولويات 2 و7 و3. أي رقم يظهر أولاً بالترتيب التنازلي؟','Priorities are 2, 7 and 3. Which comes first in descending order?'),7,'','7 > 3 > 2'),
  'tool-bids':n(t('أقل سعر مؤهل 800، والسعر المدروس 1000. الدرجة المالية تساوي الأدنى على المدروس مضروباً بمئة. ما الدرجة؟','Lowest eligible price is 800, evaluated price 1000. Score is 100 times the lowest-to-evaluated ratio. Find the score.'),80,'/100','800 ÷ 1000 × 100 = 80'),
  'tool-payment':n(t('مستحقات 4000 وإضافات 600، والاستقطاع 10% من المجموع. ما الاستقطاع؟','Work totals 4000 with 600 additions. Retention is 10% of the sum. Find the retention amount.'),460,m,'(4000 + 600) × 0.1 = 460'),
  'tool-earned':n(t('القيمة المكتسبة 600 والكلفة الفعلية 750. ما مؤشر كفاءة الكلفة؟','EV is 600 and actual cost is 750. Find the cost performance index.'),0.8,'CPI','600 ÷ 750 = 0.8'),
  'tool-change':n(t('إضافة معتمدة 7200 وحذف 1900 ومعلّق 800. ما صافي التغيير المعتمد؟','Approved addition 7200, omission 1900, pending 800. Find the approved net change.'),5300,m,'7200 − 1900 = 5300'),
  register:p(t('المسؤول ذكر أن المهمة اكتملت دون إرفاق المخرج. ما الذي تطلبه للتحقق؟','A task is reported complete but the deliverable is missing. What would you request to verify closure?'),t('مرجع للمخرج وتأكيد المراجع','Deliverable reference and reviewer confirmation'),t('تعديل تاريخ البداية فقط','Only a revised start date'),t('اربط إقفال العمل بدليل يمكن مراجعته.','Closure should point to reviewable evidence.')),
  reports:p(t('قيمة من سجل تجريبي بلا وحدة ولا مرجع. كيف تنقلها للنموذج؟','A simulated value lacks a unit and reference. How should it be handled?'),t('أشر إلى النقص وأبقِ التقييم معلّقاً','Flag the gaps and leave assessment pending'),t('اختر وحدة شائعة وسجّل النجاح','Assume a common unit and mark it passed'),t('احفظ القيمة الأصلية وعلامة النقص دون اختلاق تفاصيل.','Preserve the source value and mark missing context.')),
  'field-protection':n(t('محول مثالي 300/5 أعطى 2 A ثانوياً. السجل الابتدائي 130 A. احسب الفرق المطلق.','An ideal 300/5 CT reads 2 A secondary. The primary log reads 130 A. Find the absolute gap.'),10,'A','|130 − 2 × 60| = 10 A'),
  'field-loop':n(t('مدى خطي 0–80 بار عند 4–20 mA، والإشارة 8 mA وشاشة العرض 21 بار. احسب الفرق المطلق.','Linear 0–80 bar at 4–20 mA. Signal 8 mA, display 21 bar. What is the absolute gap?'),1,'bar','|21 − 0.25 × 80| = 1 bar'),
  'field-logic':p(t('REQ=1 وPERM=0 وCMD=0 في نموذج AND. هل يوافق الأمر النموذج؟','REQ=1, PERM=0, CMD=0 in the AND model. Is the command consistent?'),t('نعم','Yes'),t('لا','No'),'1 × 0 = 0'),
  'field-pump':n(t('سجلان للدخول والخروج بالبار (2، 8) ثم (3، 8). بكم انخفض فرق الضغط؟','Inlet and outlet in bar are (2, 8) then (3, 8). How much did pressure rise drop?'),1,'bar','(8 − 2) − (8 − 3) = 1 bar'),
  'field-power':n(t('قدرة 10 MW لساعة ثم 16 MW لساعتين. ما متوسط القدرة الموزون؟','Output is 10 MW for one hour then 16 MW for two hours. Find the weighted average power.'),14,'MW','(10 + 16 × 2) ÷ 3 = 14 MW'),
  'field-commission':p(t('وثيقتان لنفس الوسم، JB-3 / AI-6 وJB-8 / AI-6. أين الاختلاف؟','For the same tag, two documents say JB-3 / AI-6 and JB-8 / AI-6. Where is the mismatch?'),t('الصندوق','Junction box'),t('قناة الدخل','Input channel'),'JB-3 ≠ JB-8 · AI-6 = AI-6')
 })[id];
}
export function practiceCheck(id,t){
 const n=numberCheck,p=pickCheck;
 return ({
  protection:n(t('في نموذج CT مثالي نسبته 600/5، ما التيار الابتدائي المكافئ لقراءة 2.5 A؟','An ideal 600/5 CT model reads 2.5 A secondary. What is the equivalent primary current?'),300,'A',t('المعامل 120. نصف التيار الثانوي المقنن يقابل 300 A.','The factor is 120. Half rated secondary corresponds to 300 A.')),
  loop:n(t('مرسل خطي مداه 10 إلى 50 bar وإشارته 4–20 mA. ماذا تمثل 8 mA؟','A 4–20 mA linear scale covers 10 to 50 bar. What value does 8 mA represent?'),20,'bar',t('ربع المدى يضيف 10 إلى البداية 10.','One quarter of the span adds 10 to the lower endpoint of 10.')),
  logic:p(t('طلب 1، سماح 0، أمر 0. ماذا تدعم هذه اللقطة إذا كان الأمر يتطلب الطلب والسماح معاً؟','Request 1, permissive 0, command 0. What does the snapshot support if a command requires both?'),t('لم يتحقق شرط السماح في هذه اللقطة','The permissive was absent at that instant'),t('المحرك تالف حتماً','The motor definitely failed'),t('القيم تفسّر غياب الأمر في النموذج فقط.','The values explain the missing command in this model only.')),
  pump:n(t('قراءة دخول وخروج افتراضية 2 و7 bar ثم 3 و6 bar. بكم انخفض فرق الضغط؟','Simulated inlet and outlet are 2 and 7 bar, then 3 and 6 bar. By how much did the differential drop?'),2,'bar',t('الفرق تغيّر من 5 إلى 3.','The differential went from 5 to 3.')),
  power:n(t('نصف ساعة عند 12 MW وساعة ونصف عند 4 MW. ما متوسط القدرة؟','Half an hour at 12 MW and 1.5 hours at 4 MW. What is the average power?'),6,'MW',t('الطاقة 6 + 6 = 12 MWh خلال ساعتين.','Energy is 6 + 6 = 12 MWh over two hours.')),
  commission:p(t('يتفق سجلان على PT-8 وJB-3 ويختلفان بين AI-4 وAI-7. ما المطلوب توضيحه؟','Two lists agree on PT-8 and JB-3, but show AI-4 and AI-7. What needs clarification?'),t('تخصيص قناة الإدخال','Input channel assignment'),t('هوية صندوق الربط','Junction box identity'),t('رقم صندوق الربط ثابت والقناة مختلفة.','The box number is the same. The channel is different.')),
  english:p(t('أي جملة تسلّم مهمة بوضوح؟','Which handover assigns a clear follow-up?'),'Ali will review the log by 14:00.','The log needs attention soon.',t('المهمة والاسم والموعد محددة.','It names the owner, action and deadline.')),
  bids:n(t('ميزانية 500 وحدة. عرض مطابق في الموعد بمبلغ 420 وشحن 35. كم يبقى؟','Budget 500 units. An eligible on-time offer costs 420 plus 35 freight. How much remains?'),45,t('وحدة','units'),t('التكلفة الواصلة 455، والمتبقي 45.','Delivered cost is 455, leaving 45.')),
  sql:p(t('كيف ترتب أحدث الأحداث أولاً حسب عمود event_time؟','How do you sort newest events first by event_time?'),'ORDER BY event_time DESC','ORDER BY event_time ASC',t('الترتيب التنازلي يضع الأوقات الأحدث أولاً.','Descending order puts later timestamps first.'))
 })[id];
}

// Each row gives a simulated record, a reading task and a fresh check.
// These are documentation exercises. They specify no equipment acceptance limits.
export function equipmentWork(t){
 const n=numberCheck,p=pickCheck;
 return {
  breaker:[
   ['CB-2 · IR 1.4 GΩ',t('ميّز مقاومة العزل عن مقاومة التلامس. اكتب المكافئ بوحدة MΩ.','Separate insulation from contact resistance. Rewrite this entry in MΩ.'),n(t('ما مكافئ 2.6 GΩ بوحدة MΩ؟','Convert 2.6 GΩ to MΩ.'),2600,'MΩ','1 GΩ = 1,000 MΩ')],
   ['CB-2 · L1 43 µΩ · L2 47 µΩ',t('اربط كل قراءة بالقطب واحسب الفرق المطلق.','Pair each reading with its pole and calculate the absolute difference.'),n(t('ما الفرق المطلق بين 52 و45 µΩ؟','What is the absolute gap between 52 and 45 µΩ?'),7,'µΩ','|52 − 45| = 7 µΩ')],
   ['CB-2 · 09:08:11.010 CMD · 09:08:11.085 FB',t('رتّب الأمر وإشارة الوضع واحسب الفاصل على ساعة واحدة.','Order the command and position indication on a single clock. Compute the interval.'),n(t('ضمن الثانية نفسها، من 120 إلى 198 ms. كم الفاصل؟','Within one second the stamps are 120 and 198 ms. What is the interval?'),78,'ms','198 − 120 = 78 ms')],
   ['CB-2 · TRIP CMD 1 · AUX ? ',t('افصل سجل أمر الفصل عن إثبات تغيّر الوضع. حدّد الدليل الناقص.','Separate the trip command from proof of position. Identify the missing evidence.'),p(t('ظهر أمر فصل فقط. أي سجل يوضح الوضع بعده؟','Only a trip command is logged. Which record would clarify the subsequent position?'),t('إشارة وضع مؤرخة','Timestamped position indication'),t('نسخة من نص الأمر','A copy of the command text'),t('الدليل المستقل هو إشارة الوضع مع وقتها.','An independent position indication needs its own timestamp.'))],
   p(t('تقرير CB يسجل 42 µΩ و1.8 GΩ. أين تضع 42 µΩ في هذا النموذج؟','A CB record shows 42 µΩ and 1.8 GΩ. Where does 42 µΩ belong in this template?'),t('مقاومة التلامس','Contact resistance'),t('مقاومة العزل','Insulation resistance'),t('يستخدم النموذج µΩ للتلامس وGΩ للعزل.','This template uses µΩ for contacts and GΩ for insulation.'))
  ],
  transformer:[
   ['T-4 · tap 3 · 6600 / 440 V',t('دوّن موضع المأخذ واقسم القيمة الأولى على الثانية مع توحيد الوحدة.','Record the tap and divide the first value by the second in equal units.'),n(t('في المثال المثالي 11000/440 V، كم النسبة العددية؟','In an ideal 11000/440 V example, what is the numerical ratio?'),25,'','11000 ÷ 440 = 25')],
   ['T-4 · HV-A 0.32 Ω · 25 °C',t('حدّد الملف والطور ووحدة القياس ودرجة الحرارة في السجل.','Identify winding, phase, units and recorded temperature.'),n(t('حوّل 0.45 Ω إلى mΩ.','Convert 0.45 Ω to mΩ.'),450,'mΩ','0.45 × 1000 = 450')],
   ['T-4 · HV/E 620 MΩ · LV/E 540 MΩ',t('انقل القراءتين مع طرفي كل قياس لتجنب تبديل الصفوف.','Transcribe both readings with their measurement pairs to avoid swapping rows.'),p(t('أي سجل يحفظ طرفي قياس العزل؟','Which entry preserves the insulation measurement pair?'),'T-5 · HV/E · 580 MΩ','T-5 · 580 MΩ',t('يشير HV/E إلى طرفي السجل.','HV/E identifies the pair in this record.'))],
   ['T-4 · A tap 2 · B tap 4',t('اعرض موضع المأخذ بجانب كل نسبة واشرح أثر اختلاف أساس المقارنة.','Place the tap beside each ratio and identify why the two records differ in context.'),p(t('للمقارنة مع المأخذ 5، أي صف يحمل نفس الموضع؟','Which row matches a reference at tap 5?'),'T-6 · tap 5','T-6 · tap 3',t('طابق موضع المأخذ قبل مقارنة النسب.','Match the tap before comparing ratios.'))],
   p(t('نسبتان للمحول نفسه عند مأخذين مختلفين. ما الذي ينقص المقارنة؟','Two ratios for one transformer were logged at different taps. What is missing for comparison?'),t('مرجع لكل موضع مأخذ','A reference for each tap'),t('متوسط النسبتين فقط','Only their average'),t('الموضع جزء من تعريف النسبة المرجعية.','Tap position is part of the reference ratio definition.'))
  ],
  motor:[
   ['M-3 · IR 890 MΩ · 22 °C',t('اكتب وحدة العزل ودرجة الحرارة بمعزل عن قراءات الملفات.','Record insulation units and temperature separately from winding readings.'),n(t('كم تساوي 1.1 GΩ بوحدة MΩ؟','What is 1.1 GΩ in MΩ?'),1100,'MΩ','1.1 × 1000 = 1100')],
   ['M-3 · U 380 mΩ',t('طابق الرمز U وحوّل القراءة إلى وحدة النموذج Ω.','Match the U label and convert to the template unit Ω.'),n(t('حوّل 250 mΩ للملف U إلى Ω.','Convert winding U at 250 mΩ to Ω.'),0.25,'Ω','250 ÷ 1000 = 0.25')],
   ['M-3 · V 0.39 Ω · U 0.38 Ω',t('قارن V مع U بذات الوحدة واكتب أيهما أعلى في السجل.','Compare V and U in the same unit and note which record is higher.'),n(t('V يساوي 410 mΩ وU يساوي 390 mΩ. ما الفرق المطلق؟','V is 410 mΩ and U is 390 mΩ. What is the absolute difference?'),20,'mΩ','410 − 390 = 20')],
   ['M-3 · U 0.38 · V 0.39 · W —',t('ميّز القراءة المفقودة عن الصفر وحدّد مرجعاً لاستكمالها.','Distinguish a missing value from zero. Identify a record to request.'),p(t('خانة W فارغة. كيف توثقها؟','W is blank. How should it be recorded?'),t('مفقودة بانتظار المصدر','Missing, awaiting the source'),'0 Ω',t('لا توجد قيمة مقاسة في الصف.','The row contains no measurement.'))],
   n(t('قيم U وV وW هي 402 و409 و400 mΩ. ما المدى بين الأعلى والأدنى؟','U, V and W read 402, 409 and 400 mΩ. What is the spread?'),9,'mΩ','409 − 400 = 9')
  ],
  cable:[
   ['C-10 · A1 → B1 · continuity recorded',t('تتبع موصلاً واحداً بين طرفيه واكتب حدود ما يثبته السجل.','Trace one conductor between its two ends. State what this entry establishes.'),p(t('ماذا يوثق سجل الاستمرارية فقط؟','What does a continuity entry alone document?'),t('حالة المسار المحدد','The stated path continuity'),t('قيمة مقاومة العزل','The insulation resistance value'),t('العزل له سجل قياس منفصل.','Insulation has a separate measurement record.'))],
   ['C-10 · 1/E 480 MΩ · 2/E 490 MΩ',t('اربط كل قيمة بالموصل والمرجع. اكتب الوحدة مع كل قيمة.','Associate each number with its conductor and reference. Include units for both.'),n(t('قراءة 3/E تساوي 0.72 GΩ. اكتبها بوحدة MΩ.','A 3/E record shows 0.72 GΩ. Express this in MΩ.'),720,'MΩ','0.72 × 1000 = 720')],
   ['C-10 · 0.18 Ω / 60 m',t('في هذا النموذج الخطي، احسب مقاومة كل متر واشرح فرضية ثبات المقطع.','Use this linear example to find resistance per metre. Explain the uniform-section assumption.'),n(t('موصل افتراضي 0.6 Ω لطول 200 m. كم mΩ لكل متر؟','A fictional conductor is 0.6 Ω over 200 m. How many mΩ per metre?'),3,'mΩ/m','600 ÷ 200 = 3')],
   ['C-10 · A3 ↔ B3 · list A3 ↔ B8',t('حدّد الطرف المتطابق والطرف المتعارض وسجّل السؤال المفتوح.','Find the matching end and the conflicting end. Write down the open question.'),p(t('القائمة A4 إلى B5 والبطاقة A4 إلى B7. أي طرف مختلف؟','List A4 to B5, label A4 to B7. Which end differs?'),'B','A','B5 ≠ B7')],
   p(t('أي سطر يصف مقاومة الموصل حسب نموذج الكابل؟','Which line is conductor resistance in the cable template?'),'R conductor · 0.8 Ω','IR · 360 MΩ',t('تميّز تسمية الموصل ووحدته هذا الصف عن العزل.','The conductor label and unit identify this row.'))
  ],
  ct:[
   ['CT-5 · core 1 · 800/5 A',t('حدّد الابتدائي والثانوي واحسب عامل التحويل المثالي.','Identify primary and secondary ratings and calculate the ideal factor.'),n(t('ما عامل التحويل المثالي لنسبة 750/5؟','What is the ideal factor for 750/5?'),150,'','750 ÷ 5 = 150')],
   ['CT-5 · P1/S1 · drawing P1/S2',t('سجّل اختلاف رموز الأطراف دون استنتاج التوصيل الحقيقي.','Log the terminal label discrepancy without inferring physical wiring.'),p(t('وثيقتان تعرضان P1/S1 وP1/S2. أين التعارض؟','Two records show P1/S1 and P1/S2. Where is the conflict?'),t('رمز الطرف الثانوي','Secondary terminal label'),t('قيمة التيار الابتدائي','Primary current rating'),'S1 ≠ S2')],
   ['CT-5 · core 2 · 640 mΩ',t('اربط مقاومة الملف برقم القلب واكتب المكافئ بالأوم.','Pair winding resistance with its core and rewrite it in ohms.'),n(t('حوّل 825 mΩ إلى Ω.','Convert 825 mΩ to Ω.'),0.825,'Ω','825 ÷ 1000 = 0.825')],
   ['CT-5 · C1 metering · C2 protection',t('أنشئ صفاً لكل قلب واربط وظيفته بمعرّفه كما ورد في المثال.','Create one line per core and match its function to the example ID.'),p(t('في سجل افتراضي C3 للقياس وC4 للحماية، ما معرّف قلب القياس؟','In a fictional list C3 is metering and C4 is protection. Which ID is metering?'),'C3','C4',t('الوظيفة تؤخذ من هذا السجل ولا تُعمم على محولات أخرى.','The assignment belongs to this particular record.'))],
   p(t('لنفس CT يوجد قلبان بالنسبة نفسها. ما الحقل الذي يفصل بينهما؟','Two cores in the same CT share a ratio. Which field distinguishes them?'),t('معرّف القلب','Core ID'),t('النسبة فقط','Ratio alone'),t('قد تتكرر النسبة بين قلبين مختلفين.','A ratio can occur on multiple cores.'))
  ]
 };
}
