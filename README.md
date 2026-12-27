# ExpertBridge × Fieldwise · 0.9

One main repository and one Node service. The integrated web app is served at [ExpertBridge](https://expertbridge-sd361.onrender.com/#home). The same user session works for practice, consultations, reports and sessions.

## تثبيت التطبيق

افتح [صفحة التثبيت](https://expertbridge-sd361.onrender.com/install.html) في متصفح الجهاز أو اضغط زر التثبيت في التطبيق. تتيح الصفحة التثبيت المباشر عند توفره وتعرض خطوات كل متصفح. على الآيفون استخدم المشاركة في Safari ثم أضف التطبيق إلى الشاشة الرئيسية. افتح الأيقونة أول مرة وأنت متصل وتحقّق من حالة التمارين أسفل الصفحة. استعمل نفس رابط الاستضافة حتى لا تنشئ نسختين بجلستين منفصلتين.

The manifest's stable ID and start URL are shared by both pages on each origin. The build includes separate full-bleed Apple and Android maskable icons. Installation is initiated by the visitor. Offline caching excludes account and conversation endpoints. The static QR and copy button contain only the install URL, never visitor or session data.

To change a deployment origin, run `python delivery/qr.py https://example.org install-qr.svg` with ReportLab available for generation. Pass that SVG as the final argument of the edge build. For a direct Node deployment update the matching `data-qr-origin` in `public/install.html` and the SVG under `public/`. The QR stays hidden for mismatched origins. Increment the shell cache version when shipping an asset change.

## استخدام الهاتف دون اتصال

افتح الصفحة الرئيسية واتركها مفتوحة حتى تظهر عبارة «التمارين متاحة دون إنترنت» أسفل الشاشة. بعدها يمكنك فتح الرابط نفسه من المتصفح والجهاز نفسيهما ما دامت ملفات التطبيق محفوظة. تتطلب الحسابات والمزامنة والمحادثات والمكالمات اتصالاً. صدّر النماذج والسجلات قبل إغلاقها.

The public workspace renders before account sync. Each service worker checks its own complete asset list before showing offline readiness. No API response is stored in the offline cache.

* Run `node delivery/build.mjs offline /path/to/ExpertBridge-Offline.html` to generate a self-contained browser file from the public client. Use a browser that runs JavaScript in local HTML files.
* Run `node delivery/build.mjs edge /path/to/worker/index.js /path/to/install-qr.svg` for the alternate entry point. Publish it as a Worker ES module. Rebuild it after client or API changes. It serves the same public interface directly and routes only approved application calls to the original Node service. Sessions on each host are separate. No database credentials are embedded in either build.

## الإدارة والعقود

في [مسار الإدارة](https://expertbridge-sd361.onrender.com/#management) تابع مشروع مركز تعلّم افتراضي من الميثاق والتخطيط إلى الشراء والتنفيذ والإقفال. لكل موضوع نموذج تفاعلي وتصدير CSV. تستعمل الحاسبات فرضيات تدريبية، وتخضع القرارات الفعلية للعقد والتعليمات المعمول بها.

يتيح [سجل المتابعة](https://expertbridge-sd361.onrender.com/#management/register) تعيين الأدوار والمواعيد وإغلاق الإجراءات وتصدير السجل. نزّل نسخة JSON للاستعادة. تبقى بيانات السجل والنماذج والحاسبات في التبويب وتُمسح عند التحديث أو تغيير الحساب. استخدم بيانات افتراضية.

تعرض [مكتبة التمارين](https://expertbridge-sd361.onrender.com/#library) مسائل حسابية قصيرة ببيانات مصطنعة. يمكن فتح الفرع الهندسي أو موضوع الإدارة المرتبط أو إعداد سؤال للخبير.

Public background reading includes [rated criteria](https://www.worldbank.org/ext/en/what-we-do/project-procurement/rated-criteria), [contract management](https://pubdocs.worldbank.org/en/277011537214902995/CONTRACT-MANAGEMENT-GUIDANCE-September-19-2018-Final.pdf) and [earned value](https://www.energy.gov/projectmanagement/earned-value-management).

## مراحل المشروع

تبدأ [الأقسام](https://expertbridge-sd361.onrender.com/#home) بمرحلة الإنشاء. عند تبديل المرحلة يبقى التخصّص محدداً. داخل أي فرع يمكن الانتقال بين الإنشاء والتشغيل التجريبي والتشغيل لمقارنة مهام الفرع نفسه. ابحث مثلاً عن PMS أو مضخة. لكل مرحلة 3 تخصّصات و12 حالة قصيرة مع تفسير فوري. لا تدخل هذه الحالات في درجات التمارين القديمة.

* [الكهرباء](https://expertbridge-sd361.onrender.com/#stage/construction/electrical) تشمل ريليات الحماية وإدارة القدرة ومختبر الفحص والقوى الكهربائية.
* [أجهزة القياس والتحكّم](https://expertbridge-sd361.onrender.com/#stage/commissioning/instrumentation) تشمل المعايرة والحلقات وأنظمة التحكّم والصمامات.
* [الميكانيك](https://expertbridge-sd361.onrender.com/#stage/operation/mechanical) يشمل المضخات والضواغط والتوربينات والأنابيب.
* في [مختبر الفحص الكهربائي](https://expertbridge-sd361.onrender.com/#stage/commissioning/electrical/lab) اختر نوع المعدّة ثم «فتح استمارة الفحص». تتغيّر الخانات حسب النوع. سجّل البيانات مع الوحدات المعروضة واذكر مرجع الفحص. استخدم «اسأل خبير» على البند الذي تريد مناقشته. الاستمارات للتوثيق ولا تحدد قيم القبول.
* على الهاتف تظهر المكتبة والتمارين والدورات والجلسات والخطة ضمن «المزيد». يحتفظ «التمارين» بالتمارين المصححة ومتابعة النتائج.

The section index uses stable phase, discipline and branch IDs. The optional report fields `section` and `kit` fit the existing private JSON record. Read and write validation keeps the original breaker form available for older records. No database migration is required. Mentor questions use existing specialties, and the editable prompt supplies the specific phase and subject. All examples use synthetic records and do not control equipment.

## الدليل السريع

* افتح [الميدان](https://expertbridge-sd361.onrender.com/#field) وجرّب مثالاً أو أدخل قراءات من سجلّ تعليمي. لا توصّل أي جهاز بالمنصّة. أداة اقتراح القسم تستخدم كلمات دالّة، والحسابات تتم داخل المتصفح.
* تنقل «حلّ تمرين مشابه» موضوع التدريب ورقم حالة افتراضية. تبقى القراءات والوصف والتقارير خارج رابط التمرين وخارج سؤال الخبير التلقائي.
* افتح [التقارير](https://expertbridge-sd361.onrender.com/#reports) لإنشاء مسودة، والمعاينة، والتنزيل بصيغة JSON أو الطباعة. الحفظ الخاص بالحساب اختياري ويتطلّب تسجيل الدخول. تُفقد المسودات المؤقتة عند إعادة التحميل أو تغيير الحساب.
* لا تُدخل بيانات مواقع سرية. حقول الفحص لتوثيق الملاحظات. لا يصدر النظام تصريح عمل ولا يحدّد صلاحية المعدّة للتشغيل.
* لاستيراد تقرير قديم افتح رابط Fieldwise السابق في المتصفح الأصلي، نزّل ملف تقاريرك، ثم استورد الملف داخل التقارير في التطبيق الموحّد. راجع كل مسودة قبل أن تختار حفظها. الحسابات وكلمات السر والرسائل والمرفقات القديمة لا تنتقل.

## اسأل خبير

يفتح زر «اسأل خبير» من الدرس أو التمرين أو شاشة مراجعة عطل أو أحد بنود الفحص. تراجع نص سؤالك قبل إرساله، وتقدر تحفظه كملف. يظهر خبراء التخصّص المعتمدون المتاحون في الدليل. إذا لم يتوفّر أحد، يمكنك دعوة شخص تعرفه بنفسك إلى جلسة خاصة. الرابط يشمل حالة تدريبية مرتبطة، ويظل نصّك في هذا التبويب حتى تضغط إرسال. بعد التأكيد، استخدم «جلساتي» للدخول بالمحادثة أو الصوت أو الفيديو. الدعوات الخاصة لا تثبت مؤهّلات الشخص.

### Private messages

Apply `db/007_discussions.sql` after 006 on new projects. Run `tests/discussions.sql` only in a disposable test database. The discussion RPC checks the learner, approved mentor and specialty. It cannot query inspection records. Messages are stored for the participants with a limit of 80 per conversation. Closing a discussion makes it read-only. No automatic routing to a third party or email. Use Sessions → Messages to review replies. A separate confirmed room permits 60 recent in-memory messages, including for guests, until expiry, inactivity or a restart. Nothing is automatically sent.

## Repository layout

* `public/fieldwise/` contains the bilingual calculators, local CSV reader and report editor. The CSV reader handles one header with four ordered columns and simple comma-separated data rows. No quoting. Use decimal points. Numeric comparisons use the idealized models explained in the exercises.
* `server/main.mjs`, `server/cloud.mjs` and `db/006_fieldwise.sql` provide owner-only report access with explicit saves, up to 100 reports per user. Revisions prevent stale writes. New installations need this migration after 005. Exercise the transaction in `tests/fieldwise.sql` against a test project.
* `fieldwise/standalone/` preserves the original Python PWA from `sd361/fieldwise-ai` at `12214f0db21ca85d8aad3e32b977d148b71773be` (tree `a525270776c7076b6ebaadfe336250f3c1762463`). It includes the original document-assisted AI and separate sign-in for reference. Its assets, database, service worker and Python runtime are outside the public root and are never started by the integrated server. Keep future work in this repository. No data or account migration is automatic.
* The installable app caches a fixed allow-list of public UI files after a successful visit. The browser cache excludes API calls, account data, reports, rooms and uploads. Bump the cache version in `public/service.mjs` with any shell change. Reload an existing tab after the new shell has installed. Save any open drafts first. Calls, account access and private data require a network connection.


## المختبر العملي

افتح `/#lab` لتجربة 24 حالة هندسية و12 حالة مهنية بالعربية والإنجليزية. كل قسم يحتوي على أربع حالات قصيرة. تظهر القراءات والوثائق الحسابية قبل الإجابة، ثم خطوات الحل وسؤال للمناقشة. الغرض تعليمي. كل الرموز والقراءات افتراضية ولا تصف معدّات موقع بعينه.

* `/#lab/protection/0` · CT ratio and comparison of relay and primary-side readings
* `/#lab/loop/0` · Instrument scaling and display deviation
* `/#lab/logic/0` · Two AND gates, command and independent feedback, with a sandbox after scoring
* `/#lab/pump/0` · Pump pressure differences across two observation times
* `/#lab/power/0` · Gas turbine energy and weighted average power
* `/#lab/commission/0` · Instrument, junction box and I/O document matching
* Site English, procurement and SQL are also available from the practice page.

Each case has three checks. The results page compares first and best scores, offers a new variant, and prepares a review question. The approved directory can filter by specialty. The question can be edited before requesting a booking. Invitation fragments can carry a case ID and variant, never scores or the answer list. Copy the invitation immediately after creation to include that context. The optional calendar export uses UTC times, a generic title and the sessions page. It does not include the appointment ID, names or topic. Re-export calendar entries manually if the booking changes.

Browser progress for unsigned visitors is device-specific. Guest records are memory-only. Registered users have one compact private database row per topic with a first score, best score, last three checks, variant, attempt count and last submission UUID. Raw practice answers are transient. This is self-assessment only. Prepared questions may disclose skills chosen for review to a recipient if shared.

### Engineering references

* [Schneider Electric, P3U, current transformer ratio](https://download.se.com/files?p_Doc_Ref=P3U_en_M-NAM&p_File_Name=P3U_en_M_J006_ANSI_web.pdf&p_enDocType=User+guide#page=45)
* [NI, scaling linear current signals](https://knowledge.ni.com/KnowledgeArticleDetails?id=kA00Z000000PASfSAO)
* [Siemens, bit logic](https://docs.tia.siemens.cloud/r/simatic_s7_1200_manual_collection_enus_20/basic-instructions/bit-logic-operations/bit-logic-instructions)
* [KSB, differential pressure](https://www.ksb.com/en-global/centrifugal-pump-lexicon/article/differential-pressure-1118054)
* [EIA, measuring energy and power](https://www.eia.gov/energyexplained/electricity/measuring-electricity.php)

## Using the pilot

تجربة عربية وإنجليزية للتعلّم الفردي. تصفّح الدورات أو اختر «أنشئ موعداً خاصاً» واستخدم اسماً مستعاراً. أرسل الرابط لشخص موثوق، ثم افتح «جلساتي» وأكّد طلب الحجز. يمكن للطرفين دخول الغرفة من عشر دقائق قبل البداية حتى نهاية الموعد. عند التجربة على نفس الجهاز استخدم نافذتين منفصلتين إحداهما خاصة.

## Quick start

Use Node.js 24. There are no third-party runtime dependencies.

```sh
npm ci --ignore-scripts
npm test
npm start
```

Open http://127.0.0.1:3000 in your browser. Without Supabase the server offers private guest practice and four courses. Guest data is ephemeral. Use separate browser profiles to try both sides of a booking. Choose a start five minutes ahead to test the call immediately. Multiple tabs in the same browser profile share one cookie.

## Hosting

Run one Node web service. The build command is `npm ci --ignore-scripts && npm test`. The start command is `npm start`. Bind to the Render-provided PORT. Use /healthz for liveness. Check /api/health separately for a database catalog read. A successful catalog read alone does not validate email delivery.

* Set SUPABASE_URL to your https project origin and SUPABASE_PUBLISHABLE_KEY to a publishable project key in the service environment. Do not supply a privileged database or service role key.
* The existing test database already has the migrations. Only for a new Supabase project, apply db/001_initial_schema.sql, db/002_booking_availability.sql, db/beta.sql, db/004_practice.sql, db/005_practice_policy.sql, db/006_fieldwise.sql, db/007_discussions.sql, db/008_operator_console.sql and db/009_owner_invitation.sql in that order, each once, before exposing the service. In Supabase Authentication configure the public HTTPS app origin and redirect allowlist. Keep email verification on and validate delivery with a controlled address before public enrollment. A verified user returns to the sign-in form. This preview has no in-app password recovery. Run tests/roles.sql and tests/practice.sql only in a disposable test project as one transaction. It rolls back its fixtures.
* The AI tutor at `/#tutor` works without a service key. The optional operator-managed OpenAI model remains off unless OPENAI_API_KEY is configured on the server. Enabling it is a separate billing decision. Set OPENAI_MODEL to change the existing Responses model. Keep all secrets out of source and client bundles.
* No payments or recording of calls. Courses include 12 short lessons with checks, one 30-second silent explanatory video in two languages and an interactive current simulator. The material is for study. It does not authorize field operations or certification.

## AI tutor

Open `/#tutor` or follow **Ask AI** from a topic. Use `/#tutor/commissioning-electrical-pms` to focus a conversation. Signed-in learners get a suggested review from roadmap progress and lesson results. Guests and the single-file offline edition can study locally.

* **Course tutor** runs in the tab. A small bilingual classifier identifies the study task. A weighted nearest-neighbour search selects course material, with explicit mappings for common terms. Explanations, calculations and quiz feedback use the curriculum. The tutor does not certify competence or mark roadmap checks complete.
* **Browser AI** is offered in the online app if an English language model is already available through the browser's Prompt API.
* **OpenRouter** is optional for permanent app accounts. Sign in, choose Connect OpenRouter, review the requested grant on the provider's page, and return to this same address. Save drafts before leaving. OAuth with PKCE exchanges a single-use code on the server. The authorization page suggests a one-hour expiry and a $0.01 key limit. The server fixes requests to `openrouter/free` and zero maximum prices. Availability and usage limits depend on the provider. No paid route is substituted.
* The callback is restricted to the two published app origins in `server/tutor.mjs`. The server keeps the personal key in the current session in memory for up to an hour. Disconnecting, signing out, or a server restart removes it from the app. Revoke the grant separately at [OpenRouter](https://openrouter.ai/settings/keys). A suspended instance can lose sessions.
* Cloud requests include the typed question, up to two recent exchanges in the selected mode, and public study context. The app does not attach reports, course grades, files or profile information. Do not include confidential material in chat. Provider policies apply to submitted text. The transcript lives only in memory and clears on reload, change of model, sign-out or New chat. Local and cloud histories are separate.
* Run `npm test` to exercise the local model, every curriculum path, authentication boundaries, account isolation, callback validation, provider request constraints and delivery worker. Model exchange tests use synthetic provider responses.

## Private data and limits

The browser stores a language choice and unsigned quiz results, separate from authenticated progress. Account data, progress and cloud bookings persist in Supabase. The server keeps Supabase sessions and WebRTC signaling in memory. The browser gets an opaque HttpOnly cookie. All authenticated database access uses the caller's token. Expired server sessions need a new login. Guest aliases, bookings and invitations can disappear on sign-out, restart or after four hours. Do not put contact details or sensitive material in display names or topics.

Invite IDs live in the URL fragment. Anyone signed in to the matching mode who holds the link can request the slot and see the chosen name and time. Only the confirmed pair can exchange signaling messages within the time window. A direct peer call may disclose network addresses and uses Google STUN. There is no TURN relay. Test two real devices on separate networks before relying on a call. Media is not relayed through the app.

This build is for a small free pilot. A sleeping or redeployed instance may reset sessions and guest data. For more than one instance move session storage, signaling and throttling to a shared store. Before a public launch verify production email, recovery, moderation, rate limits, backup and deletion processes. Progress is for self-assessment.

## إدارة المنصة

بعد تفعيل المالك تظهر [إدارة المنصة](https://expertbridge-sd361.onrender.com/#admin) في قائمة الحساب، وفي «المزيد» على الهاتف. يحتاج الدخول إلى حساب دائم واتصال بالإنترنت. الصفحة لا تمنح صلاحية الإدارة لمن يفتح رابطها.

إذا حُجزت لك دعوة المالك، افتح صفحة `/owner.html` من النسخة الخاصة بحساب ChatGPT المالك. إذا كان لديك حساب، استعمل كلمة مرور التطبيق نفسها. للتسجيل للمرة الأولى اختر «إنشاء حساب». إذا واجهت مشكلة في رابط التأكيد، افتح `/owner.html#confirm` والصق عنوان زر التأكيد من أحدث رسالة داخل الحقل الخاص. بعد التأكيد اختر «تسجيل الدخول وتفعيل الإدارة». لا ترسل كلمة المرور أو رابط التأكيد لأحد. تسجيل حساب في النسخة العامة وحده لا يمنح صلاحية الإدارة.

إذا لم تُستخدم دعوة خاصة، يمكن لمسؤول قاعدة البيانات تعيين المالك الأول يدوياً بعد إنشاء الحساب وتأكيد بريده. من لوحة مشروع Supabase افتح Authentication ثم Users وتحقّق من بريدك وانسخ معرّف المستخدم UID. يستبدل مالك قاعدة البيانات النص بين علامتي الاقتباس أدناه بهذا المعرّف في SQL Editor، ثم يشغّل الأمر مرة واحدة. تأكد من هوية صاحب الحساب قبل التنفيذ. لا تشارك بيانات الدخول أو أي مفاتيح. عند العودة للتطبيق حدّث الصفحة أو أعد تسجيل الدخول.

```sql
select eb_private.activate_first_owner('YOUR_VERIFIED_USER_UUID'::uuid);
```

## Staff console

On an upgraded project, apply `db/008_operator_console.sql` once after 007 before deploying the new server. This step provisions no staff identities. Use an explicit verified UID for manual setup or a private invitation as described below. This action grants access to real member email addresses, private applications and role management. No browser role can run it. Never commit a real UUID or email address.

* The owner sees signups by Baghdad calendar day, course enrollments, account status, expert applications, appointment timing and a decision log. Membership and public expert approval are independent.
* A reviewer can only process mentor applications and cannot approve their own application. Verify the applicant independently. Agree on the public name and bilingual headlines before publishing. Only those fields and the chosen specialty are used for the listing. Private slots remain private.
* Suspension blocks the account’s protected app requests, removes its server sessions on this instance and stops new public requests. It does not delete Auth data, cancel bookings, disconnect existing peer media, or restrict public content. Remove reviewer access before suspending a reviewer. After restoration, explicitly relist an approved mentor if appropriate.
* The owner can cancel future free sessions. Staff cannot read private messages, meeting subjects, saved reports or AI conversations through this interface. The audit trail stores IDs, state changes, timestamps and decision names.
* The alternate private Site also has `/admin-preview.html`. The walkthrough runs entirely in the tab with fictional data, and has no network access for API requests. Reset or reload to start again.
* Run `npm test` to test the app and API with synthetic identities. For a disposable project with no existing owner, run `tests/console.sql` as a single transaction after the migrations. It rolls back every fixture.

Prior market research is retained in docs/LOCAL_MARKET_PLAN.md as historical context. The interface uses locally bundled Lucide icons and Noto Sans Arabic subsets. See docs for license notices.


### Optional private invitation

Apply `db/009_owner_invitation.sql` after 008 for the owner-only Site. The setup page is excluded from the public web service and offline builds. It requires a signed-in Site owner, an active private invitation, the matching confirmed Supabase account and a fresh password login. The invitation is consumed atomically on the first successful activation. User metadata and registration order never determine privileges.

For a fresh deployment designate the owner out of band. Configure private Site secrets `EB_OWNER_EMAIL` (normalized email) and `EB_OWNER_TICKET` (32 random bytes as lowercase hex). Store only SHA-256 digests of their UTF-8 strings in the single invitation row, with an expiry of 14 days or less. Use database administrator access for this operation. Keep all values out of source. Redeploy the private Site after changing these settings. Revoke outstanding invitations by removing the private row. Removing an invitation does not revoke an active owner. Remove the two setup secrets after successful activation, then redeploy. Keep email confirmation enabled and check email delivery and redirect settings before rollout.


For direct signup confirmation in the private owner page, also set `EB_AUTH_ORIGIN` to the same Supabase project origin and `EB_AUTH_PUBLIC` to its **publishable** client key. The browser submits the signup confirmation to the configured Supabase project only. It ignores the email link's redirect destination and discards the confirmation session. Owner activation still requires the separate password sign-in and the invitation check. Use `/owner.html#login` for existing accounts and `/owner.html#create` for a new account. Configure the Auth Site URL to match the HTTPS application and allow its exact redirect URL in the Supabase dashboard for ordinary email clicks.
