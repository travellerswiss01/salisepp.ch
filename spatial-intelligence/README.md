# Salisepp 360 Intelligence — master plan / v0.1 (2026-12-06)

## Positioning
Sell actionable business outcomes, not merely panoramic imagery. First market: Swiss real estate. Second pilot: owned farm-shop commerce. Hotels only after initial repeatable traction. No client assets or data without documented permission.

## Current deliverable
- Browser-only pilot: consent before any event, pseudonymous local browser token, room entries, visible non-idle dwell, repeat visits, explicit interactions, local dashboard, deletion.
- No real property photographs, personal contacts, cloud collection, CRM calls, AI model calls or production launch. Suggestions are deterministic rules and must not infer finances, buying intent or willingness to pay.
- Run locally: from the repository root, `python3 -m http.server 8000`; open `http://localhost:8000/spatial-intelligence/`. Test: `node spatial-intelligence/analytics.test.mjs` (Node 22 recommended).
- Viewer integration contract: import createSpatialAnalytics; invoke consent(true) only after voluntary opt-in; enterRoom(stableSceneId) on successful scene change; action(allowedType) for an actual click; newVisit() on a new visit; finish() on exit; consent(false) for deletion.
- Local session timings are approximate. Repeated visits mean the same consenting browser, not necessarily the same person.

## Product roadmap and decision gates
1. P0: reusable event SDK + isolated demo; verify no data before opt-in, room timing, idle/hidden behavior, repeat visit, deletion. Identify actual panorama viewer repository and hook scene events.
2. P1: Cloudflare Pages + Workers + D1, tenant isolation, authenticated role-scoped dashboard, expiring revocable invitations, separate optional named-visitor consent, aggregation by default, data retention 30 days pilot, deletion/export, audit logs, rate limits, signed tokens and replay defense. Do not ship until cross-tenant denial and deletion tests pass. Set deployment region and contracts based on verified provider terms and applicable law.
3. P2: floorplan/measurement metadata (verified measurements only), hotspots, explicit callback/appointment forms, CRM Close integration with authorized lead/contact consent, deduplication and human review. No automatic outreach based solely on observed behavior.
4. P3: explainable sales assistant with observed facts vs possible interpretations, aggregate reporting, opt-in shopper journey, Shopify checkout for owned demo, actual conversions via verified integration.
5. P4: self-service multi-tenant studio, onboarding, billing, white-label licensing and partner photographers; expansion only after successful paid pilots.

## Pricing hypotheses (CHF, not validated)
Pilot: 500 one-time for a scoped real-estate demo. Standard: 900 setup + 49/month. Professional: 1500 setup + 99/month. Agency: 249/month, individually priced captures. Confirm tour scope, image rights, ongoing hosting, limits, taxes and contract before sale. No sales guarantees.
Target monthly revenue: 4 standard setups x 900 + 40 Pro accounts x 99 + 10 Agency accounts x 249 = 10,050 CHF before costs; pure recurring target about 102 Pro accounts x 99 = 10,098 CHF MRR. Scenarios are assumptions, not forecasts.

## Pilot measurement
Baseline vs pilot: qualified requests per tour, appointment conversions, time per qualified viewing, technical completion rate, owner satisfaction, opted-in analytics coverage. Never optimize for tracking consent at the expense of free choice. Validate that real conversations improve; no claims until measured. Owner decides terms and access. Use anonymized aggregate reports when possible.

## Operating cadence
Daily: fix critical bugs, review consenting demo events and test coverage, improve one measurable bottleneck. Weekly: review actual conversion evidence, customer feedback, costs, security and release status. Track claims as hypotheses until verified. No deployment or customer messages without the required authorizations.
