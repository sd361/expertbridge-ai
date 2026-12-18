// Original, paired Arabic/English lessons. IDs remain stable across translations.
const lesson = (name, body, task, question, options, answer, why) => ({name, body, task, question, options, answer, why});
export const courses = [
 {id:'loop', category:'electrical',title:['قراءة إشارات القياس','Reading instrument signals'],sub:['حوّل التيار إلى قيمة هندسية وتحقق من النتيجة.','Convert a current into an engineering value and check it.'],units:[
 lesson(['من التيار إلى النسبة','From current to percentage'],
 ['تخيّل مرسل ضغط خطّي عند أدنى قراءة. يرسل 4 mA. وعند أعلى قراءة يرسل 20 mA. الفرق بينهما 16 mA. حتى تحسب النسبة، اطرح 4 من التيار ثم اقسم على 16 واضرب في 100.','A linear pressure transmitter sends 4 mA at the low end and 20 mA at the high end. The span is 16 mA. Subtract 4 from the measured current, divide by 16 and multiply by 100.'],
 ['حرّك المؤشر إلى 12 mA. لاحظ كيف يقابل منتصف الإشارة 50% من المدى.','Move the slider to 12 mA. The midpoint corresponds to 50% of the span.'],
 ['إذا كانت القراءة 8 mA، شكد تكون النسبة؟','What percentage does 8 mA represent?'],[['20%','20%'],['25%','25%'],['40%','40%']],1,
 ['بعد طرح 4 يبقى 4، وهذا ربع المدى البالغ 16.','Subtract 4 to get 4, one quarter of the 16 mA span.']),
 lesson(['تحديد ضغط الخط','Calculating line pressure'],
 ['مدى القياس هنا من 0 إلى 10 bar. اضرب الكسر من المدى في فرق الضغط وأضف الحد الأدنى. عند 12 mA يكون الكسر 0.5 فيصير الضغط 5 bar.','The instrument range is 0 to 10 bar. Multiply the fraction of span by the pressure span, then add the lower limit. At 12 mA the fraction is 0.5 and the pressure is 5 bar.'],
 ['جرّب 16 mA بالمحاكي، ثم قارن الناتج بحسابك.','Try 16 mA in the simulator. Compare the result with your calculation.'],
 ['على مدى من 0 إلى 10 bar، ما الضغط عند 16 mA؟','On a 0 to 10 bar range, what does 16 mA mean?'],[['8 bar','8 bar'],['6 bar','6 bar'],['7.5 bar','7.5 bar']],2,
 ['النسبة 75% لأن 12 ÷ 16 = 0.75. نضربها في 10 فنحصل على 7.5 bar.','The fraction is 12 ÷ 16 = 0.75. Multiplying by 10 gives 7.5 bar.']),
 lesson(['عندما يبدأ المدى فوق الصفر','A non-zero lower limit'],
 ['على مدى 20 إلى 100 bar يبلغ فرق الضغط 80 bar. منتصف المدى هو 20 زائد نصف 80، أي 60 bar. النسبة نفسها تعطي قيماً مختلفة حسب المدى.','For a range of 20 to 100 bar the span is 80 bar. Halfway is 20 plus half of 80, which is 60 bar. The same percentage can represent different values on different ranges.'],
 ['اكتب الحد الأدنى والحد الأعلى بجانب أي قراءة قبل تحويلها.','Write down both endpoints before converting the reading.'],
 ['على مدى 20 إلى 100 bar، ما الضغط عند 8 mA؟','For a 20 to 100 bar range, what does 8 mA mean?'],[['40 bar','40 bar'],['25 bar','25 bar'],['20 bar','20 bar']],0,
 ['ربع فرق الضغط يساوي 20 bar. أضف البداية 20 فتحصل على 40 bar.','A quarter of the 80 bar span is 20. Adding the lower limit of 20 gives 40 bar.'])]},
 {id:'english',category:'english',title:['الإنجليزية لتسليم الوردية','English for shift handover'],sub:['صِف ملاحظة، حدّد وقتها، واتفق على المتابعة.','Report an observation, establish the time and agree on follow-up.'],units:[
 lesson(['وصف الملاحظة','Report an observation'],
 ['اكتب ما شاهدته بوقت محدد. عبارة “The pump stopped at 09:15” تصف حدثاً واضحاً. تسمية السبب تحتاج إلى دليل منفصل.','Describe what you observed at a specific time. “The pump stopped at 09:15” describes an event. A claim about its cause needs separate evidence.'],
 ['اكتب جملة إنجليزية فيها جهاز وفعل ووقت.','Write a sentence with one asset, one verb and a time.'],
 ['أي جملة تسجّل حدثاً واضحاً؟','Which sentence records a clear event?'],[['Maybe a fault.','Maybe a fault.'],['The alarm appeared at 08:10.','The alarm appeared at 08:10.'],['Bad equipment.','Bad equipment.']],1,
 ['الجملة تحدّد الحدث ووقته، ويمكن مقارنتها بالسجل.','It gives both the event and the time, so it can be compared with the log.']),
 lesson(['التعبير عن حالة مستمرة','Describe an ongoing state'],
 ['استخدم since مع نقطة بداية. مثلاً “The alarm has been active since 07:30.” واستخدم for مع مدة مثل “for two hours”.','Use since with a starting point, as in “The alarm has been active since 07:30.” Use for with a duration, as in “for two hours”.'],
 ['عبّر عن انتظار بدأ الساعة التاسعة.','Describe a wait that started at nine.'],
 ['We have been waiting ___ 09:00.','We have been waiting ___ 09:00.'],[['for','for'],['during','during'],['since','since']],2,
 ['الساعة التاسعة نقطة بداية، لذلك نستخدم since.','09:00 is a starting point, so we use since.']),
 lesson(['تحديد المسؤول والموعد','Assign follow-up'],
 ['اختم تسليم الوردية بشخص وإجراء وموعد. مثال “Ali will update the log by noon.”','End the handover with a person, an action and a deadline. For example, “Ali will update the log by noon.”'],
 ['اختر إجراءً واحداً واكتب من يتابعه ومتى.','Choose one action and write who will follow up and when.'],
 ['أي متابعة مكتملة؟','Which handover action is complete?'],[['Sara will send the report by 15:00.','Sara will send the report by 15:00.'],['Soon.','Soon.'],['Check later.','Check later.']],0,
 ['نعرف من سيرسل التقرير ومتى.','We know who will send the report and by when.'])]},
 {id:'bids',category:'contracts',title:['مقارنة عروض المورّدين','Comparing supplier bids'],sub:['وحّد نطاق العرض واحسب الكلفة الكلية للمقارنة.','Align the scope and compare delivered costs.'],units:[
 lesson(['حدود العرض','Scope of supply'],
 ['عرضان لشراء مضخة. الأول يشمل النقل والثاني يستثنيه. سجّل العناصر المشمولة والمستثناة والمجهولة في جدول قبل مقارنة السعر.','Two suppliers quote for a pump. One includes freight and one excludes it. Record included, excluded and unknown items in a table before comparing prices.'],
 ['حدّد وين تسجّل النقل إذا لم يذكره المورّد.','Decide how to classify freight if a bidder never mentions it.'],
 ['المورّد لم يذكر النقل. شنو تسجّل؟','Freight is missing from a quote. How do you record it?'],[['مشمول','Included'],['يحتاج استيضاح','Needs clarification'],['مجاني','Free']],1,
 ['غياب المعلومة يستدعي استيضاحاً مكتوباً حتى تكون المقارنة عادلة.','An omitted item calls for written clarification to compare on equal terms.']),
 lesson(['تكلفة التسليم','Delivered cost'],
 ['في مثال مبسّط نضيف سعر الوحدة مضروباً في الكمية إلى تكلفة النقل لمرة واحدة. نفترض العملة والضرائب والشروط الأخرى متطابقة.','In this simplified example, add unit price times quantity to the one-time freight cost. Currency, taxes and other terms are identical.'],
 ['احسب قيمة عشر قطع بسعر 50 للقطعة ونقل 30 للطلب.','Price ten items at 50 each plus 30 freight per order.'],
 ['شنو إجمالي المثال؟','What is the total?'],[['530','530'],['800','800'],['500','500']],0,
 ['نضيف أجور النقل مرة واحدة إلى 500.','Add the one-time freight charge to 500.']),
 lesson(['توثيق القرار','Record a recommendation'],
 ['افترض أن المشروع يحتاج التسليم خلال 30 يوماً. عرض أقل كلفة بمدة 60 يوماً يترك فرقاً يجب توثيقه مع أثره على المشروع.','Suppose a project needs delivery in 30 days. A cheaper bid with 60-day delivery leaves a gap to document along with its impact.'],
 ['اكتب سطراً يتضمن متطلباً وانحرافاً وأثره.','Write one line with a requirement, a deviation and its effect.'],
 ['بكم يوم يتجاوز العرض المدة المطلوبة؟','How many days over the requested lead time is this offer?'],[['60','60'],['90','90'],['30','30']],2,
 ['الفرق بين مدة العرض والمدة المطلوبة يساوي 30 يوماً.','Subtract the requested 30 days from the quoted 60 days.'])]},
 {id:'sql',category:'software',title:['أساسيات SQL للأعطال','SQL for fault logs'],sub:['استخرج الأعطال المفتوحة ورتّبها حسب الأولوية.','Filter open records and sort by priority.'],units:[
 lesson(['اختيار الأعمدة','Selecting columns'],
 ['في جدول faults يحتوي كل صف على عطل. الاستعلام SELECT tag, status FROM faults يعرض رمز الجهاز وحالة العطل لكل صف.','In the faults table each row represents a fault. SELECT tag, status FROM faults shows the asset tag and fault status for each row.'],
 ['حدّد الحقول التي تريد إظهارها في سجل مختصر.','Pick fields for a short handover report.'],
 ['أي كلمة تبدأ استعلام القراءة هنا؟','Which keyword starts this read query?'],[['INSERT','INSERT'],['UPDATE','UPDATE'],['SELECT','SELECT']],2,
 ['تحدد SELECT الأعمدة التي تريد استرجاعها.','SELECT specifies the columns to retrieve.']),
 lesson(['تصفية الأعطال','Filtering rows'],
 ["أضف WHERE status = 'Open' للاستعلام حتى تشوف السجلات المفتوحة فقط. يبقى محتوى الجدول كما هو.","Add WHERE status = 'Open' to show only open records. The table contents remain unchanged."],
 ['تخيّل ثلاث حالات بالترتيب Open وClosed وOpen.','Imagine three records in order, Open, Closed and Open.'],
 ['كم صف يرجع عند اختيار Open؟','How many rows match Open?'],[['2','2'],['3','3'],['1','1']],0,
 ['الصفان الأول والثالث يطابقان الشرط.','The first and third rows satisfy the condition.']),
 lesson(['ترتيب الأولوية','Sorting by priority'],
 ['إذا مثّل الرقم 1 أعلى أولوية، استخدم ORDER BY priority ASC حتى يظهر أصغر رقم أولاً.','If priority 1 is most urgent, use ORDER BY priority ASC to return the smallest number first.'],
 ['رتّب الأرقام 3 و1 و2 تصاعدياً.','Sort 3, 1 and 2 in ascending order.'],
 ['أي قيمة تظهر أولاً؟','Which value appears first?'],[['3','3'],['1','1'],['2','2']],1,
 ['الترتيب التصاعدي يبدأ بأصغر قيمة.','Ascending order starts with the smallest value.'])]}
];
export const unitKey=(course,index)=>course.id+'-'+index;
export const lookup = id => courses.flatMap(c=>c.units.map((u,i)=>({c,u,i,key:unitKey(c,i)}))).find(x=>x.key===id);
export const scaled=(ma,lo=0,hi=10)=>lo+(Math.min(20,Math.max(4,ma))-4)/16*(hi-lo);
export function nextLesson(progress,preferred) {
 const order=[...courses].sort((a,b)=>Number(b.id===preferred)-Number(a.id===preferred));
 const all=order.flatMap(c=>c.units.map((_,i)=>unitKey(c,i)));
 return all.find(k=>progress[k]===false)||all.find(k=>progress[k]!==true)||null;
}
