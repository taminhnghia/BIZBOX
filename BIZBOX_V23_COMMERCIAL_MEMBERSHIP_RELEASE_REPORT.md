# BIZBOX 360 V23.0 — Commercial Landing, TIM Ecosystem Membership, Business Wiki & Visual Experience Release Report

- **Version:** `23.0.0` (`V23.0`)
- **Migrations:** `14` (additive SQL Migration #14 created at `supabase/migrations/20261231_v23_0_commercial_membership.sql`, **NOT auto-applied**)
- **Repository:** `https://github.com/taminhnghia/BIZBOX` (no `.git` remote/credentials in this workspace — push pending external operator)
- **Live URL:** `https://bizbox-nine.vercel.app/` (redeploy pending external operator; future domain `bizboxvietnam.com` NOT switched until TIM verifies ownership)
- **Supabase Project:** `dknrnzxwgqkfdtscrqkv` (sole backend & auth; zero Firebase)
- **Customer Zero:** TIM Ecosystem / TIM / Mr. Dot

---

## 1. Honest Acceptance Criteria Matrix (AC01–AC42)

| Group | Criteria | Status | Evidence / Notes |
| --- | --- | --- | --- |
| **Marketplace & Landing** | AC01 `/` remains Marketplace | `PASS` | `parseRoute('/') === 'home'`; hero refreshed with 3 WebP images |
| | AC02 `/gioi-thieu` & `/about` standalone Commercial Landing | `PASS` | `CommercialLandingView.tsx` lazy-loaded, 5 languages |
| | AC03 Single Source of Truth pricing (`0 / 99k / 199k / 499k`) | `PASS` | `COMMERCIAL_MEMBERSHIP_REGISTRY` shared across Landing, Pricing, Home, Membership Center, Partner |
| | AC04 Enterprise quote-only inquiry | `PASS` | `ENTERPRISE_INQUIRY_NOTE` across 5 locales |
| | AC05 All 13 live-billing feature flags strictly `false` | `PASS` | `COMMERCIAL_FEATURE_FLAGS_V23` verified by `test:v23` |
| | AC06 Legacy `799.000đ` removed from public UI | `PASS` | Replaced in `PartnerView.tsx` and verified across public modules |
| **TIM Ecosystem Connect** | AC07 6 priority + 8 expansion apps registered | `PASS` | `TIM_ECOSYSTEM_APPS` (`14` total), honest readiness states |
| | AC08 VietSource (`vietsource.asia`) & ROAR Coffee honest status | `PASS` | `roar_coffee` = `supply_only`; `vietsource` not marked live connected |
| | AC09 Cross-app membership deduplication | `PASS` | `checkMembershipDeduplication()` prevents double charging |
| | AC10 Downgrade / expiry preserves business data | `PASS` | `applyMembershipEvent()` returns `dataPreserved: true` |
| | AC11 Out-of-order monotonic version guard | `PASS` | Stale versions rejected cleanly (`STALE_VERSION_IGNORED`) |
| | AC12 Fail-closed entitlement verification & DEMO isolation | `PASS` | Disconnected integrations and DEMO records denied in production |
| | AC13 HMAC-SHA256 timing-safe webhook verification | `PASS` | `api/_shared/ecosystemConnect.ts` |
| | AC14 Replay timestamp window (±300s) | `PASS` | Stale timestamps rejected (`TIMESTAMP_OUT_OF_WINDOW`) |
| | AC15 Webhook idempotency & server route wiring | `PASS` | Wired in `server.ts` (`/api/v1/ecosystem/*`) |
| **Interest Form & Auth** | AC16 Business Interest Form (`POST /api/v1/ecosystem/interest`) | `PASS` | Validation, honeypot `companyWebsite`, separate unchecked `marketingOptIn` |
| | AC17 Zero PII in audit logs & honest DEMO confirmation | `PASS` | `simulated: true` in DEMO; fails closed `503` if Supabase unconfigured |
| | AC18 Live DB write for interest leads | `BLOCKED` | Awaits manual execution of Migration #14 on Supabase `dknrnzxwgqkfdtscrqkv` |
| | AC19 Safe `returnTo` open-redirect protection | `PASS` | `sanitizeReturnToPath()` wired in `ProtectedRoute.tsx` & `AuthPortalView.tsx` |
| | AC20 5-language parity & leakage checks | `PASS` | Verified via `npm run i18n:parity` & `npm run i18n:leakage` |
| | AC21 Live Google OAuth / SSO cross-app login | `BLOCKED` | External OAuth client & sibling app SSO contracts not provisioned |
| | AC22 Live PayOS / subscription billing | `BLOCKED` | Intentionally locked (`false`) pending TIM commercial sign-off |
| | AC23 GitHub push & Vercel production redeploy | `BLOCKED` | No `.git` remote/token or Vercel CLI in workspace |
| | AC24 Custom domain `bizboxvietnam.com` canonical cutover | `BLOCKED` | Awaits domain ownership verification by TIM |
| | AC25 Zero paid services / zero secrets exposed | `PASS` | All secrets strictly server-side env vars |
| **Business Wiki & Help** | AC26 `/wiki`, `/wiki/:category`, `/wiki/:category/:slug`, `/help` | `PASS` | Routed in `src/lib/router.ts` & `src/App.tsx` |
| | AC27 100-topic blueprint (`WK001`–`WK100`) across 9 categories | `PASS` | Exact counts: `10+15+20+10+10+10+10+10+5 = 100` |
| | AC28 16-section standardized article template | `PASS` | `BusinessWikiView.tsx` + `wikiContent.ts` |
| | AC29 RBAC guard & `noindex, nofollow` on `platform-admin` docs | `PASS` | Filtered from public search + explicit meta robots guard in `router.ts` |
| | AC30 Central Contextual Help Registry + `<ContextualHelpLink />` | `PASS` | Placed on Membership Center, Directory, RFQ, and Spheres/Power Teams |
| | AC31 Valid internal links from every Wiki topic | `PASS` | Verified by `test:v23` against `parseRoute()` |
| | AC32 `docs/TIM_ECOSYSTEM_WIKI_STANDARD_V1.md` reusable spec | `PASS` | Created for ecosystem-wide adoption |
| **Visual Hero Experience** | AC33 3 Marketplace Hero WebP (`1600×900`) | `PASS` | Inspected dimensions & visual framing |
| | AC34 Dedicated Commercial Desktop Hero WebP (`1920×720`) | `PASS` | Clean left negative space for HTML text overlay |
| | AC35 Dedicated Commercial Mobile Hero WebP (`1080×1350`) | `PASS` | Clean upper negative space for mobile HTML overlay |
| | AC36 Legacy JPG assets preserved for rollback | `PASS` | `src/assets/images/*` untouched; `onError` fallback active |
| | AC37 Zero CLS, eager LCP slide 1, lazy slides 2–3, reduced motion | `PASS` | Fixed aspect ratios, `fetchPriority`, `prefers-reduced-motion`, keyboard arrows |
| | AC38 5-language alt texts & zero baked-in text in hero images | `PASS` | Verified in `V23_HERO_ASSETS` |
| | AC39 Multi-browser Playwright screenshot verification | `NOT_RUN` | Run via `npm run e2e` in CI / local environment with installed browsers |
| **Governance & Release** | AC40 Migration #14 additive, RLS enabled, zero `GRANT ALL` | `PASS` | Checked statically by `test:v23` |
| | AC41 Version parity `23.0.0` / `V23.0` / `14` migrations | `PASS` | `package.json`, `releaseInfo.ts`, `platformInfo.ts`, Header, Footer, Views |
| | AC42 Existing suites + `compile_applet` + `lint_applet` pass | `PASS` | Verified in final build gate (see command output) |

---

## 2. Hero Image Asset Manifest

| Asset ID | File Path | Dimensions | Rollback Path | Purpose |
| --- | --- | --- | --- | --- |
| `v23-hero-01-office-b2b` | `/images/heroes/bizbox-hero-01-office-b2b.webp` | `1600×900` | `/src/assets/images/hero_bizbox_office_1797952819893.jpg` | Marketplace carousel slide 1 (eager LCP) |
| `v23-hero-02-workspace-network` | `/images/heroes/bizbox-hero-02-workspace-network.webp` | `1600×900` | `/src/assets/images/space_hcmc_coworking_1797952823146.jpg` | Marketplace carousel slide 2 (lazy) |
| `v23-hero-03-manufacturer-sourcing` | `/images/heroes/bizbox-hero-03-manufacturer-sourcing.webp` | `1600×900` | `/src/assets/images/factory_office_desks_1797952821866.jpg` | Marketplace carousel slide 3 (lazy) |
| `v23-commercial-hero-desktop` | `/images/heroes/bizbox-commercial-hero-desktop.webp` | `1920×720` | `/src/assets/images/hero_bizbox_office_1797952819893.jpg` | `/gioi-thieu` desktop hero (`lg+`) |
| `v23-commercial-hero-mobile` | `/images/heroes/bizbox-commercial-hero-mobile.webp` | `1080×1350` | `/src/assets/images/hero_bizbox_office_1797952819893.jpg` | `/gioi-thieu` mobile/tablet hero (`<lg`) |

---

## 3. Business Wiki Summary (`WK001`–`WK100`)

- **Total Topics:** `100` across `9` categories (`getting-started`: 10, `membership`: 15, `marketplace`: 20, `directory`: 10, `contact-spheres`: 10, `business-tools`: 10, `operations`: 10, `platform-admin`: 10, `security-policy`: 5).
- **Publication Discipline:** Only verified live/demo features are marked `published`; unintegrated items (billing, SSO, external sibling apps) are marked `draft` or `in_review` honestly.
- **RBAC:** `platform-admin` (`WK086`–`WK095`) restricted from public search and forced `noindex, nofollow`.

---

## 4. Safe DEMO-to-LIVE Transition Plan (No Auto-Reset)

1. Export backup manifest from Supabase project `dknrnzxwgqkfdtscrqkv` before any data transition.
2. Verify all `OWNER_APPROVED_REAL` and `SOURCE_CHECKED_PRIVATE` (Mr. Dot pilot) rows are excluded from cleanup scope.
3. Run SQL Migration #14 manually in Supabase SQL Editor (`20261231_v23_0_commercial_membership.sql`).
4. Confirm RLS policies on `v23_business_interest_leads`, `v23_ecosystem_org_links`, `v23_ecosystem_memberships`, and `v23_ecosystem_events`.
5. Configure server-only secrets (`TTH_V1_WEBHOOK_SECRET`, `SUPABASE_SERVICE_ROLE_KEY`) on Vercel.
6. Push V23.0 commit to GitHub and verify Vercel Production deployment on `https://bizbox-nine.vercel.app/`.
7. Run live `/api/v1/health`, `/api/v1/readiness`, `/api/v1/version` (`23.0.0`, `14` migrations), and submit one test lead via `/gioi-thieu`.
8. Keep all 13 live-billing feature flags `false` until TIM formally approves payment gateway compliance and tax invoicing.
9. Cut over canonical domain to `bizboxvietnam.com` only after DNS & TLS ownership verification completes.

---

## 5. External Operator Checklist

- [ ] Commit & push workspace changes to `https://github.com/taminhnghia/BIZBOX`.
- [ ] Execute `supabase/migrations/20261231_v23_0_commercial_membership.sql` on `dknrnzxwgqkfdtscrqkv`.
- [ ] Configure `TTH_V1_WEBHOOK_SECRET` (32+ random bytes) in Vercel Environment Variables.
- [ ] Redeploy Vercel Production and verify `/gioi-thieu`, `/about`, `/wiki`, `/help`, `/entitlements`.
- [ ] Run Playwright E2E (`npm run e2e`) across desktop & mobile viewports to visually inspect WebP hero crops.
- [ ] Complete Google OAuth client consent screen & redirect URL setup when ready for production sign-in.
