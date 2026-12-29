// Original teaching diagrams. Conceptual only; no settings or site procedures.
const p=(ar,en)=>[ar,en];
const flow=(title,items,note)=>({type:'flow',title,items,note});
const table=(title,headers,items,note)=>({type:'table',title,headers,items,note});
const examples={
 'operation-electrical-pms-study-capability':[
 {type:'capability',title:p('كيف تقرأ منحنى القدرة؟','How to read a capability curve'),note:p('رسم تخطيطي أصلي لمولد افتراضي 50 MVA عند الجهد المقنن. المنطقة الخضراء مثال تعليمي غير مستمد من معدة حقيقية. الدائرة المتقطعة تمثل حد تيار الاستاتور النظري فقط؛ نقاط A وB متساوية في MVA، وليست بالضرورة مسموحة.','Original schematic for a fictional 50 MVA generator at rated voltage. The green region is illustrative, not an actual machine curve. The dashed arc is the theoretical stator-current limit only; A and B have equal MVA but are not necessarily permissible.')},
 table(p('المثال: 40 MW و20 MVAr','Example: 40 MW and 20 MVAr'),[p('البند','Quantity'),p('الحساب','Calculation')],[[p('القدرة الظاهرية','Apparent power'),p('√(40² + 20²) = 44.72 MVA','√(40² + 20²) = 44.72 MVA')],[p('أقصى Q نظري عند 40 MW','Theoretical Q at 40 MW'),p('√(50² − 40²) = 30 MVAr','√(50² − 40²) = 30 MVAr')],[p('هامش التصدير النظري','Theoretical export headroom'),p('30 − 20 = 10 MVAr','30 − 20 = 10 MVAr')]],p('هذه القيم مبنية على حد الاستاتور فقط؛ لا تعتبرها احتياطياً مؤكداً.','Stator-only values; not confirmed deliverable reserve.')),
 table(p('وظائف التحكم والحماية','Control and protection functions'),[p('الوظيفة','Function'),p('المسؤولية','Responsibility')],[[p('Governor','Governor'),p('MW والسرعة / التردد','MW and speed/frequency')],[p('AVR','AVR'),p('الجهد والإثارة وQ','Voltage, excitation and Q')],[p('OEL / UEL','OEL / UEL'),p('حدود الإثارة، لا تعني Trip بالضرورة','Excitation limits; not necessarily a trip')],[p('40 / 24 / 78 / 49','40 / 24 / 78 / 49'),p('وظائف حماية مستقلة حسب التصميم','Independent protection functions per design')],[p('PMS','PMS'),p('توزيع القدرة ضمن الحدود المتاحة','Dispatch within available capability')]],p('منحنى التشغيل الفعلي يتطلب تنسيق المحددات والحمايات وقيود الشبكة.','Actual operating capability requires coordination of limiters, protection and network constraints.'))],

 'operation-electrical-pms-study-power':[
 table(p('مثلث القدرة بالأرقام','Power triangle worked example'),[p('الكمية','Quantity'),p('القيمة والمعنى','Value and meaning')],[
 [p('P — القدرة الفعالة','P — active power'),p('80 MW · شغل فعلي','80 MW · useful work')],
 [p('Q — القدرة غير الفعالة','Q — reactive power'),p('60 MVAr · دعم المجال والجهد','60 MVAr · field and voltage support')],
 [p('S — القدرة الظاهرية','S — apparent power'),p('√(80² + 60²) = 100 MVA','√(80² + 60²) = 100 MVA')],
 [p('PF — معامل القدرة','PF — power factor'),p('80 ÷ 100 = 0.8','80 ÷ 100 = 0.8')]],p('القدرة الظاهرية ترتبط بتيار المولد؛ لا تجمع MW وMVAr جمعاً حسابياً.','Apparent power relates to generator current; do not add MW and MVAr arithmetically.')),
 flow(p('مسار تحويل الطاقة إلى MW','How energy becomes MW'),[p('الوقود','Fuel'),p('عزم التوربين','Turbine torque'),p('عمود المولد','Generator shaft'),p('قدرة فعالة MW','Active power (MW)')],p('على شبكة قوية، يمكن أن ترتفع القدرة مع بقاء السرعة تقريباً ثابتة.','On a strong grid, power can increase while speed stays almost constant.')),
 flow(p('مسار التحكم بالـ MVAr','Reactive-power control chain'),[p('مرجع الجهد / Q','Voltage / Q reference'),p('AVR · منظم الجهد','AVR · voltage regulator'),p('تيار إثارة الروتور','Rotor field current'),p('تبادل MVAr','MVAr exchange')],p('تتحكم الإثارة بتبادل Q ضمن حدود المعدة؛ اتجاه الإشارة يتبع اتفاقية القياس.','Excitation governs Q exchange within equipment limits; sign follows metering convention.'))],
 'operation-electrical-pms-study-modes':[
 table(p('قارن وضعَي الشبكة والجزيرة','Compare grid and island modes'),[p('المتغير','Variable'),p('شبكة قوية','Strong grid'),p('جزيرة','Island')],[
 [p('تأثير زيادة العزم','More torque'),p('MW يزداد','MW rises'),p('استعادة توازن التردد','Frequency balance')],
 [p('تأثير زيادة الإثارة','More excitation'),p('تبادل Q يتغير','Q exchange changes'),p('دعم جهد الباص','Bus voltage support')]],p('التأثيرات مترابطة؛ هذه الصورة التقريبية وليست إعدادات تشغيلية.','Effects are coupled; this is a simplified comparison, not settings.'))],
 'operation-electrical-pms-study-fault-support':[
 flow(p('لماذا يتغير الاستقرار بعد عطل؟','Why stability changes after a fault'),[p('هبوط جهد الشبكة','Grid voltage dip'),p('انخفاض نقل MW','Reduced MW transfer'),p('اختلال العزم مؤقتاً','Temporary torque imbalance'),p('تغير زاوية الروتور','Rotor-angle change')],p('فصل العطل مسؤولية الحماية. تعافي الجهد لا يثبت وحده استقرار المولد.','Protection clears faults. Voltage recovery alone does not prove generator stability.')),
 flow(p('كيف يدعم AVR استعادة الجهد؟','How AVR supports voltage recovery'),[p('اكتشاف هبوط الجهد','Sense voltage dip'),p('طلب إثارة أعلى','Raise excitation demand'),p('دعم التيار غير الفعال','Reactive current support'),p('تعافي الجهد بعد الفصل','Post-clearing voltage recovery')],p('الـ MVAr المقاس قد لا يرتفع عند هبوط الجهد بشدة رغم ارتفاع التيار.','Measured MVAr may not increase during a severe voltage dip even when current increases.')),
 table(p('ثلاث وظائف لا تخلط بينها','Distinguish three functions'),[p('النظام','System'),p('الهدف','Purpose')],[[p('AVR','AVR'),p('الجهد والإثارة','Voltage and excitation')],[p('PSS','PSS'),p('تخميد تذبذب القدرة','Damping power oscillations')],[p('Protection','Protection'),p('كشف وفصل العطل','Detect and clear fault')]],p('PSS لا يستبدل الحماية ولا إدارة الأحمال.','PSS does not replace protection or load management.'))],
 'operation-electrical-pms-study-excitation':[
 flow(p('تفسير Overexcited','Understanding overexcitation'),[p('زيادة الإثارة عن نقطة PF=1','Excitation above unity-PF point'),p('زيادة مجال الروتور','Stronger rotor field'),p('تصدير Q عادةً','Usually export Q')],p('التشغيل Overexcited طبيعي ضمن منحنى القدرات؛ لا يعني تجاوز الحد.','Overexcited operation is normal inside the capability curve; it does not mean exceeding a limit.'))],
 'operation-electrical-pms-study-underexcitation':[
 flow(p('تفسير Underexcited','Understanding underexcitation'),[p('خفض الإثارة عن نقطة PF=1','Excitation below unity-PF point'),p('انخفاض المجال','Reduced field'),p('امتصاص Q عادةً','Usually absorb Q')],p('الامتصاص المسموح ليس فقد الإثارة. افحص الطلب والتيار والحدود.','Permitted absorption is not loss of field. Compare demand, current and limits.'))],
 'construction-electrical-relay-ct-design':[
 table(p('تحويل التيار بالـ CT','CT current conversion'),[p('الكمية','Quantity'),p('مثال','Example')],[[p('نسبة CT','CT ratio'),p('600 / 5 A','600 / 5 A')],[p('معامل التحويل','Ratio factor'),p('600 ÷ 5 = 120','600 ÷ 5 = 120')],[p('تيار ثانوي','Secondary current'),p('3 A','3 A')],[p('التيار الابتدائي النظري','Ideal primary current'),p('3 × 120 = 360 A','3 × 120 = 360 A')]],p('المثال يفترض عدم التشبع وعرض القراءة بالثانوي.','Assumes no saturation and secondary-scale display.'))],
 'commissioning-electrical-relay-differential':[
 flow(p('منطقة الحماية التفاضلية','Differential protection zone'),[p('CT عند طرف أول','CT at first boundary'),p('المعدة داخل المنطقة','Protected equipment'),p('CT عند طرف ثانٍ','CT at second boundary')],p('مقارنة التيارات بعد توحيد النسبة والقطبية. حدود CT تحدد المنطقة.','Compare currents after ratio/polarity compensation. CTs define zone boundaries.'))],
 'construction-electrical-pms-architecture':[
 flow(p('طبقات منظومة PMS','PMS architecture layers'),[p('معدات الحقل والريليات','Field devices and relays'),p('شبكة الاتصال','Communications network'),p('RTU / PLC','RTU / PLC'),p('Server / HMI','Server / HMI')],p('مسار القياس والأوامر ليس بالضرورة متماثلاً. تحقق من الجودة والصلاحية وملكية التحكم.','Measurement and command paths may differ. Check quality, permission and control ownership.'))],
 'operation-mechanical-turbines-study-governor-physics':[
 flow(p('من السرعة إلى الوقود','From speed to fuel'),[p('مرجع السرعة أو الحمل','Speed or load reference'),p('Governor · الحاكم','Governor'),p('طلب الوقود','Fuel demand'),p('العزم والقدرة','Torque and power')],p('المحافظات والحدود التشغيلية قد تقيد طلب الوقود.','Operating limits may constrain fuel demand.'))],
 'operation-mechanical-turbines-study-fsr-mark':[
 flow(p('منطق التحكم ومسار الحركة','Control logic and motion'),[p('طلب السرعة / الحمل','Speed / load request'),p('محددات الوقود FSR','FSR limit selection'),p('الأمر إلى الصمام','Valve command'),p('Feedback · وضع الصمام','Valve position feedback')],p('FSR ليس قياس تدفق الوقود أو MW؛ لا يوجد تحويل عام ثابت.','FSR is not fuel-flow or MW measurement; there is no universal conversion.'))],
 'operation-mechanical-turbines-study-dln-modes':[
 ...[p('مسار الوقود الأول فقط / اللهب أولي','Primary fuel only / first-zone flame'),p('المساران / اللهب في المنطقتين','Both fuel paths / two flame zones'),p('المسار الثاني فقط / اللهب ثانوي','Secondary fuel only / second-zone flame'),p('المساران / الخلط أولاً والاحتراق ثانياً','Both paths / upstream mixing, downstream flame')].map((mode,i)=>table(p('توزيع الوقود ومكان اللهب · DLN-1 المرجعي','Fuel distribution and flame location · reference DLN-1'),[p('الوضع','Mode'),p('الوقود واللهب','Fuel and flame')],[[p(['Primary','Lean-Lean','Secondary','Premix'][i],['Primary','Lean-Lean','Secondary','Premix'][i]),mode]],p('فلسفة احتراق تعليمية، ليست تعليمات تحويل أو حدود تشغيل. الطرازات الأخرى تختلف.','Conceptual combustion teaching, not transfer instructions or operating limits. Other designs differ.')))],
 'commissioning-instrumentation-loops-loop-evidence':[
 flow(p('تتبّع الإشارة من الحقل للشاشة','Trace signal from field to screen'),[p('الحساس / Transmitter','Sensor / transmitter'),p('JB والكابل','JB and cable'),p('I/O','I/O'),p('PLC / DCS','PLC / DCS'),p('HMI','HMI')],p('قارن القيمة وهوية الإشارة عند كل واجهة؛ الشاشة وحدها لا تحدد مكان الخلل.','Compare signal identity and value at each interface; screen alone does not locate a fault.'))],
 'mg-earned-evm-analysis':[
 table(p('الفرق بين ثلاث قيم','Distinguish three values'),[p('المصطلح','Term'),p('المعنى','Meaning')],[[p('PV','PV'),p('القيمة المخططة للعمل','Planned value')],[p('EV','EV'),p('قيمة العمل المنجز بأسعار الخطة','Earned value at budget basis')],[p('AC','AC'),p('الكلفة الفعلية','Actual cost')]],p('قارن القيم على نفس تاريخ القياس ونطاق العمل.','Compare on the same status date and scope.'))]
};
const construction=[
 flow(p('مسار الاختيار الهندسي','Design selection path'),[p('الخدمة والوظيفة','Service and duty'),p('المواصفة وDatasheet','Specification & datasheet'),p('الواجهات والبيئة','Interfaces & environment'),p('مطابقة معتمدة','Approved compliance')],p('لا تعتمد على المقاس أو اسم المعدة فقط.','Do not select by size or equipment name alone.')),
 flow(p('مسار استلام المواد','Material receipt path'),[p('PO وDelivery Note','PO and delivery note'),p('Tag / Serial','Tag / serial'),p('حالة المعدة والوثائق','Condition & documents'),p('MIR وقرار المخول','MIR and authorized disposition')],p('MIR: طلب فحص المواد؛ الاستلام اللوجستي ليس قبولاً فنياً.','MIR: material inspection request; logistics receipt is not technical acceptance.')),
 flow(p('مسار التنصيب','Installation path'),[p('IFC معتمد','Approved IFC'),p('مواد مطلقة وMethod Statement','Released materials & method statement'),p('فحص أثناء العمل','In-process checks'),p('Hold / Witness حسب ITP','ITP hold / witness')],p('IFC: إصدار صالح للتنفيذ؛ ITP: خطة الفحص والاختبار.','IFC: issued for construction; ITP: inspection and test plan.')),
 flow(p('مسار قبول الأعمال','Work acceptance path'),[p('مطابقة العمل بالرسم','Compare work with drawing'),p('WIR / ITR','WIR / ITR'),p('NCR / Punch','NCR / punch'),p('تسليم معتمد','Authorized turnover')],p('لا يُستبدل محضر الفحص بمجرد اكتمال التركيب.','Completion of installation does not replace the inspection record.'))
];
export function visualFor(m,i){
 return examples[m.id]?.[i]||(m.constructionGuide?construction[i]:null)||null;
}
function capabilityGraphic(en){
 return `<div class="curve-graphic" dir="ltr"><svg viewBox="0 0 440 370" role="img" aria-label="${en?'Illustrative P-Q capability region; A and B are equal MVA points':'منطقة قدرة توضيحية، النقطتان A وB متساويتان في MVA'}">
 <rect x="70" y="30" width="300" height="300" fill="#fff"/>
 ${[0,10,20,30,40,50].map(p=>`<line x1="${70+6*p}" y1="30" x2="${70+6*p}" y2="330" stroke="#e0e6e9"/><text x="${70+6*p}" y="351" text-anchor="middle">${p}</text>`).join('')}
 ${[-50,-40,-30,-20,-10,0,10,20,30,40,50].map(q=>`<line x1="70" y1="${180-3*q}" x2="370" y2="${180-3*q}" stroke="#e0e6e9"/><text x="62" y="${184-3*q}" text-anchor="end">${q>0?'+':''}${q}</text>`).join('')}
 <path d="M70 75 Q170 76 250 94 Q295 103 310 120 L310 215 Q230 234 70 234 Z" fill="#d7efe6" stroke="#00776b" stroke-width="2"/>
 <path d="M70 30 A300 150 0 0 1 370 180 A300 150 0 0 1 70 330" fill="none" stroke="#344f64" stroke-width="2" stroke-dasharray="6 5"/>
 <path d="M310 30V330" stroke="#9a5a20" stroke-width="1.5" stroke-dasharray="4 5"/>
 <path d="M70 24V334 M65 180H380" fill="none" stroke="#273b4b" stroke-width="1.5"/>
 <circle cx="310" cy="90" r="4.5" fill="#b54b27"/><circle cx="310" cy="270" r="4.5" fill="#b54b27"/>
 <text x="319" y="84" font-weight="700">A (+30)</text><text x="319" y="288" font-weight="700">B (−30)</text>
 <text x="70" y="17" font-weight="700">Q (MVAr)</text><text x="386" y="351" font-weight="700">P (MW)</text>
 <text x="185" y="172" text-anchor="middle" fill="#005e52" font-weight="700">${en?'Illustrative region':'منطقة توضيحية'}</text>
 </svg><ul class="curve-legend"><li><i class="curve-green"></i>${en?'Illustrative capability region (field and underexcitation constraints)':'منطقة توضيحية تراعي حدود الإثارة والامتصاص'}</li><li><i class="curve-dash"></i>${en?'Theoretical 50 MVA stator-current arc':'قوس حد تيار الاستاتور النظري 50 MVA'}</li><li><i class="curve-turbine"></i>${en?'Illustrative prime-mover limit at 40 MW':'حد التوربين الافتراضي عند 40 MW'}</li></ul></div>`;
}
export function learningVisual(m,i,en,esc){
 const v=visualFor(m,i);if(!v)return '';
 const n=+!!en;
 const header=`<h3>${esc(v.title[n])}</h3>`;
 const body=v.type==='capability'?capabilityGraphic(en):v.type==='flow'?`<ol class="study-visual-flow">${v.items.map(x=>`<li>${esc(x[n])}</li>`).join('')}</ol>`:`<div class="study-visual-scroll"><table><thead><tr>${v.headers.map(x=>`<th scope="col">${esc(x[n])}</th>`).join('')}</tr></thead><tbody>${v.items.map(row=>`<tr>${row.map((x,j)=>j===0?`<th scope="row">${esc(x[n])}</th>`:`<td>${esc(x[n])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
 return `<figure class="study-visual">${header}${body}<figcaption>${esc(v.note[n])}</figcaption></figure>`;
}
