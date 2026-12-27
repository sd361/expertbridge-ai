# ExpertBridge owner console
The existing owner and access checks are preserved. Apply database migrations 010 and 011 before deploying the server.
- Overview, members, mentor applications, bookings and audit keep their existing behavior.
- Content: bilingual supplemental guides, lessons and practice articles. Draft/publish through the owner console; the public resources library reads only the published projection. The original course curriculum and its progress are unchanged.
- AI: provider toggles and daily per-user reservation ceiling (Baghdad day), atop existing stricter server throttles. Counts represent reserved requests, including unsuccessful provider calls; no billing or token-price data is collected. Local tutor unaffected. Provider keys and the platform model are still server configuration.
- Subscriptions: IQD reference prices, manual availability and assignments. Free is always available with zero price. No payments, automatic renewal, entitlement enforcement or revenue claims.
- Analytics: aggregate activity only. Settings: bilingual resources announcement.
- Security: existing live-session checks, audit log, RLS and private tables. No personal chats/reports or payment information exposed.
Tests: npm test; tests/platform.sql (rollback-only, requires an existing owner). Do not run tests that provision a first owner on production.
