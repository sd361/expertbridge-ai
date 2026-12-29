// Conceptual functional schematics; never wiring instructions or actual relay settings.
const B=(s,n)=>s.split('|')[n];
const data={
 '87g':[
 'CT طرف التعادل وCT طرف الخط|Neutral-end CT and line-end CT',
 'مجموعتا CT تحددان منطقة ملفات المولد؛ تصحح النسبة والقطبية قبل مقارنة التيار. توضع الإشارتان في مجموع متجهي واحد، لا تجمع القيم المطلقة فقط.|The two CT groups bound the stator protection zone; ratio and polarity are compensated before comparing phasors. Do not simply sum magnitudes.',
 'Iop = abs(I₁ + I₂) (التياران باتجاه المنطقة)، Irest = (abs(I₁) + abs(I₂))/2 نموذج تعليمي؛ 5 و−4.9 A يعطيان 0.1 A و4.95 A. تختلف خوارزمية الكبح بحسب الريليه.|Iop = abs(I₁ + I₂) for inward-referenced phasors, Irest = (abs(I₁)+abs(I₂))/2 in this illustration; 5 and −4.9 A yield 0.1 A and 4.95 A. Vendor restraint algorithms vary.',
 'يقارن الريليه تيار التشغيل بحد يعتمد على الكبح؛ يُراعى تشبع CT والعطل الخارجي. تجاوز خط مبدئي ليس كافياً دون منطق الجهاز وتنسيقه.|The relay compares operate current with a restraint-dependent boundary; external fault and CT saturation security matter. Crossing an illustrative line alone does not establish trip.',
 'في العطل الداخلي تُحدد مصفوفة الحماية فصل المولد والإثارة والتوربين أو lockout؛ افحص إثبات انقطاع التيار وليس أمر الفصل وحده.|For internal faults the trip matrix determines breaker, excitation, turbine or lockout actions; verify interruption rather than command alone.',
 'حالة مرور متوازن، حالة عطل داخلي، حالة تشبع CT في عطل خارجي. افحص operate/restraint وسجل الموجة وإشارة الفصل المعزولة، وراجع 50BF و86.|Balanced through-current, internal-fault and external-fault CT saturation cases. Review operate/restraint, waveform, isolated trip indication and 50BF/86 links.',
 'لماذا لا ترفع حساسية 87G بلا حدود؟ لأن خطأ CT وتشبع القلب في العطل الخارجي قد يزيد التيار التفاضلي الكاذب؛ يجب الموازنة بين الحساسية والثبات.|Why not maximize 87G sensitivity? CT error and external-fault saturation can introduce false differential current; balance sensitivity and security.'
 ],
 '64g':[
 'تعادل المولد + نظام التأريض + قياس الجهد أو التيار|Generator neutral, grounding system, voltage or current sensor',
 'يبين نظام التأريض مسار التيار إلى الأرض. في بعض التصاميم يقيس VT جهد نقطة التعادل أو يقيس CT تيار التأريض؛ وقد تستخدم وظيفة أخرى التوافقية الثالثة أو الحقن تحت التردد.|Grounding defines the earth return path. A neutral VT or grounding CT can be used; other schemes may use third harmonic or subharmonic injection.',
 'تقريبياً في نموذج تأريض مقاومي مبسط If≈Vfault/Rg إذا أهملت المعاوقات الأخرى. جهد نقطة العطل يتغير مع موقعه على اللف، لذلك تختلف الحساسية.|In a simplified resistive grounding model If≈Vfault/Rg if other impedances are neglected. Fault driving voltage depends on winding location, affecting sensitivity.',
 'يحلل عنصر الجهد أو التيار الأرضي مقدار الإشارة ومدتها والإشراف. تغطية التعادل تحتاج مخططاً مدروساً؛ 90% أو 100% ليست نسبة مضمونة لكل مولد.|Element logic evaluates ground voltage/current, duration and supervision. Neutral-end coverage requires a designed scheme; 90% or 100% is not universal.',
 'يرسل العنصر المؤهل مخرجاته إلى مصفوفة الفصل، مع ربط عطل الاستاتور بالحماية التفاضلية وحماية التأريض الأخرى بحسب التصميم.|A qualified element passes its outputs to the trip matrix, coordinated with differential and other grounding protections.',
 'حالة إشارة أرضية، حالة إشارة ضعيفة قرب التعادل، حالة فشل قياس. قارن دليل تغطية المصنع ونتائج اختبار التأريض دون توصيل أدوات بدائرة حية.|Ground signal, weak near-neutral signal and measurement failure cases. Compare OEM coverage and grounding test evidence without connecting tools to a live circuit.',
 'هل التيار الأرضي الصغير يعني أن العطل غير خطير؟ لا؛ التأريض المقاومي قد يحد التيار بينما يظل انهيار العزل مؤثراً.|Does small earth current mean harmless fault? No; resistive grounding can limit current while insulation failure remains significant.'
 ],
 '59n':[
 'Neutral VT أو VTs بتوصيل دلتا مفتوحة|Neutral VT or broken-delta VTs',
 'يقاس جهد إزاحة التعادل مباشرة أو يستنتج الجهد المتبقي من مركبات الجهد الثلاث حسب الرسم؛ تحقق من قطبية ونسبة VT ومن صحة الفيوزات.|Neutral displacement is measured directly or residual voltage is derived from phase voltages per scheme. VT polarity, ratio and fuse health matter.',
 '3V₀ = Va + Vb + Vc متجهياً. ثلاث إشارات متساوية يفصلها 120° تعطي صفراً مثالياً؛ فقد إشارة VT قد يولد قراءة متبقية كاذبة.|3V₀ = Va + Vb + Vc as phasors. Equal quantities 120° apart ideally sum to zero; failed VT signal can create false residual voltage.',
 'يقيّم الريليه الجهد المتبقي وزمن استمراره حسب الخاصية مع إشراف سلامة القياس. لا تحدد إشارة 59N وحدها مكان العطل.|The relay evaluates residual voltage and persistence against its characteristic, with measurement-health supervision. The signal alone does not locate the fault.',
 'يوجه الإنذار أو الفصل وفق مصفوفة 64G/59N المعتمدة؛ يؤكد سجل SOE وقراءات الجهد صحة التسلسل.|Alarm or trip follows the approved 64G/59N matrix; SOE and voltage records provide evidence.',
 'متوازن، متبقٍ حقيقي، فقد فازة قياس: قارن القيم المتجهية والإنذار وتوقيت الإشراف في نموذج اختباري.|Balanced, true residual and lost measurement phase: compare phasors, alarm and supervision timing in a test model.',
 'ما الفرق بين 59 و59N؟ الأول يراقب ارتفاع جهد القياس المحدد، والثاني إزاحة التعادل أو الجهد المتبقي بحسب المخطط.|How do 59 and 59N differ? 59 monitors specified voltage magnitude; 59N addresses neutral/residual voltage according to scheme.'
 ],
 '40':[
 'CT + VT عند طرف المولد، وبيانات إثارة للمراجعة|Terminal CT/VT, excitation data for review',
 'يقيس الريليه الجهد والتيار ويستنتج المعاوقة الظاهرية أو القدرة؛ تيار الحقل وUEL وAVR مؤشرات مساعدة للتشخيص وليست بالضرورة مدخلات عنصر 40.|The relay measures voltage/current and derives apparent impedance or power; field current, UEL and AVR indications assist diagnosis but are not always inputs to element 40.',
 'Z=V/I بمراجع متسقة؛ مثال متجهان افتراضيان يعطيان R وX من القسمة المركبة. انخفاض الإثارة قد يدفع نقطة المعاوقة نحو منطقة 40، لكن لا يوجد حد R-X عام.|Z=V/I using consistent phasor references; complex division yields R and X. Loss of excitation may move impedance toward a 40 zone, but no universal R-X boundary exists.',
 'بعض المخططات تستخدم مناطق R-X مع إشراف وتوقيت؛ أخرى تستعمل P-Q أو طرقاً مختلفة. يجب تنسيقها مع UEL وحد الاستقرار ومنحنى القدرة لتفادي فصل الامتصاص الطبيعي.|Some schemes use R-X zones with supervision and timing; others use P-Q or different methods. Coordinate with UEL, stability and capability to avoid tripping permissible absorption.',
 'قرار الحماية المؤهل يمر بمصفوفة الفصل؛ لا تعد UEL إشارة Trip. قارن رد Governor وAVR وPMS وسجل فقد الحقل.|Qualified protection passes through trip matrix; UEL is not a trip signal. Correlate governor, AVR, PMS and field-loss records.',
 'اختبر في نموذج معزول نقطة امتصاص Q مسموحة، وفقد إثارة محاكى، وفشل قياس؛ قارن عناصر البدء والفصل والإشراف من ملف الإعداد المعتمد.|Simulate permitted Q absorption, loss of excitation and measurement failure; compare pickup, trip and supervision to approved device settings.',
 'لماذا لا تعد MVAr سالبة وحدها دليلاً لفقد الإثارة؟ لأن تشغيل المولد ضمن منحنى الامتصاص قد يكون مقصوداً مع حقل سليم.|Why does negative MVAr alone not prove loss of field? Permissible absorption may be intentional with healthy field.'
 ],
 '64f':[
 'دائرة DC للروتور + جهاز مراقبة عزل/حقن مخصص|DC rotor circuit and dedicated insulation monitor/injection device',
 'يختلف جهاز القياس بحسب نوع الإثارة؛ قد يقيس مسار أرضي من خلال شبكة مرجعية مع عزل مناسب، أو يستخدم اقتراناً وحقناً لكشف مقاومة العزل. لا يفترض اتصال مباشر بالملف الدوار.|Measurement depends on excitation type; a reference network or coupled injection may infer insulation resistance. Do not assume direct connection to a rotating winding.',
 'في نموذج مقاومة فقط R≈V/I، لكن السعة الأرضية والاقتران تجعل القياس الحقيقي أعقد. يعزل جهاز القياس أثر المكونات غير المرغوبة وفق تصميمه.|In a resistive-only model R≈V/I, but ground capacitance and coupling complicate actual measurement. The device accounts for undesired components per design.',
 'تراقب الوظيفة انخفاض مقاومة العزل وإشراف جهاز الحقن وتوقيت التأكيد؛ إنذار أول أرضي ليس إثبات عطل ثانٍ.|Logic monitors reduced insulation resistance, injection-device supervision and confirmation time; first-earth alarm is not proof of a second fault.',
 'يحدد المخطط متى يصدر إنذار أو فصل؛ تستشير فريق الإثارة والتوربين ولا تعيد الضبط قبل فهم السبب.|The scheme determines alarm/trip response; coordinate with excitation and turbine teams and do not reset before investigating.',
 'راجع دليل جهاز عزل الروتور واختبر محاكاة مقاومة سليمة وأرضي وظرف فقد إشارة القياس. لا تستخدم ميغر على الإثارة أو الروتور في الخدمة.|Review insulation-monitor documentation and simulate healthy resistance, earth path and missing measurement. Never megger an in-service field circuit.',
 'لماذا قد لا يفصل أول أرضي فوراً؟ بعض الدوائر معزولة عن الأرض؛ طريقة الاستجابة تحددها فلسفة المولد المعتمدة، والخطر يتزايد مع الأرضي الثاني.|Why might the first ground not trip immediately? Some fields are isolated; response is scheme-specific and second-ground risk is significant.'
 ],
 '24':[
 'VT طرف المولد + قياس التردد|Terminal VT and frequency measurement',
 'يمثل VT جهد اللف على أساس محدد، ويحسب الريليه التردد من الإشارة. تقارن المقادير بوحدات متسقة ومقننة؛ لا يقيس 24 تيار الروتور.|VT represents winding voltage on a defined basis and the relay estimates frequency. Quantities must share rated bases; 24 does not measure rotor current.',
 'V/Hz pu=(V/Vrated)/(f/frated). عند 1.00 pu و0.95 pu تكون النسبة 1.053؛ هذه قيمة حسابية لا حد فصل.|V/Hz pu=(V/Vrated)/(f/frated). At 1.00 pu and 0.95 pu the ratio is 1.053; this is not a trip threshold.',
 'يتابع العنصر نسبة الفيض والزمن مقابل منحنى تحمل المعدة؛ قد تكون خاصية زمنية عكسية أو مراحل بحسب الريليه. تراعى حدود المحول أيضاً.|Element evaluates flux ratio and duration against equipment withstand; inverse-time or staged logic is scheme-dependent. Transformer limits also matter.',
 'يقيد AVR V/Hz عند وجود limiter، أما 24 فيطبق استجابة الحماية المستقلة حسب المصفوفة ولا يساوي OEL.|AVR may limit V/Hz; 24 applies independent protective response according to the matrix and differs from OEL.',
 'قارن حالات جهد مرتفع وتردد منخفض ونسبة طبيعية، وإشراف VT. تحقق من النسبة والزمن المعتمدين دون استنتاج أرقام إعدادات من المثال.|Compare high voltage, low frequency, normal ratio and VT supervision; verify approved ratio and timing without deriving settings from the example.',
 'لماذا قد تسخن القلوب عند جهد مقنن؟ انخفاض التردد يرفع نسبة V/Hz والفيض وقد يسبب تشبعاً.|Why may core heating occur at rated voltage? Lower frequency increases V/Hz and flux and may cause saturation.'
 ],
 '78':[
 'CT + VT طرف المولد → قياس متجهي|Terminal CT/VT → phasor measurement',
 'تسمح قياسات الجهد والتيار بتتبع المعاوقة الظاهرية أو مقادير أخرى. تغير زاوية الدوار يظهر في تذبذب القدرة والجهد؛ لا يُقاس الانزلاق من تيار منفرد.|Voltage and current support apparent-impedance or other measurements. Rotor-angle movement appears in power/voltage oscillations; a single current reading does not establish pole slip.',
 'في نموذج مبسط P≈EV sinδ/X؛ عندما تقل V بعد عطل ينخفض انتقال MW وقد يتسارع الدوار. العلاقة توضيحية لنظام مبسط ولا تحدد مناطق 78.|In a simplified model P≈EV sinδ/X. Reduced V during a fault decreases MW transfer and may accelerate the rotor. This illustration cannot specify 78 zones.',
 'يفحص بعض الريليات اتجاه وزمن عبور مسار R-X بين حدود مدروسة لتمييز power swing وفقد التزامن؛ يلزم تحليل استقرار لا حد مرحل عام.|Some relays evaluate direction and transit time of the R-X trajectory between studied boundaries to distinguish swings and out-of-step. A stability study is needed, not a generic boundary.',
 'التصرف عند الانزلاق يحدده تصميم التنسيق والفصل؛ PSS يخمد تذبذبات ولا يحل محل 78. لا يعني تذبذب MW ضرورة الفصل.|Separation for pole slip follows scheme coordination; PSS damps oscillations but does not replace 78. MW oscillation alone does not mandate trip.',
 'قارن مساراً مستقراً يستعيد نقطة تشغيل ومسار فقد تزامن في دراسة محاكاة، وراجع توقيت الحدث وإشارة فصل الحماية.|Compare a stable trajectory returning to its operating point with an out-of-step simulated trajectory; review event timing and protection outputs.',
 'ما الفرق بين Loss of Field وOut of Step؟ الأول يتعلق بفشل الإثارة أو الانخفاض الخطر، والثاني بفقد العلاقة الزاوية؛ قد يتداخلان ولا يتطابقان.|How do loss of field and out-of-step differ? The former concerns excitation loss/unsafe reduction; the latter synchronism. They may overlap but are not identical.'
 ],
 '46':[
 'ثلاثة CTs + مرجع تسلسل الفازات|Three phase CTs and phase-sequence reference',
 'تحول القنوات الثلاث الموجة إلى متجهات، ثم تستخرج المركبة السالبة. القطبية والتسلسل والخطأ في CT قد يغير الحساب.|Three channels form phasors for negative-sequence extraction. CT polarity, phase sequence and measurement error affect the result.',
 'بافتراض ABC وa=e^(j120°): I₂=(Ia+a²Ib+aIc)/3. نموذج تسخين مبسط مرتبط بـ I₂²t؛ الحدود الفعلية حسب المصنع.|For ABC with a=e^(j120°): I₂=(Ia+a²Ib+aIc)/3. A simplified heating model relates to I₂²t; actual limits are OEM-specific.',
 'يحسب الريليه مقدار I2 ويقيّم الزمن والتراكم الحراري والتبريد وفق خاصيته. لا تكفي أكبر فازة أو فرق مقدار فازتين.|The relay calculates I2 and evaluates timing, thermal accumulation and cooling per characteristic. Largest phase or difference between magnitudes is insufficient.',
 'الإنذار أو الفصل يعالج تسخين الروتور حسب المصفوفة، ويرتبط بتحليل خلل الشبكة وحماية التيار وليس تحكم AVR مباشرة.|Alarm/trip addresses rotor heating per trip matrix and ties into network imbalance and overcurrent analysis, not direct AVR control.',
 'حالة متزنة، حالة عدم توازن مركب، حالة تبديل قطبية قياس، مع تسجيل I2 واستجابة النموذج المعتمد.|Balanced, unbalanced phasor and measurement-polarity cases; record I2 and approved model response.',
 'لماذا التتابع السالب أخطر على الروتور؟ لأن المجال العكسي يتحرك بسرعة نسبية كبيرة ويولد تيارات مستحثة وفواقد.|Why is negative sequence harmful to rotor? The reverse field moves rapidly relative to rotor and induces currents and losses.'
 ],
 '27-59':[
 'VT متعدد الفازات + إشراف جودة القياس|Multiphase VT and measurement supervision',
 'يقرأ الريليه جهد الخط أو الفازة أو المركبة المختارة. تحقق من أساس القيمة ومن نسبة VT قبل مقارنة العتبات.|Relay measures selected line, phase or sequence voltage. Verify measurement basis and VT ratio before comparing thresholds.',
 'Vpu=Vmeas/Vnom. مثال 10.45 kV/11 kV=0.95 pu؛ ليست نقطة فصل. يجب استعمال فولتية من النوع نفسه.|Vpu=Vmeas/Vnom. 10.45 kV/11 kV=0.95 pu; not a trip point. Use matching voltage bases.',
 'تقيّم 27 القيمة المنخفضة و59 المرتفعة وزمن التعرض وإشراف VT حسب المخطط؛ هبوط لحظي لا يثبت عطل مولد داخلي.|27 and 59 evaluate low/high magnitude, exposure and VT supervision; a transient dip does not prove an internal generator fault.',
 'المخرجات قد تكون إنذاراً أو فصلاً حسب فلسفة الشبكة، مع فصل المسؤولية بين AVR وتنظيم الجهد وPMS والحماية.|Outputs may alarm or trip per scheme, distinguishing AVR voltage control, PMS and protection.',
 'اختبر حالات جهد طبيعي ومنخفض ومرتفع وفقد قياس، وقارن السجل وإشارة الإشراف مع الخطة المعتمدة.|Review normal, low, high voltage and measurement-loss cases; compare event and supervision records with approved plan.',
 'هل 59 و24 يؤديان نفس الوظيفة؟ لا، 59 يراقب الجهد؛ 24 يراقب علاقة الجهد بالتردد لحماية القلب.|Do 59 and 24 do the same job? No; 59 measures voltage, while 24 addresses voltage/frequency and core flux.'
 ],
 '81':[
 'VT أو مصدر تردد موثوق حسب المخطط|VT or valid frequency source per scheme',
 'يستنتج الريليه التردد من فترة أو تغير طور إشارة الجهد مع ترشيح وإشراف. يختلف عن حساب RPM في متحكم التوربين.|Relay derives frequency from voltage period or phase changes with filtering and supervision. Turbine RPM measurement is distinct.',
 'f=1/T وn=120f/p. لمولد قطبين عند 49 Hz تكون السرعة التزامنية 2940 rpm؛ ليس حد حماية.|f=1/T and n=120f/p. A two-pole machine at 49 Hz has synchronous speed 2940 rpm; not a protection limit.',
 'تتحقق 81U و81O من الانحراف الزمني عن النطاق المعتمد مع مراعاة مدى صلاحية الجهد؛ لا تختزل إلى معدل تغير التردد ROCOF.|81U/81O evaluate frequency excursions and duration with voltage-validity supervision; do not confuse with ROCOF.',
 'PMS قد يفصل الأحمال أو يزيد التوليد طبقاً للفلسفة، بينما 81 يحمي المعدة/الشبكة حسب مصفوفة الفصل؛ Governor يعالج توازن MW.|PMS may shed load or dispatch generation; 81 protects machine/system per matrix; governor addresses MW balance.',
 'حالة انخفاض عابر وحالة انخفاض مستمر وفشل قياس، مع مقارنة التردد والزمن وسجل المخرجات في محاكاة معزولة.|Transient low frequency, persistent low frequency and bad measurement cases; compare frequency, timing and output records in simulation.',
 'لماذا قد يبقى MW كافياً ومع ذلك يهبط الجهد؟ لأن دعم MVAr والجهد مسألة مختلفة عن توازن MW والتردد.|Why can MW be adequate while voltage falls? Reactive support and voltage are distinct from MW/frequency balance.'
 ],
 '49':[
 'CT + نموذج حراري؛ RTD عند توفره|CT and thermal model; RTD where available',
 'يقيس التيار الذي يسبب الفقد الحراري؛ تضيف بعض المخططات قياسات حرارة وتبريد. سجل النموذج وتاريخه مهمان لأن الحرارة لا تتغير لحظياً.|Current drives thermal losses; some schemes add temperature and cooling feedback. Model history matters because temperature does not change instantly.',
 'Pcu≈I²R. عند 1.1 pu تيار، الفقد 1.21 pu إذا ثبتت المقاومة. النموذج الحراري يشمل تراكم الحرارة والتبريد وليس I² وحده.|Pcu≈I²R. At 1.1 pu current, loss is 1.21 pu if resistance is constant. A thermal model also includes heat accumulation and cooling.',
 'يقدّر 49 الحالة الحرارية ويقارن حدّها وفق نموذج الجهاز وبيانات الماكينة؛ حماية 50 اللحظية لا تقوم بالوظيفة نفسها.|49 estimates thermal state against device model and machine data; instantaneous 50 does not perform the same task.',
 'يبنى الإنذار أو الفصل على حد حراري معتمد ويرتبط بحمل MW/MVAr والتبريد؛ راجع Capability Curve.|Alarm or trip follows approved thermal capability and relates to MW/MVAr load and cooling; consult the capability curve.',
 'راجع حالة حمل بارد وحالة تحميل سابق طويل وRTD غير صالح؛ قارن الذاكرة الحرارية والتبريد دون تعريض الماكينة للتسخين.|Review cold load, prolonged prior loading and invalid RTD cases; compare thermal memory and cooling without intentionally heating equipment.',
 'لماذا لا يفصل 49 دائماً فور ارتفاع التيار؟ لأن الحرارة تتراكم مع الزمن وتختلف باختلاف الحالة الأولية والتبريد.|Why is 49 not necessarily instantaneous? Heat accumulates over time and depends on initial state and cooling.'
 ],
 '50-51':[
 'CT الفازات؛ VT عند وجود 51V|Phase CTs; VT for 51V where used',
 'يحول CT تيار المولد ويقارن عنصر زيادة التيار المقدار المختار. 51V تضيف قياس الجهد لتغيير الحساسية أو الإشراف حسب التطبيق.|CT represents generator current; overcurrent evaluates selected magnitude. 51V adds voltage-based restraint or supervision depending on scheme.',
 'Iprimary=Isecondary×CTR. عند CT 600/5 و3 A ثانوي يكون 360 A أولي؛ مثال تحويل فقط لا إعداد حماية.|Iprimary=Isecondary×CTR. For 600/5 CT and 3 A secondary, primary is 360 A; scaling example only.',
 '50 سريع، 51 زمني، و51V يراعي تغير الجهد؛ راجع منحنى الزمن-تيار وتناقص تيار قصر المولد والتنسيق مع القواطع.|50 is fast, 51 timed, 51V considers voltage; review time-current curve, decaying generator fault contribution and breaker coordination.',
 'قد تعمل حماية الاحتياط بعد عدم فصل العنصر الأساسي، حسب دراسة التنسيق. لا تستبدل 87G بزيادة التيار العادية.|Backup may operate when primary protection fails according to coordination; ordinary overcurrent does not replace 87G.',
 'راجع تيار حمل، حالة زيادة تيار محاكاة، تغير جهد لعنصر 51V، وزمن استجابة بالمقارنة مع الدراسة. افحص ثبات CT.|Review load current, simulated overcurrent, voltage variation for 51V and timing against study; review CT security.',
 'ما المغزى من 51V؟ حساسية الاحتياط قد تحتاج أن تتكيف مع انخفاض جهد المولد أثناء العطل وتناقص مساهمته.|Why 51V? Backup sensitivity may need to account for generator voltage reduction and decaying fault contribution.'
 ],
 '50bf':[
 'Trip initiation + CT + وضع القاطع 52a/52b|Trip initiation, CT and breaker position 52a/52b',
 'يبدأ منطق الفشل بعد إشارة فصل مستوفية الشروط، ثم يعتمد على إثبات استمرار التيار أو وضع القاطع بحسب المخطط.|Failure logic starts from a qualified trip initiation and uses continued current and/or breaker position per design.',
 'منطق تعليمي: Initiated AND not-cleared AND supervised timing. لا يحدد توقيت الفشل أو قيمة التيار؛ هذه بيانات دراسة القاطع والتنسيق.|Teaching logic: Initiated AND not-cleared AND supervised timing. No delay or current threshold is specified; these depend on breaker and study.',
 'يميز المنطق زمن إزالة التيار السليم عن فشل الفصل؛ بعض التصاميم تشمل إعادة أمر الفصل أو فصل القواطع المحيطة حسب المصفوفة.|Logic distinguishes normal current interruption from failure; some schemes provide retrip or adjacent isolation per matrix.',
 'قد يوجه 50BF طلب فصل احتياطياً إلى مصادر تغذي المنطقة، ويُثبت التنفيذ بمؤشرات القواطع والتيار وSOE.|50BF may request backup isolation of sources feeding the zone; verify breaker indications, current and SOE.',
 'حالة فصل ناجح، استمرار التيار رغم الأمر، فقد إشارة وضع. تحقق من حدود الاختبار وإثبات التسلسل دون تشغيل قاطع حي.|Successful clearing, current persists after command, missing position cases; verify isolated sequence evidence without live breaker operation.',
 'هل 52a وحده كافٍ؟ لا؛ تجب مراجعة معيار إزالة التيار والحالة ومنطق الإشراف الفعلي.|Is 52a alone enough? No; interruption criteria, status and actual supervision must be considered.'
 ],
 '86':[
 'مدخلات فصل مخولة + latch مادي أو رقمي|Authorized trip inputs and physical/digital latch',
 'قد يوجد ريليه Lockout مستقل بملف وتلامسات أو وظيفة منطقية داخل الريليه. وضع كل تلامس يحدد من مخطط المشروع؛ لا توجد أرقام أطراف عامة.|Lockout may be a separate coil/contact relay or logic function. Contact states follow actual drawings; no universal terminals.',
 'الحالة المنطقية: Latch يبقى فعالاً بعد زوال شرط Initiate إلى أن يتحقق reset مخول حسب التصميم. هذا وصف وظيفي وليس مخطط توصيل.|Logic state latches after initiation clears until authorized reset criteria are met. This is functional description, not wiring.',
 'يربط المنطق مصادر الحماية المخولة بحفظ حالة الفصل ومنع الغلق، مع فصل reset عن permissive. لا يمكن استنتاج كل التلامسات من اسم 86.|Logic associates authorized initiators with latched trip/inhibit, separating reset and closing permissive. Tag 86 does not establish all contact states.',
 'يمكن أن يرسل 86 فصل أو منع غلق إلى GCB أو excitation أو turbine وفق المصفوفة. Feedback يثبت وضع latch لا زوال أصل العطل.|86 may route trip/inhibit to breaker, excitation or turbine per matrix. Latch feedback does not prove the initiating fault is resolved.',
 'محاكاة بدء 86، زوال السبب، بقاء latch، ورفض إعادة الضبط غير المخولة. قارن مخطط الحالة ومصفوفة الفصل.|Simulate initiation, cause clearing, persistence and rejected unauthorized reset. Compare state diagram and trip matrix.',
 'لماذا لا نعيد الضبط فور إزالة alarm؟ لأن reset لا يعالج السبب، وتجب مراجعة التفويض وإثبات الحالة الآمنة.|Why not reset immediately after alarm clears? Reset does not resolve the cause; authorized safe conditions must be verified.'
 ],
 '50-27':[
 'CT + VT + حالة الوحدة|CT, VT and unit state',
 'يجمع المخطط قياس التيار مع حالة جهد منخفض أو وحدة غير متزامنة وفق فلسفة الحماية؛ التغذية غير المقصودة تسبب تياراً وعزماً وتسخيناً غير عادي.|The scheme combines current with low-voltage or unsynchronized unit state under its design; inadvertent energization causes abnormal current, torque and heating.',
 'منطق تصوري: Armed state AND abnormal current AND approved supervision. لا تُستخدم حدود أو أزمنة عامة، لأن التهيئة تختلف مع كل آلة.|Conceptual logic: armed state AND abnormal current AND approved supervision. No generic thresholds or timing; arming differs by machine.',
 'يفحص الريليه شروط التهيئة قبل وبعد حالة الوحدة، ويميزها من حالات العمل العادية وفشل VT. لا يساوي فحص التزامن 25.|Relay evaluates arming around unit states and distinguishes normal operation and VT failure. Not equivalent to 25 synchronism check.',
 'تطبق الحماية عزل التغذية بحسب المصفوفة؛ يجب أن تكون حماية مستقلة عن طلبات التشغيل العادية في PMS.|Protection isolates inadvertent energization according to matrix, separate from normal PMS operating requests.',
 'محاكاة وحدة متوقفة سليمة، تغذية غير مقصودة، حالة تشغيل عادية، وفشل القياس؛ تحقق من التهيئة والإشارة.|Simulate healthy stopped unit, inadvertent energization, normal operation and bad measurement; review arming and indication.',
 'لماذا تختلف عن زيادة التيار العادية؟ لأنها تربط التيار بحالة آلة غير مهيأة للتغذية.|How does it differ from ordinary overcurrent? It relates current to an unready/unsynchronized machine state.'
 ],
 '25':[
 'VT المولد + VT الباص + حالة GCB|Generator VT, bus VT and GCB status',
 'تقارن الوظيفة مصادر الجهد على جانبي القاطع بنفس مرجع التحويل. تشمل التوافق في تسلسل الفازات ومقدار الجهد والتردد وزاوية الطور بحسب المخطط.|Function compares voltage sources across breaker with consistent references. Phase sequence, voltage magnitude, frequency and phase angle matter according to scheme.',
 'Δf=fgen−fbus وΔφ=φgen−φbus. زاوية الفرق تتغير مع فرق التردد؛ تساوي التردد لا يثبت وحده تساوي الطور.|Δf=fgen−fbus and Δφ=φgen−φbus. Angle difference changes with slip; equal frequencies alone do not prove phase match.',
 '25 يعطي سماح غلق أو منع وليس أمر فصل عادةً. قد يتنبأ synchronizer بزمن الغلق ويعدل المرجع، بينما منطق dead bus منفصل حسب التصميم.|25 typically permits or blocks closure rather than trips. A synchronizer may predict closing and adjust references; dead-bus logic is scheme-specific.',
 'يمر السماح إلى منطق غلق مخول، وتعود حالة GCB لتأكيد التنفيذ. يمنع غلق القاطع عند غياب السماح وفق المخطط؛ لا تُستخدم قيم افتراضية كإعدادات.|Permission goes to authorized closing logic and GCB feedback verifies execution. Closure is blocked without permission per scheme; never use illustrative values as settings.',
 'حالات جهد وتردد متوافقين مع فرق زاوية، توافق كامل افتراضي، قياس VT غير صالح. تحقق من permit/block دون غلق قاطع حي.|Simulate matching magnitude/frequency with angle difference, fully compatible fictional state, and invalid VT. Verify permit/block without live closure.',
 'هل الـSynchronizer والـ25 جهازان يؤديان الوظيفة نفسها؟ لا؛ الأول قد ينظم طلبات السرعة والجهد والتوقيت، والثاني يشرف على السماح.|Are synchronizer and 25 identical? No; synchronizer may regulate speed/voltage and timing, while 25 supervises permission.'
 ],
 'reverse':[
 'CT + VT عند المولد|Generator terminal CT and VT',
 'تحدد زاوية التيار بالنسبة للجهد واتجاه القياس إشارة القدرة الفعالة. إذا انخفض العزم الميكانيكي قد تستورد الآلة MW وتتحول إلى motor mode.|Current angle relative to voltage and measurement reference determine real-power sign. When mechanical torque falls, the machine may absorb MW and motor.',
 'P=√3 Vline Iline cosφ في حالة جيبية متوازنة مع مرجع اتجاه صحيح؛ مثال تصدير +MW مقابل امتصاص −MW. لا يكفي معامل القدرة وحده.|P=√3 Vline Iline cosφ for balanced sinusoidal operation with correct directional reference; positive export versus negative import. PF magnitude alone is insufficient.',
 'يحسب العنصر القدرة الموقعة ويقارن انحرافها وزمنه حسب التصميم. تفصل الخوارزمية بين التغيّر العابر في MW وفقد العزم المستمر؛ القطبية أساسية.|Element computes signed power, evaluates magnitude and time per scheme. It distinguishes transient power reversals from sustained motoring; polarity matters.',
 'يعتمد ترتيب فصل GCB والتوربين والإثارة على فلسفة الوحدة؛ لا تعمم التسلسل من نموذج عام.|Breaker, turbine and excitation trip ordering depends on plant philosophy; do not generalize from a generic model.',
 'محاكاة قدرة مصدرة، قدرة مستوردة، عكس قطبية CT ومدة عابرة؛ قارن P والقرار مع خطة اختبار 32 المعتمدة.|Simulate export, import, reversed CT polarity and transient duration; compare signed P and outcome against approved 32 test plan.',
 'هل MVAr سالبة تعني Reverse Power؟ لا؛ 32 يتعامل مع القدرة الفعالة MW الموقعة، لا اتجاه Q.|Does negative MVAr mean reverse power? No; 32 addresses signed active MW, not Q direction.'
 ],
 'trip-matrix':[
 'عناصر الحماية + إشارات trip والـpermissive|Protective elements, trip signals and permissives',
 'كل وظيفة تتصل بجدول إدخال ومخرجات معتمد. يجب تمييز السبب المؤهل عن أثره وإشارة تأكيده؛ سجل حالة GCB وحالة التوربين والإثارة منفصلة.|Each function is mapped to approved inputs and outputs. Distinguish qualified cause, consequence and feedback; record breaker, turbine and excitation states separately.',
 'النموذج المنطقي: cause → validated decision → assigned output → feedback. لا يتضمن نقاط توصيل أو مصفوفة فعلية.|Logical model: cause → validated decision → assigned output → feedback. No actual terminals or plant-specific matrix.',
 'تراجع مصفوفة الفصل شروط التمكين والإشراف والتداخل والتثبيت وإعادة الضبط؛ لا تُربط كل الحمايات بكل مخرجات الفصل افتراضاً.|Trip matrix reviews enable, supervision, interaction, latching and reset; do not assume every cause trips every output.',
 'تتبع الأمر حتى القاطع والتوربين والإثارة حسب الوثيقة، ثم قارن SOE وتأكيد الوضع. عدم وصول feedback يظل حالة غير مؤكدة.|Trace assigned commands to equipment according to documentation, then compare SOE and feedback. Missing feedback remains unconfirmed.',
 'حالة سبب داخلي، إنذار فقط، فشل إخراج، وفشل feedback في محاكاة. وثق السبب والمخرج المسموح والمتوقع والفعلي.|Simulate internal cause, alarm-only, failed output and missing feedback; record cause, assigned output, expected and actual.',
 'هل صدور Trip يعني أن GCB فتح؟ لا، الأمر يختلف عن إثبات الوضع وإزالة التيار.|Does a trip command mean GCB opened? No; command differs from position and interruption evidence.'
 ],
 'testing':[
 'مصدر حقن اختباري معزول + مدخلات I/V|Isolated injection source and I/V inputs',
 'جهاز CMC يولد إشارات بديلة داخل منظومة اختبار مصرح بها. برنامج Test Universe ينظم الحالات والنتائج، ولا يثبت بذاته محولات التيار الأولية.|CMC generates substitute signals in an authorized test setup. Test Universe organizes cases and outcomes; it does not itself prove primary CTs.',
 'القياس على أساس أولي/ثانوي متطابق مع الملف المعتمد. المقارنة هي expected مقابل actual مع وحدة وزمن ومرجع؛ ليست مجموعة إعدادات عامة.|Use matching primary/secondary bases against approved settings. Compare expected versus actual with units, timing and reference, not universal settings.',
 'البرنامج يراقب أداء العنصر ومخرجات الاختبار حسب حالات مختارة من الدراسة. تقيّم القيم والقنوات والإشراف، ولا يفترض النجاح من علامة خضراء وحدها.|Software or test equipment monitors element and isolated outputs against selected study cases. Evaluate values, channels and supervision; a green mark alone is not proof.',
 'يسجل الاختبار استجابة مخرج معزول؛ اختبار الطرف إلى الطرف يحتاج خطة منفصلة تشمل القاطع والواجهات والتغذية المصرح بها.|Record isolated output response; end-to-end verification requires separate approval and coverage of breaker, interfaces and control supply.',
 'صمم حالات operate/non-operate وتغير كمية واحدة وحالة إشارة غير صالحة. سجل الإعداد المعتمد وإصدار الجهاز والوقت والنتيجة والاستثناءات.|Design operate/non-operate, one-quantity variation and invalid-input cases. Record approved setting revision, firmware, timing, outcome and exceptions.',
 'هل اختبار CMC وحده يثبت أن CT مركب بالقطبية الصحيحة؟ لا، يحتاج دليل فحص التوصيلات والقياس والاختبار الوظيفي المعتمد.|Does CMC alone prove CT installation polarity? No; wiring, measurement and authorized functional tests are needed.'
 ],
 'digsi':[
 'SLD وبيانات CT/VT وإصدار IED|SLD, CT/VT data and IED revision',
 'تبدأ دراسة DIGSI بتحديد تعريف الماكينة ووظائفها ونسخة firmware وقائمة الإشارات والربط. لا يعني وجود وظيفة في الكتالوج أنها مفعلة بالريليه.|DIGSI study begins with machine definition, function set, firmware, signal list and mapping. Catalog availability does not mean an element is enabled.',
 'مراجعة البيانات تقارن الوحدات والنسب والمراجع وقيم الدراسة مع ملف الإعداد وإصداره. لا تُنسخ إعدادات مولد مشابه.|Data review compares units, ratios and engineering references against settings revision. Never copy another machine’s settings.',
 'توجه مجموعات الوظائف والمنطق والإشارات إلى قنوات مخولة بحسب المخطط؛ تميز المشاهدة عن التغيير، وتراجع سجل الأحداث والموجات.|Function groups and routing map signals to authorized channels according to design; distinguish viewing from changing and review events/waveforms.',
 'المخرجات من مخطط إعدادات معتمد إلى واجهات القاطع أو PMS، ويثبت اختبار المنطق الفعلي اتصال المسار الصحيح.|Outputs from approved configuration reach breaker/PMS interfaces; functional testing verifies the intended path.',
 'في مشروع تدريبي غير متصل، راجع عنصر قياس ومجموعة وظيفة ومخرج إنذار وسجل حدث، وقارنها مع قائمة I/O والمصفوفة.|In a disconnected training project, review a measurement, function group, alarm output and event against I/O list and matrix.',
 'لماذا لا نعتبر مشروع DIGSI نسخة حية من المعدة؟ لأنه قد يكون إصداراً مختلفاً؛ يجب إثبات التطابق وفق إدارة النسخ والتغيير.|Why is a DIGSI project not necessarily the live device state? It may be another revision; verify configuration and change control.'
 ],
 'coordination':[
 'SLD + حدود OEM + دراسة القصر والاستقرار|SLD, OEM limits and short-circuit/stability study',
 'تحدد حدود CT المناطق، وتوفر بيانات المولد والمحول وشبكة الربط حدود التحمل والمساهمات. Capability Curve وAVR جزء من الدراسة وليس بديلاً عنها.|CT boundaries define zones; machine, transformer and network data define withstand and contributions. Capability and AVR are part of the study, not substitutes.',
 'قارن زمن/تيار وتيار/كبح وP-Q وR-X وفق مبدأ كل وظيفة؛ لا تجمع محاور مختلفات أو تقارن أرقاماً غير موحدة.|Compare time/current, operate/restraint, P-Q and R-X on each function’s own basis; do not mix axes or unconverted values.',
 'الهدف الحساسية والانتقائية والثبات والاعتمادية تحت حالات التشغيل والأعطال المعتمدة؛ المراجعة تشمل القيود والاحتياط.|Aim for sensitivity, selectivity, security and dependability across studied operating and fault conditions; review limits and backups.',
 'يثبت اختبار الطرف إلى الطرف أن العنصر المعني والمخرج والقاطع وواجهات PMS/التوربين تستجيب كما في المصفوفة، لا أن كل جهاز يعمل منفرداً فقط.|End-to-end testing establishes the selected element, output, breaker and PMS/turbine interfaces follow the matrix, not just standalone equipment function.',
 'أنشئ مصفوفة اختبار افتراضية لكل منطقة: عطل داخل/خارج، فشل قاطع، خطأ قياس وحد تشغيل مسموح؛ قارن المراجع والنتائج وسجل القبول.|Create fictional test matrix for zones: internal/external fault, breaker failure, measurement error and allowed operating boundary; compare references and evidence.',
 'لماذا لا تكفي FAT وحدها؟ لأن SAT والاختبار المتكامل يتحققان من التوصيلات والواجهات المطبقة فعلياً حسب خطة المشروع.|Why is FAT alone insufficient? SAT and integrated tests verify installed interfaces and wiring under the project plan.'
 ],
 'ct':[
 'CT أولي + قلب مغناطيسي + ملف ثانوي|Primary CT, magnetic core and secondary winding',
 'يقوم التيار الأولي بإنشاء فيض في القلب، ويحاول تيار الثانوي موازنة الأمبير-لفة. العبء والمقاومة يحددان الجهد المطلوب، والتشبع يشوه الإشارة.|Primary current creates flux, secondary ampere-turns balance it. Burden and resistance set required voltage; saturation distorts output.',
 'CT 600/5 = 120؛ عند 3 A ثانوي التيار المثالي 360 A أولي. العلاقة صالحة في نطاق الدقة، لا أثناء التشبع الشديد.|CT 600/5 = 120; 3 A secondary represents ideal 360 A primary. Valid within accuracy range, not deep saturation.',
 'يستخدم الريليه إشارة CT لمعالجة عناصر الحماية؛ قلب القياس وقلب الحماية يختلفان في الوظيفة والدقة والتشبع. لا تفتح ثانوي CT حي.|Relay uses CT signal for protection; metering and protection cores differ in accuracy and saturation duty. Never open an energized CT secondary.',
 'ليس CT مرحل فصل؛ بل مصدر قياس مستقل يؤثر في موثوقية جميع العناصر اللاحقة.|CT is not a trip relay; it supplies measurement essential to downstream elements.',
 'راجع نسب CT والقطبية والعبء والشهادة والمنحنى وإثبات التركيب؛ فحوص CT فقط عبر إجراءات معتمدة مع عزل مناسب.|Review CT ratios, polarity, burden, certificate, curve and installation evidence; CT tests only under approved isolation.',
 'هل نسبة 600/5 تكفي لاختيار CT؟ لا، تحتاج الوظيفة والفئة والعبء وتحمل التيار وظروف التشبع.|Is 600/5 enough to select CT? No; duty, class, burden, withstand and saturation matter.'
 ],
 'phasor':[
 'CT/VT → مرشح تماثلي → ADC|CT/VT → analog filter → ADC',
 'تحد المرشحات من aliasing، ثم تحول ADC الإشارة إلى عينات. تستخرج الخوارزمية RMS أو المكونات الأساسية والزاوية من العينات وفق تصميم الجهاز.|Filters reduce aliasing and ADC digitizes samples. Algorithms extract RMS or fundamental phasor and angle according to device design.',
 'RMS=√(Σx²/N)، ومتجه التردد الأساسي يمكن تقديره من DFT بنافذة مناسبة. لا يساوي RMS الحقيقي مقدار الفيزور دائماً مع التوافقيات.|RMS=√(Σx²/N); fundamental phasor can be estimated by DFT with suitable window. True RMS and fundamental phasor differ with harmonics.',
 'تستخدم المعالجة شرط جودة الإشارة والترشيح ومنطق الحماية؛ كل عنصر له كميات قرار مختلفة ولا تتطابق زمنياته.|Processing uses validity, filtering and function logic; elements differ in decision quantities and timing.',
 'ترسل الخوارزمية نتيجة عنصر إلى منطق إخراج، لا تتحول كل عينة غير طبيعية إلى Trip.|An element result feeds output logic; not every abnormal sample becomes a trip.',
 'راجع موجة جيبية نظيفة، توافقيات، وتشبع أو انحراف تردد؛ قارن RMS والفيزور مع مصدر مستقل في محاكاة.|Review clean sine, harmonics, saturation or frequency drift; compare RMS and phasor with independent simulated reference.',
 'لماذا قد تختلف زاوية الريليه عن قراءة جهاز آخر؟ نافذة الحساب والترشيح والمرجع والتزامن والتشوه قد تختلف.|Why may relay angle differ from another instrument? Window, filtering, reference, timing and distortion may differ.'
 ],
 'capability':[
 'قياسات MW وMVAr وV وI وحالة AVR|MW/MVAr, voltage/current and AVR state',
 'تحدد القياسات نقطة تشغيل المولد على منحنى P-Q، ويجب مقارنتها بحدود الجهد والتبريد الفعلية لا بالقدرة الاسمية فقط.|Measurements locate the operating point on P-Q curve; compare with actual voltage/cooling limits, not just nameplate rating.',
 'S²=P²+Q² في الحالة المتوازنة الجيبية. 40 MW و30 MVAr =50 MVA؛ حدود الحقل والحرارة والاستقرار قد تكون أشد تقييداً.|S²=P²+Q² in balanced sinusoidal conditions. 40 MW and 30 MVAr =50 MVA; field, heating and stability constraints may be tighter.',
 'PMS يوزع الطلب ضمن القدرة المتاحة؛ OEL/UEL وAVR يقيدون الإثارة حسب التصميم. المنحنى ليس عنصر حماية مستقل ولا إعداد Trip.|PMS dispatches within available capability; OEL/UEL and AVR constrain excitation by design. The curve is not an independent protection element or trip setting.',
 'ترسل حالة المحددات والتشغيل إلى المشغل وPMS، بينما الحمايات 40 و24 و49 وغيرها تطبق استجابة مستقلة حسب التنسيق.|Limiter/operating status goes to operator and PMS, while 40, 24, 49 and others protect independently per coordination.',
 'قارن نقطتي نفس MVA باتجاه Q مختلف، وتغير الجهد ومحددات الإثارة؛ راجع منحنى OEM المعتمد وخريطة التنسيق.|Compare equal-MVA points with opposite Q, voltage changes and excitation limits; use approved OEM curve and coordination map.',
 'هل دائرة MVA هي كامل القدرة المسموحة؟ لا، تتداخل معها حدود الحقل والتبريد والتوربين والاستقرار.|Is the MVA circle the whole permitted region? No; field, cooling, prime mover and stability restrict it.'
 ]
};
const idMap={'operation-electrical-relay-reverse-power':'reverse','commissioning-electrical-relay-differential':'87g','construction-electrical-relay-ct-design':'ct','commissioning-electrical-relay-phasors':'phasor','operation-electrical-pms-study-capability':'capability'};
export const circuitKey=id=>idMap[id]||(id.startsWith('operation-electrical-relay-gen-')?id.slice('operation-electrical-relay-gen-'.length):'');
export function circuitContent(id,i,en){
 const d=data[circuitKey(id)],n=+!!en;if(!d||i>2||i<0)return [];
 const labels=i===0?['مكونات دائرة القياس|Measurement components','معادلة أو أساس الحساب|Calculation or logic basis','كيف يتخذ الريليه القرار؟|How the relay decides','مسار الإشارة والمخرجات|Signal and output path']:i===1?['حالات الفحص والتحقق|Verification and test cases','التكامل مع المنظومات الأخرى|System interfaces']:['سؤال مقابلة مع التفسير|Interview question and reasoning','مراجعة الحساب|Calculation review'];
 const vals=i===0?[d[1],d[2],d[3],d[4]]:i===1?[d[5],d[4]]:[d[6],d[2]];
 return labels.map((x,k)=>[B(x,n),B(vals[k],n)]);
}
export function circuitText(id,i,en){return circuitContent(id,i,en).map(x=>x.join(' — ')).join('\n\n')}
// Simplified topology illustration; no terminals, relay settings, or operational wiring.
function topology(k,en,esc){
 const tr=(a,b)=>en?b:a;
 const isdiff=k==='87g',ground=['64g','59n'].includes(k),field=k==='64f',
 vt=['40','24','78','27-59','81','50-27','25','reverse','capability','phasor','50-51'].includes(k),
 ct=['87g','40','78','46','49','50-51','50bf','50-27','reverse','ct','phasor','capability'].includes(k);
 if(['trip-matrix','86','testing','digsi','coordination'].includes(k))return '';
 const lab=(x,y,txt)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="13" fill="#243c4d">${esc(txt)}</text>`;
 const dotted=(d)=>`<path d="${d}" fill="none" stroke="#00776b" stroke-width="2" stroke-dasharray="5 4"/>`;
 const measurement=field?`${lab(135,36,'DC exciter / rotor')}<rect x="90" y="48" width="90" height="40" rx="5" fill="#eaf5f2" stroke="#00776b"/><path d="M180 68 H260 V105 H185" fill="none" stroke="#344a60" stroke-width="2"/><rect x="185" y="105" width="95" height="40" rx="4" fill="#fff" stroke="#344a60"/>${lab(232,129,'Field winding')}${dotted('M232 145 V182 H300 V217')}${lab(176,191,tr('مراقب العزل','Insulation monitor'))}`:
 `<path d="M60 100H460" stroke="#344a60" stroke-width="3" fill="none"/><circle cx="154" cy="100" r="32" stroke="#344a60" stroke-width="2" fill="white"/>${lab(154,105,'G')}${lab(154,58,tr('المولد','Generator'))}
 <rect x="336" y="88" width="34" height="24" fill="white" stroke="#344a60" stroke-width="2"/>${lab(353,77,'GCB')}<path d="M460 68V133" stroke="#344a60" stroke-width="6"/>${lab(460,55,tr('الباص','Bus'))}
 ${isdiff?'<circle cx="98" cy="100" r="12" fill="#fff" stroke="#00776b" stroke-width="3"/>'+lab(97,131,'CT-N')+dotted('M98 112 V195 H265 V217'):''}
 ${ct?'<circle cx="255" cy="100" r="12" fill="#fff" stroke="#00776b" stroke-width="3"/>'+lab(255,132,'CT')+dotted('M255 112 V217'):''}
 ${vt?'<path d="M287 100 V146" stroke="#344a60" stroke-width="2"/><circle cx="287" cy="158" r="12" fill="#fff" stroke="#00776b" stroke-width="2"/>'+lab(313,161,'VT')+dotted('M287 170 V217'):''}
 ${ground?'<path d="M60 100 V137" stroke="#344a60" stroke-width="2" fill="none"/><rect x="48" y="137" width="24" height="29" fill="white" stroke="#344a60"/><path d="M60 166 V181 M48 181 H72 M52 187 H68 M56 193 H64" stroke="#344a60" stroke-width="2"/>'+lab(105,151,'Zg')+lab(118,174,tr('قياس التعادل','Neutral sensing'))+dotted('M72 150 H125 V204 H220 V217'):''}
 ${k==='25'?'<path d="M410 100 V146" stroke="#344a60" stroke-width="2"/><circle cx="410" cy="158" r="12" fill="#fff" stroke="#00776b" stroke-width="2"/>'+lab(435,161,'VT-B')+dotted('M410 170 V197 H340 V217'):''}
 ${!vt&&!ct&&!ground?dotted('M353 112 V197 H340 V217'):''}`;
 return `<div class="pc-topology" dir="ltr"><svg viewBox="0 0 520 305" role="img" aria-label="${tr('رسم أحادي مبسط لمسار القياس','Simplified single-line measurement schematic')}">${measurement}<rect x="206" y="217" width="145" height="41" rx="6" fill="#eaf5f2" stroke="#00776b" stroke-width="2"/>${lab(278,242,tr('وظيفة الريليه','Relay function'))}<rect x="382" y="217" width="124" height="41" rx="6" fill="#f6eee2" stroke="#9a5a20" stroke-width="2"/>${lab(444,242,tr('واجهة المخرج','Output interface'))}<path d="M351 237H382" stroke="#9a5a20" stroke-width="3"/><path d="M444 217 V190 H353 V113" stroke="#9a5a20" stroke-width="1.6" stroke-dasharray="4 5" fill="none" ${field?'visibility="hidden"':''}/>${lab(278,283,tr('تمثيل الإشارات فقط — لا أطراف توصيل','Signal paths only — no wiring terminals'))}</svg></div>`;
}
// Qualitative characteristics used for reading concepts, without numeric settings.
function characteristic(k,en,esc){
 const tr=(a,b)=>en?b:a;
 const configs={
 '87g':[tr('تيار الكبح Irest','Restraint Irest'),tr('تيار التشغيل Iop','Operate Iop'),'M55 155 L115 155 L230 95 L315 28',tr('خط توضيحي للتمييز بين التشغيل والكبح، لا خاصية جهاز فعلية.','Illustrative operate/restraint boundary, not a relay setting.')],
 '50-51':[tr('التيار I','Current I'),tr('زمن الاستجابة','Response time'),'M85 28 C100 93 140 138 315 157',tr('خاصية زمنية عكسية توضيحية؛ لا تستخدم أزمنة أو تيارات من الرسم.','Qualitative inverse-time concept; no setting values.')],
 '24':[tr('نسبة V/Hz','V/Hz ratio'),tr('مدة التحمل','Withstand time'),'M85 28 C100 88 170 140 315 157',tr('منحنى مفاهيمي: زيادة الفيض قد تقلل مدة التحمل. يعتمد المنحنى الحقيقي على المصنع.','Conceptual: increased flux may reduce withstand time. Actual curve is OEM-specific.')],
 '46':[tr('تيار التتابع السالب I₂','Negative-sequence I₂'),tr('المدة','Duration'),'M85 28 C107 103 162 145 315 157',tr('مفهوم تراكم I₂²t؛ لا يمثل نموذج الحماية الفعلي.','I₂²t accumulation concept; not an actual protection model.')]
 };
 const v=configs[k];if(!v)return '';
 return `<figure class="pc-characteristic"><h3>${tr('قراءة المنحنى المفاهيمي','Reading the conceptual characteristic')}</h3><svg dir="ltr" viewBox="0 0 360 215" role="img" aria-label="${esc(v[3])}"><path d="M55 20V170H326" stroke="#243c4d" stroke-width="2" fill="none"/><path d="${v[2]}" stroke="#00776b" stroke-width="3" fill="none"/><text x="190" y="194" text-anchor="middle" font-size="12" fill="#243c4d">${esc(v[0])}</text><text x="56" y="14" font-size="12" fill="#243c4d">${esc(v[1])}</text></svg><figcaption>${esc(v[3])}</figcaption></figure>`;
}
export function circuitDiagram(id,en,esc){
 const k=circuitKey(id),d=data[k],n=+!!en;if(!d)return '';
 const tr=(a,b)=>en?b:a;
 const node=(title,body,kind)=>`<details class="pc-node pc-${kind}"><summary>${esc(title)}</summary><p>${esc(body)}</p></details>`;
 return `<figure class="pc-diagram" aria-label="${tr('مخطط الإشارات التعليمي','Interactive functional signal schematic')}"><h3>${tr('الدائرة الوظيفية — اضغط على المكونات','Functional circuit — select a component')}</h3>${topology(k,en,esc)}<div class="pc-flow">${node(B(d[0],n),B(d[1],n),'input')}<span class="pc-connector">${tr('قياس وإشارات','Measurement signals')}</span>${node(tr('معالجة رقمية وحساب','Digital processing and calculation'),B(d[2],n),'input')}<span class="pc-connector">${tr('كمية القرار','Decision quantity')}</span>${node(tr('منطق الوظيفة والإشراف','Function logic and supervision'),B(d[3],n),'decision')}<span class="pc-connector pc-command">${tr('مخرج حسب المخطط','Scheme-specific output')}</span>${node(tr('واجهة القرار والمعدات','Output / equipment interface'),B(d[4],n),'output')}<span class="pc-connector pc-feedback">${tr('تحقق من الاستجابة','Verify response')}</span>${node(tr('Feedback وسجل الأحداث','Feedback and event record'),B(d[5],n),'feedback')}</div><figcaption>${tr('مخطط وظيفي تعليمي، وليس رسم توصيل كهربائي أو مخطط أطراف أو إعدادات معتمدة. القياس والقرار والمخرج والتأكيد مسارات مختلفة.','Educational functional schematic, not wiring, terminal or approved settings. Measurement, decision, output and feedback are distinct paths.')}</figcaption></figure>${characteristic(k,en,esc)}`;
}
