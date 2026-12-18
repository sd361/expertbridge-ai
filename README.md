# ExpertBridge AI · 0.5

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
* The existing test database already has the migrations. Only for a new Supabase project, apply db/001_initial_schema.sql, db/002_booking_availability.sql and db/beta.sql in that order, each once, before exposing the service. In Supabase Authentication configure the public HTTPS app origin and redirect allowlist. Keep email verification on and validate delivery with a controlled address before public enrollment. A verified user returns to the sign-in form. This preview has no in-app password recovery. Run tests/roles.sql only in a disposable test project as one transaction. It rolls back its fixtures.
* The optional OpenAI assistant stays off without OPENAI_API_KEY. Enabling it is a separate billing and privacy decision. If enabled, explicit requests from signed-in users send the selected lesson and question to the Responses API. The separate review plan works from quiz results without an AI service.
* No payments or recording of calls. Courses include 12 short lessons with checks, one 30-second silent explanatory video in two languages and an interactive current simulator. The material is for study. It does not authorize field operations or certification.

## Private data and limits

The browser stores a language choice and unsigned quiz results, separate from authenticated progress. Account data, progress and cloud bookings persist in Supabase. The server keeps Supabase sessions and WebRTC signaling in memory. The browser gets an opaque HttpOnly cookie. All authenticated database access uses the caller's token. Expired server sessions need a new login. Guest aliases, bookings and invitations can disappear on sign-out, restart or after four hours. Do not put contact details or sensitive material in display names or topics.

Invite IDs live in the URL fragment. Anyone signed in to the matching mode who holds the link can request the slot and see the chosen name and time. Only the confirmed pair can exchange signaling messages within the time window. A direct peer call may disclose network addresses and uses Google STUN. There is no TURN relay. Test two real devices on separate networks before relying on a call. Media is not relayed through the app.

This build is for a small free pilot. A sleeping or redeployed instance may reset sessions and guest data. For more than one instance move session storage, signaling and throttling to a shared store. Before a public launch verify production email, recovery, moderation, rate limits, backup and deletion processes. Progress is for self-assessment.

## Reviewing expert applications

Only the operator should review private public.expert_applications records in the database console. Verify the applicant independently. Agree on public name and bilingual headline with the applicant before publishing. Never copy private application text into the directory. The following template is for a reviewed application only. Bind the four parameters to the application UUID, agreed public name, Arabic headline and English headline in a trusted SQL client.

```sql
with reviewed as (
 update public.expert_applications set status='approved'
 where id=$1 and status in ('submitted','reviewing')
 returning applicant_id,category
)
insert into public.experts(user_id,category,display_name,headline_ar,headline_en,rate_iqd,is_approved,accepting_bookings)
select applicant_id,category,$2,$3,$4,0,true,true from reviewed
on conflict(user_id) do update set category=excluded.category,
 display_name=excluded.display_name,headline_ar=excluded.headline_ar,
 headline_en=excluded.headline_en,rate_iqd=0,is_approved=true,accepting_bookings=true;
```

An existing private host may already have a hidden expert row. The upsert keeps that row and any existing slots. Approval does not publish private slots.

Prior market research is retained in docs/LOCAL_MARKET_PLAN.md as historical context. The interface uses locally bundled Lucide icons and Noto Sans Arabic subsets. See docs for license notices.
