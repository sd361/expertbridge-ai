// Generic training scenarios. References, people, quantities and prices are fictional.
export const tracks=[];
export const topics=[];
function group(id,icon,ar,en){
 tracks.push({id,icon,name:[ar,en],items:[]});
}
function topic(id,ar,en,arStory,enStory,arSteps,enSteps,arColumns,enColumns,tool=''){
 const group=tracks.at(-1);
 const item={id,group:group.id,name:[ar,en],story:[arStory,enStory],steps:[arSteps.split('|'),enSteps.split('|')],columns:[arColumns.split('|'),enColumns.split('|')],tool};
 group.items.push(item);
 topics.push(item);
}
group('lead','UsersRound','الإدارة والقيادة','Management & leadership');
topic('mandate','ميثاق المشروع وتوزيع الصلاحيات','Project charter & RACI',
 'طالب فريق الإنتاج بتسريع تسليم ضاغط. من يضع الخطة ومن يملك قرار اعتمادها؟','Production wants an earlier compressor handover. Who plans the change and who can approve it?',
 'حدّد ناتج المشروع ومعيار نجاح قابل للقياس وحدود الميزانية.|سمِّ المنفّذ R وصاحب المساءلة A لكل مخرج، ثم من يُستشار C ومن يُبلّغ I.|راجع سلطة الاعتماد وحدود التفويض قبل تسجيل الموعد كالتزام.',
 'Record a deliverable, a measurable outcome and a budget boundary.|Assign a responsible lead (R), an accountable owner (A), consultees (C) and recipients (I) for each output.|Check delegated authority before committing to a date.',
 'المخرج|منفّذ R|مساءلة A|استشارة C|إبلاغ I|حد التفويض|معيار النجاح','Deliverable|R|A|C|I|Authority limit|Success measure');
topic('resources','الموارد وتطوير الفريق','Resources & team development',
 'مجموعتان تحتاجان نفس مفتش الجودة يوم الخميس. حجز ساعات إضافية وحده لا يحل تعارض التوقيت.','Two crews need the same inspector on Thursday. Extra hours alone will not resolve a simultaneous booking.',
 'رتّب نقاط الفحص حسب موعدها وأثر تأجيلها على التسليم.|طابق كل مهمة مع كفاءة موثقة وتوفر فعلي وبديل مخوّل.|اتفق على التغطية وحدد مهمة تدريبية يقيمها مشرف وأثبت النتيجة.',
 'List inspection windows and the consequence of moving each one.|Check competence records, availability and qualified cover.|Agree coverage and record a supervised learning task with evidence of assessment.',
 'المهمة|الكفاءة|الوردية|الساعات|البديل|دليل التقييم','Task|Competency|Shift|Hours|Cover|Assessment evidence');
topic('minutes','أصحاب المصلحة ومحاضر الاجتماعات','Stakeholders & meeting minutes',
 'التشغيل يريد ضمان استمرارية الهواء والمشتريات تريد موعداً نهائياً. عبارة «نتابع الموضوع» تترك القرار معلّقاً.','Operations needs continuity of air supply and procurement needs a deadline. “Follow up” leaves the decision open.',
 'سجّل مطلب كل طرف وأثره على القرار.|حوّل النقاش إلى إجراء له مسؤول وموعد ودليل إغلاق.|وزّع المحضر وسجّل الاعتراضات وافصل قرار الاجتماع عن التعميد التعاقدي.',
 'Capture each stakeholder’s need and influence.|Turn discussion into an action with an owner, deadline and closure evidence.|Circulate minutes and log objections separately from formal contract instructions.',
 'الطرف|المطلب|القرار|الإجراء|مسؤول التنفيذ|الموعد|دليل الإغلاق','Stakeholder|Need|Decision|Action|Lead|Due|Closure evidence');
group('planning','ChartNoAxesCombined','التخطيط والكلفة','Planning & cost control');
topic('scope','نطاق العمل وهيكل التجزئة WBS','Scope of work & WBS',
 'يشمل العرض هواءً مؤقتاً أثناء ربط ضاغط جديد. لم يوضّح من يرفع المعدّة المؤقتة أو يربط إشارات الضاغط الدائم.','Temporary air is included for a compressor tie-in. Responsibility for removal and permanent controls is unclear.',
 'قسّم النطاق إلى تجهيز مؤقت وربط دائم ورفع التجهيز، وحدّد نقطة التسليم على الرسم.|اربط كل حزمة ببند سعر ومسؤول ومرجع قبول. اذكر الاستثناءات ومدة الخدمة المشمولة.|سجّل بدء الخدمة ونهايتها وإثبات المطابقة وآلية اعتماد الساعات الزائدة قبل احتسابها.',
 'Break down temporary supply, permanent integration and demobilization. Locate the handoff on the drawing.|Map each package to a price item, owner and acceptance reference. State exclusions and included time.|Log start, finish, quality evidence and the approval route for extra hours.',
 'حزمة WBS|حد التسليم|مرجع الرسم وإصداره|الخدمة المشمولة|المستثنى|بند السعر|بداية الخدمة|نهايتها|الإثبات|مرجع التمديد','WBS|Boundary|Drawing revision|Included service|Exclusions|Price item|Start|End|Evidence|Extension approval');
topic('schedule','الجدول والمسار الحرج CPM','Schedule & critical path',
 'مساران متوازيان للتسليم، توريد يستغرق 12 يوماً وتركيب قواعد يستغرق 9 أيام. كلاهما يسبق فحصاً مدته يومان.','Delivery takes 12 days, while foundations take 9 days in parallel. Both precede a two-day inspection.',
 'حدّد علاقات السبق وتقويم العمل وتاريخ تحديث الخطة.|في المثال يستغرق المشروع 14 يوماً وللقواعد سماح 3 أيام عند تساوي التقويم.|أعد حساب المسار بعد كل تغيير وسجّل أسباب الانحراف وخيارات الاستدراك والمسؤول.',
 'Set dependencies, calendars and a status date.|With a shared calendar the finish is day 14 and foundations have three days of float.|Recompute the path after changes and record causes, recovery options and ownership.',
 'النشاط|السابق|المدة|بداية الأساس|نهاية الأساس|المتوقع|السماح|إجراء الاستدراك','Activity|Predecessor|Duration|Baseline start|Baseline finish|Forecast|Float|Recovery action');
topic('earned','القيمة المكتسبة والتنبؤ بالكلفة','Earned value & forecasts',
 'دُفعت سلفة للمورّد بينما لم يكتمل اختبار المصنع. هل تعكس الدفعة نسبة إنجاز الحزمة؟','A supplier advance was paid before the factory test. Does that show the package is complete?',
 'ثبّت تاريخ القياس وميزانية الإكمال وقواعد كسب الإنجاز.|قارن قيمة العمل المثبت بخطة الفترة وكلفته الفعلية على نفس الأساس. افصل السلفة عن الإنجاز.|قارن التوقع عند عودة الكفاءة للخطة مع استمرار الكفاءة الحالية. راجع المواعيد في الجدول.',
 'Freeze a data date, budget and earning rules.|Compare accepted progress with the plan and actual cost on the same basis. Keep advances separate.|Compare a return to budgeted performance with continued cost efficiency. Check milestone dates separately.',
 'تاريخ القياس|ميزانية BAC|مخطط PV|مكتسب EV|فعلي AC|فرضية التوقع|إجراء','Data date|BAC|PV|EV|AC|Forecast assumption|Action','earned');
group('assurance','ShieldCheck','المخاطر والجودة والسلامة','Risk, quality & HSE');
topic('risk','سجل المخاطر وخطة الاستجابة','Risk & response register',
 'قد يتأخر مجفف الهواء عن موعد الاختبار المشترك. وصول إشعار تأخير فعلي يغيّر طريقة المتابعة.','An air dryer might miss the joint test. A confirmed delay changes the follow-up.',
 'اكتب السبب والحدث المحتمل والأثر وحدّد الاحتمال والشدة حسب مقياس المشروع.|كلّف مالكاً بمراقبة مؤشّر مبكر وخطة استجابة وموعد مراجعة.|عند تحقق الحدث افتح مسألة فعلية واربطها بمرجع الخطر وسجّل أثرها المثبت.',
 'Write cause, event and impact. Rate likelihood and severity on the project scale.|Assign a risk owner, trigger, response and review date.|If it occurs, open an issue linked to the risk and capture verified impacts.',
 'السبب|الحدث|الأثر|احتمال|شدة|مؤشّر|استجابة|خطر متبقٍ','Cause|Event|Impact|Likelihood|Severity|Trigger|Response|Residual risk');
topic('quality','خطة الفحص وعدم المطابقة ITP / NCR','Inspection plans & nonconformity',
 'ورد تقرير مقاومة عزل بلا ظروف القياس. يحتاج فريق الاستلام إلى تحديد ما ينقص الدليل.','An insulation report arrives without test conditions. The handover team needs to identify the evidence gap.',
 'طابق الإصدار ومرجع القبول ونقطة التوقف أو الشهادة مع خطة الفحص.|صف النقص كواقعة وأحله لمراجع الجودة لتحديد التصنيف والإجراء.|وثّق الدليل المصحّح ومراجع الإغلاق وتاريخه دون اختلاق القراءات الناقصة.',
 'Check revision, acceptance reference and hold or witness point against the ITP.|Record the gap as a fact and refer classification and disposition to quality.|Record corrected evidence, reviewer and closure date without inventing missing readings.',
 'مرجع ITP|البند|فجوة الإثبات|الإجراء|مراجع الجودة|دليل الإقفال','ITP ref|Item|Evidence gap|Disposition|Reviewer|Closure evidence');
topic('hse','السلامة والبيئة وإدارة التغيير MOC','HSE, environment & MOC',
 'اقتُرح تغيير مؤقت في خدمة مساندة أثناء الصيانة. يتطلب الملف مراجعة الأثر التشغيلي والمخلفات الناتجة.','A temporary utility change is proposed during maintenance. The review must cover operational impact and waste.',
 'سجّل النطاق والأطراف المتأثرة ومراجع تقييم الخطر والتصاريح المعتمدة.|افصل موافقات السلامة والعزل عن موافقة الكلفة. وثّق مسؤول فرز المخلفات وسجل التسليم.|حدّد انتهاء التغيير ومسؤول التحقق من استعادة الحالة وتحديث السجلات.',
 'Log boundaries, affected teams and references to approved risk and permit records.|Separate safety and isolation approvals from commercial approval. Assign waste segregation and handover records.|Track expiry, restoration verification and record updates.',
 'التغيير|تقييم الأثر|مرجع التصريح|مرجع العزل|سجل المخلفات|تاريخ الانتهاء|دليل الاستعادة','Change|Impact review|Permit ref|Isolation ref|Waste record|Expiry|Restoration evidence');
group('procure','ClipboardList','المناقصات والمشتريات','Tendering & procurement');
topic('rfq','التأهيل وطلبات العروض وجداول الكميات','Prequalification, RFQ, RFP & BOQ',
 'عند شراء قطع غيار للوحات المحركات، يتكرر وصف متشابه لوحدات تختلف في التوافق.','Motor control spares have similar descriptions but different compatibility requirements.',
 'افحص أهلية المورد وقدرته ومرجع التوافق الفني.|استخدم طلب تسعير لنطاق محدد أو اطلب حلاً فنياً ومنهجية عند الحاجة.|وحّد وحدة القياس والكميات والنقل والفحص والمستندات، وعمّم الإيضاحات ضمن آلية الطرح.',
 'Check vendor qualification, capacity and compatibility evidence.|Use a quotation for a defined scope or request a technical solution and methodology.|Align units, quantities, freight, inspection and documents. Issue clarifications through the tender channel.',
 'الصنف|التوافق|الكمية|الوحدة|النقل|موعد التوريد|الإيضاح|إصدار الطرح','Item|Compatibility|Quantity|Unit|Freight|Delivery|Clarification|Tender revision');
topic('evaluate','التقييم الفني والتجاري للعروض','Technical & commercial evaluation',
 'عرض أقل سعراً يستثني النقل، وآخر يشمله. توحيد النطاق يسبق مقارنة الدرجات.','The lower quote excludes freight while another includes it. Make scopes comparable before scoring.',
 'ثبّت شروط التأهيل والأوزان المنشورة وسجّل أي تعارض مصالح.|تحقق من الشروط الإلزامية ووحّد التكلفة والعملة وحدود التوريد.|اربط كل درجة بدليل ودوّن التحفظات والمراجعة المستقلة قبل رفع التوصية.',
 'Record published gates, weights and potential conflicts.|Check mandatory conditions and align evaluated cost, currency and delivery boundary.|Link scores to evidence. Document exceptions and independent review before recommending an award.',
 'رمز العرض|الشروط الإلزامية|درجة فنية|الكلفة الموحّدة|الاستثناءات|الدليل|المراجع','Bid|Mandatory checks|Technical score|Evaluated cost|Exceptions|Evidence|Reviewer','bids');
topic('award','التفاوض والإحالة والشراء الحكومي','Negotiation, award & public procurement',
 'بعد فتح العروض اقترح أحد الأطراف تخفيض السعر مقابل تقليل الضمان. قد يؤثر ذلك في أساس المنافسة.','After opening, a bidder offers a discount for a shorter warranty. This could change the basis of competition.',
 'راجع طريقة الشراء والتعليمات النافذة ووثائق المناقصة قبل أي تفاوض أو استيضاح.|حدّد سقف التفويض ونقاط المقايضة المسموحة وسجّل القرارات ومحضر اللجنة.|أرفق أسباب التوصية والموافقات وسجل الاعتراضات وإشعار الإحالة حسب المسار المعتمد.',
 'Check the procurement method, applicable rules and tender conditions before clarification or negotiation.|Define delegated limits and permitted trade-offs. Record committee decisions.|Attach rationale, approvals, objections and award communications under the approved process.',
 'مرحلة الشراء|مرجع الصلاحية|الاستيضاح|حالة الاعتراض|توصية اللجنة|الاعتماد','Procurement step|Authority|Clarification|Objection status|Committee recommendation|Approval');
topic('vendor','الموردون وأوامر الشراء والشحن','Suppliers, purchase orders & logistics',
 'اكتمل تصنيع لوحة ولم يصل ملف الفحص. هل تُسجّل الحزمة جاهزة للشحن؟','A panel has been built but its inspection pack is missing. Is the package ready to ship?',
 'طابق أمر الشراء مع برنامج المستندات وشروط الإفراج للشحن.|سجّل نتائج فحص المصنع والملاحظات المتبقية ومسؤول كل إجراء.|تتبّع الشحن والاستلام والنواقص وأداء التسليم في الموعد واكتمال الكمية.',
 'Match the purchase order to the document schedule and release conditions.|Track factory test evidence, remaining comments and action owners.|Track transport, receipt, shortages and on-time, in-full delivery.',
 'أمر الشراء|خطة التصنيع|فحص المصنع|إذن الشحن|المتوقع|المستلم|النواقص','PO|Manufacturing plan|Factory test|Shipping release|ETA|Received|Shortages');
group('contracts','BriefcaseBusiness','إدارة العقود والتنفيذ','Contract administration');
topic('types','أنواع العقود وتوزيع المخاطر','Contract types & risk allocation',
 'يشمل عقد EPC التصميم والتوريد والإنشاء. جزء من الأعمال محدد، بينما كميات الكابلات غير محسومة.','An EPC package includes design, procurement and construction. Some work is defined while cable quantities remain uncertain.',
 'افصل مسؤولية تسليم المشروع عن طريقة التسعير.|قارن المبلغ المقطوع وسعر الوحدة والكلفة المستردة مع الأتعاب من حيث القياس والتدقيق.|وثّق فرضيات الكميات وتوزيع المخاطر وترتيب أولوية المستندات حسب العقد.',
 'Separate delivery responsibility from pricing method.|Compare lump sum, unit rates and cost plus fee in terms of measurement and audit.|Record quantity assumptions, risk allocation and the contract’s document hierarchy.',
 'النطاق|نموذج التسليم|أساس السعر|مخاطر الكميات|المسؤول|طريقة التدقيق|الأولوية','Scope|Delivery method|Pricing|Quantity risk|Owner|Audit basis|Precedence');
topic('duties','الالتزامات والضمانات والتأمين','Obligations, guarantees & insurance',
 'تغيّر تاريخ التسليم المتوقع بينما بقي تاريخ انتهاء ضمان الأداء كما هو.','The delivery forecast moved while the performance security expiry stayed unchanged.',
 'استخرج نص الالتزام وحدث بدء المدة والمسؤول من النسخة الموقعة.|راقب تواريخ التقديم والصلاحية وشروط التجديد والإفراج لكل ضمان أو وثيقة تأمين.|سجّل التباين واطلب مراجعة الجهة المخوّلة واحتفظ بمرجع ردها.',
 'Extract the obligation, trigger and owner from the signed contract.|Track submission, expiry, renewal and release terms for each security or policy.|Flag mismatches for authorized review and retain the response reference.',
 'مرجع البند|الالتزام|الحدث|الانتهاء|موعد المراجعة|شروط الإفراج|مرجع الرد','Clause|Obligation|Trigger|Expiry|Review by|Release terms|Response');
topic('subcontract','المقاولون الثانويون وحدود المسؤولية','Subcontracts & interfaces',
 'يشمل العقد الرئيسي معايرة الحساسات، لكن عرض المقاول الفرعي ينتهي عند التركيب.','The main contract covers sensor calibration but the subcontractor stops at installation.',
 'قارن النطاقين بنداً بنداً وحدّد الفجوات والتداخلات في مصفوفة الواجهات.|حدّد من يوفر الأدوات والمستندات ويشهد الفحص ويتحمل إعادة العمل وفق البنود.|تابع موافقة الإسناد ومتطلبات الجودة والتسليم المرتبطة بالعقد الرئيسي.',
 'Compare scopes line by line and flag gaps and overlaps in an interface matrix.|Record responsibility for tools, documents, witnessing and rework under the terms.|Track subcontract approval, quality and handover requirements tied to the main contract.',
 'البند الرئيسي|البند الفرعي|حد المسؤولية|الفجوة|مسؤول المعالجة|الإثبات','Main clause|Subcontract clause|Boundary|Gap|Action owner|Evidence');
topic('documents','ضبط الوثائق والمراسلات RFI','Document control & RFIs',
 'يوجد إصداران مختلفان من قائمة الأجهزة ورقم طلب المعلومات غير ظاهر في السجل.','Two instrument lists differ and the information request is missing from the register.',
 'وحّد معرّف الوثيقة وإصدارها وحالة الاعتماد ومرجع الإرسال.|اربط السؤال بالرسم وأثره وموعد الرد. سجّل الحقول المفقودة في قائمة استثناءات.|تتبع إغلاق الرد وتوزيع النسخة السارية وسحب النسخ المستبدلة من التداول.',
 'Normalize document ID, revision, approval state and transmittal.|Link the query to its drawing, impact and response date. Log missing fields as exceptions.|Track response closure, current issue distribution and withdrawal of obsolete copies.',
 'الوثيقة|الإصدار|الحالة|مرجع الإرسال|الاستفسار|موعد الرد|الاستثناء|نسخة بديلة','Document|Revision|Status|Transmittal|Query|Response due|Exception|Superseding issue');
group('payment','NotebookPen','الدفعات والتغييرات','Payments & changes');
topic('measurement','القياس وكشوف الكميات','Measurement & quantities',
 'تم توريد 80 متراً من الكابل وقُبل تركيب 55 متراً فقط. يخص بند التقييم التركيب المقبول.','Eighty metres of cable arrived and 55 metres of installation were accepted. The item pays for accepted installation.',
 'حدّد وحدة القياس والحدود والاستثناءات من بند جدول الكميات.|طابق الكمية التراكمية مع الكشف الموقّع واطرح ما سبق اعتماده.|إذا كان السابق 40 متراً تكون كمية الفترة 15 متراً. احتفظ بفرق التوريد في سجل منفصل.',
 'Check the BOQ unit, boundaries and exclusions.|Reconcile signed cumulative quantities and deduct quantities previously certified.|If 40 metres were previously certified, the period adds 15. Track deliveries separately.',
 'البند|الوحدة|التراكمي|السابق|الحالي|سعر الوحدة|محضر القياس','Item|Unit|Cumulative|Previous|Current|Unit price|Measurement record');
topic('ipc','المستخلصات والاستقطاع واسترداد السلفة','Interim payments & retention',
 'المستخلص تراكمي. طرح إجمالي الدفعات السابقة قبل حساب الاستقطاع قد يكرر الخصم.','A payment application is cumulative. Mixing gross valuations and previous net certificates can double count deductions.',
 'اجمع قيمة الأعمال المقبولة والتغييرات المستحقة دون تكرار.|راجع أساس الاستقطاع واسترداد السلفة والسقوف والضرائب وفق شروط العقد.|طابق الصافي التراكمي مع صافي ما سبق اعتماده وافصل النقد المسدّد فعلاً.',
 'Compile accepted work and eligible changes once.|Check retention base, advance recovery, caps and taxes against the terms.|Reconcile cumulative net value with prior net certificates. Track cash paid separately.',
 'فترة|أعمال تراكمية|تغييرات|استقطاع|استرداد تراكمي|صافي سابق|صافي الفترة','Period|Cumulative work|Changes|Retention|Cumulative recovery|Previous net|Period net','payment');
topic('change','أوامر التغيير والتسعير VO','Change orders & pricing',
 'استمرت خدمة الهواء المؤقت ساعات إضافية. يوجد سجل تشغيل، لكن مرجع تعميد التمديد غير مكتمل.','Temporary air ran beyond the included hours. A service log exists but authorization for the extension is incomplete.',
 'قارن النطاق الأصلي بالتعليمات وحدّد صاحب الصلاحية.|أرفق سجل الساعات وأساس السعر والأثر الزمني واعرضها للمراجعة.|احتفظ بالطلب المعلّق منفصلاً عن قيمة العقد المعدلة إلى أن يثبت اعتماده.',
 'Compare the baseline scope with the instruction and delegated authority.|Attach service hours, price basis and schedule impact for review.|Keep pending amounts separate from the revised contract value until approved.',
 'مرجع التغيير|السبب|وصف الفرق|الساعات|أساس السعر|أثر المدة|حالة الاعتماد|قيمة معتمدة','Change ref|Reason|Scope delta|Hours|Price basis|Time effect|Status|Approved value','change');
group('claims','CalendarClock','المطالبات والنزاعات','Claims & disputes');
topic('notice','الإشعارات وبناء ملف المطالبة','Notices & claim records',
 'تأخر اعتماد مخطط وتنازع الطرفان على تاريخ العلم بالحدث.','A drawing approval is late and the parties disagree about when the event became known.',
 'أنشئ تسلسلاً زمنياً بتاريخ الحدث والعلم به ومراجع المراسلات.|استخرج المهلة ونقطة بدايتها والطرف وعنوان التبليغ من النص المعمول به وراجعها مع المختص.|اربط الحدث بالسبب والأثر والتخفيف والتكاليف الموثقة وإثبات استلام الإشعار.',
 'Build a timeline of occurrence, awareness and correspondence.|Verify the time limit, trigger, recipient and channel against the governing text with a specialist.|Connect cause, impact, mitigation, documented costs and proof of receipt.',
 'الحدث|العلم به|المرجع|المهلة حسب العقد|المستلم|دليل التبليغ|السبب والأثر|التخفيف','Event|Awareness|Clause|Contract deadline|Recipient|Delivery proof|Cause and effect|Mitigation');
topic('delay','تحليل التأخير وتمديد المدة EOT','Delay analysis & EOT',
 'تأخر نشاط خمسة أيام وله سماح يومان. في نموذج مبسّط دون تغييرات أخرى يتأثر الإنجاز بثلاثة أيام.','An activity slips five days with two days of float. In a simplified unchanged network, completion moves three days.',
 'ثبّت نسخة الجدول وتاريخ الحالة والمسار الحرج وقت الحدث.|راجع تواريخ التنفيذ والتأخيرات المتزامنة ومحاولات تقليل الأثر.|افصل الأثر المحسوب على الجدول عن قرار استحقاق الوقت أو التعويض.',
 'Identify the schedule version, status date and critical path at the time.|Review actual dates, concurrency and mitigation attempts.|Separate modelled schedule impact from any decision on time or compensation.',
 'النشاط|نسخة الجدول|التأخير|السماح|التزامن|أثر الإنجاز|أدلة التخفيف','Activity|Schedule version|Delay|Float|Concurrency|Finish impact|Mitigation evidence');
topic('dispute','التسوية وإدارة النزاع','Resolution & dispute management',
 'اتفق الطرفان على ساعات الخدمة واختلفا على تعرفة الساعة الإضافية.','The parties agree service hours but dispute the rate for extra hours.',
 'افصل الوقائع المتفق عليها عن مسائل التفسير والمبالغ المختلف عليها.|رتّب الأدلة ومواقف الطرفين وحدود تفويض التسوية.|اتبع مسار التصعيد والمواعيد المحددة مع المختص ودوّن نتيجة كل مرحلة.',
 'Distinguish agreed facts from interpretation and disputed sums.|Organize evidence, both positions and settlement authority.|Review the agreed escalation path and dates with a specialist and log each outcome.',
 'المسألة|المتفق عليه|الخلاف|دليل كل طرف|صاحب القرار|المسار|النتيجة','Issue|Agreement|Dispute|Evidence per party|Authority|Route|Outcome');
group('handover','CheckCircle2','التسليم والإقفال','Handover & closeout');
topic('punch','التشغيل التجريبي والاستلام الأولي','Commissioning & provisional acceptance',
 'اكتمل اختبار الضاغط وبقيت ملاحظات على مخطط الربط والتدريب ونسخة التسليم.','The compressor test is complete. Tie-in drawings, training and the handover revision still have open points.',
 'أنشئ قائمة متطلبات القبول حسب الحزمة تشمل الفحوصات والمخططات النهائية والتدريب.|صنّف الملاحظات بحسب أثرها على الاستلام وفق معايير المشروع وعيّن مسؤولاً وموعداً.|اربط كل إغلاق بدليل ومراجع، وارفع قرار القبول إلى الجهة المخولة.',
 'List package acceptance evidence including tests, as-built drawings and training.|Classify outstanding items by acceptance impact under the project rules. Assign dates and owners.|Record evidence and reviewer for each closure and refer acceptance to the designated authority.',
 'الحزمة|الملاحظة|التصنيف|يؤثر على الاستلام|المسؤول|الموعد|دليل الإغلاق','Package|Punch item|Class|Acceptance impact|Owner|Due|Evidence');
topic('warranty','العيوب والصيانة والضمان','Defects, maintenance & warranty',
 'تكرر إنذار بعد الاستلام. لا يكفي توقيته وحده لتحديد مسؤولية المورّد.','An alarm recurs after acceptance. Timing alone does not establish supplier liability.',
 'اربط البلاغ بمرجع التسليم ونطاق الضمان وتاريخه وسجل الصيانة.|افصل وصف العارض عن السبب المحتمل وأرفق تحليل العطل بعد مراجعته.|تابع رد المورد والتصحيح والتحقق من النتيجة وتاريخ إغلاق البلاغ.',
 'Link the report to acceptance, warranty scope, dates and maintenance history.|Separate symptom from hypothesis and attach reviewed failure analysis.|Track response, correction, result verification and closure.',
 'البلاغ|مرجع الضمان|الوصف|دليل العطل|رد المورد|التحقق|الإغلاق','Issue|Warranty ref|Symptom|Evidence|Supplier reply|Verification|Closure');
topic('close','الحساب الختامي والدروس المستفادة','Final account & lessons learned',
 'تختلف قيمة الحساب الختامي عن سجل أوامر التغيير لأن بنداً مخصوماً بقي في الكشف.','The final account differs from the change log because an omission remained in the valuation.',
 'سوِّ الأصل والإضافات والحذوفات والدفعات والاستقطاعات مع السجل المعتمد.|اعرض المطالبات المفتوحة وشروط الإفراج والتسليم النهائي للمراجعة.|أرشف قرارات الإقفال ثم سجّل الدرس والتعديل المطلوب على نموذج العطاء المقبل.',
 'Reconcile original value, additions, omissions, payments and retention.|Refer unresolved claims, release conditions and final handover for review.|Archive closeout decisions and record the improvement for the next tender.',
 'الأصل|صافي التغييرات|المعتمد|المسدّد|المتبقي|مطالبات مفتوحة|مرجع الإفراج|الدرس','Original|Net changes|Certified|Paid|Balance|Open claims|Release ref|Lesson','change');

export const findTopic=id=>topics.find(item=>item.id===id);
export const findTrack=id=>tracks.find(group=>group.id===id);
export const keyOf=s=>s.toLowerCase().normalize('NFKC').replace(/[أإآ]/g,'ا').replace(/[ى]/g,'ي').replace(/ة/g,'ه').replace(/[ً-ْـ]/g,'').trim();
export function matchTopics(q){
 const words=keyOf(q).split(/\s+/);
 return topics.filter(x=>{
  const group=findTrack(x.group);
  const index=keyOf([...x.name,...group.name,x.id,x.group,x.tool,...x.story,...x.columns.flat(),...x.steps.flat(),
   x.group==='contracts'?'عقد عقود contracts':'',x.id==='evaluate'?'مناقصة عطاء تحليل عروض tenders bids':'',x.id==='earned'?'evm cpi spi cost schedule':''].join(' '));
  return words.every(word=>index.includes(word));
 });
}
