# BIZBOX V22.0 — Baseline Audit, 23-Field Schema Mapping, Security Report & Release Notes

- **Baseline GitHub (user-supplied):** `https://github.com/taminhnghia/BIZBOX` @ commit `e788da248aedbdc918b53d2b85c910e304cf31ae` (local container has no `.git` metadata — remote push/PR verification is marked `NOT_VERIFIED`).
- **Supabase Project:** `dknrnzxwgqkfdtscrqkv` (sole backend & auth; **ZERO Firebase/Firestore**).
- **Live Site:** `https://bizbox-nine.vercel.app/` (NOT auto-deployed pending TIM sign-off).
- **Master Data Pilot Source:** Google Sheet `1S1KJSW5CReGurETH20YOMWCmJiIT-2l_3If16Xg4D5Q` (`01_Doanh nghiệp`, `02_Quy trình QC`) — **NOT accessed directly by AI Studio**; no real contact data or Sheet exports are committed to GitHub or frontend bundles. Tests strictly use `synthetic_test_only` fixtures.

## 1. 23-Field Master Data Pilot → BIZBOX Schema Mapping (D02)

| # | Source Field | Physical Destination | Safeguard |
|---|---|---|---|
| 01 | `bizbox_id` | `v22_external_source_identities(source_namespace, external_id)` | Unique per namespace; never replaces `v14_organizations.id` UUID |
| 02 | `company_name` | `v14_organizations.trading_name` + `name_normalized` | Unicode NFC + accent-folded matching key |
| 03 | `legal_name_or_display` | `v14_organizations.legal_name` + `v22_org_source_provenance.raw_legal_name_or_display` | `legal_name_verified = FALSE` until KYC |
| 04 | `tax_id` | `v14_organizations.tax_id` + `tax_id_normalized` (`TEXT`) | Empty → `NULL`; leading `0` preserved; partial unique index |
| 05 | `contact_sphere` | `v22_org_contact_spheres` (N:N) | 4 pilot spheres additive to existing taxonomy |
| 06 | `power_team` | `v22_org_power_teams` (N:N) | 7 pilot teams additive; no implied partner deals |
| 07 | `industry` | `v22_org_industries` (N:N) | Supports multi-industry mapping |
| 08 | `province_city` | `v14_business_profiles.province/city` + `v22_org_service_areas` | `"Toàn quốc"` stored as service area, never fake HQ |
| 09 | `website` | `v14_business_profiles.website` + `v14_organizations.domain_normalized` | Blocks `javascript:`/`data:` schemes |
| 10 | `business_phone` | `v22_proposed_business_contacts.business_phone_text` (`TEXT`) | Leading `0` preserved; hidden until owner opts in |
| 11 | `business_email` | `v22_proposed_business_contacts.business_email` | Empty → `NULL`; never converted to Auth user |
| 12 | `contact_channel_type` | `v22_proposed_business_contacts.contact_channel_type` | Purpose note only; no mass outreach |
| 13 | `catalog_seed` | `v22_catalog_suggestions.heading_text` | Reference headings only; warns on prices/SKUs |
| 14 | `source_contact_url` | `v22_org_source_provenance.source_contact_url` | Admin-only |
| 15 | `source_supplement_url` | `v22_org_source_provenance.source_supplement_url` | Nullable; admin-only |
| 16 | `verification_note` | `v22_org_source_provenance.verification_note` | Admin-only QC note |
| 17 | `checked_date_ict` | `v22_org_source_provenance.checked_date_raw` / `checked_date_ict` | Preserves raw + ISO date |
| 18 | `record_status` | `v14_organizations.data_check_status` | `SOURCE_CHECKED` never escalates to `KYC_VERIFIED` |
| 19 | `claim_status` | `v14_organizations.claim_status` | Forced `UNCLAIMED` on import |
| 20 | `publish_status` | `v14_organizations.directory_status` + `public_visible=FALSE` | Forced `DRAFT_PRIVATE` on import |
| 21 | `source_type` | `v22_org_source_provenance.source_type` | E.g. `OFFICIAL_COMPANY_SITE` |
| 22 | `chapter_reference` | `v14_organizations.optional_chapter` | Optional nullable metadata; **no BNI assigned** |
| 23 | `logo_image_status` | `v22_org_source_provenance.logo_image_status` | Forced `OWNER_PERMISSION_REQUIRED` |

## 2. Security Safeguards (D12)
- **Real ECMA-376 `.xlsx` codec (`src/lib/xlsxCodec.ts`):** Powered by `fflate` (no `xlsx@0.18.5`); zip-bomb limits, ignores `vbaProject.bin` macros, blocks `<!DOCTYPE`/`<!ENTITY`, writes strings as `inlineStr` preserving leading `0`.
- **3-Class Data Separation:** `SYNTHETIC_DEMO` (`is_demo=TRUE`) vs `SOURCE_CHECKED_PRIVATE` (`is_demo=FALSE`, protected from Reset Demo) vs `OWNER_APPROVED_REAL`.
- **Public Projection View (`v22_public_business_directory`):** Strictly hides `DRAFT_PRIVATE` and `UNCLAIMED` profiles and masks hotline/email/tax_id/logo/cover per owner `field_visibility`.
- **Anti-Spoofing Claim Flow:** Tax ID optional; free email domains routed to `DOCUMENT_REVIEW`; same domain never auto-approves; claimed profiles cannot be hijacked; owner cannot publish an unclaimed org.
- **No Live Charges:** `BIZ_FREE` and `BIZ_PRO` plans seeded with `is_active = FALSE`; PayOS live flags remain locked `false`.
- **Zero Secrets / Zero Firebase:** No `service_role` in frontend; no Firebase reintroduced.

## 3. Release Status Matrix (Honest Reporting)

| Module | Code Status | Database Status | Test Result | Evidence | Pending Action |
|---|---|---|---|---|---|
| Real XLSX/CSV Import (`xlsxCodec.ts`, `importExport.ts`) | PASS | Migration written | PASS | `npm run test:v22` | Upload real Mr. Dot export `.xlsx`/`.csv` |
| Taxonomy N:N (4 CS / 7 PT) | PASS | `20261228_v22_*.sql` written | PASS | `npm run test:v22` | Execute SQL on Supabase `dknrnzxwgqkfdtscrqkv` |
| Admin Import API & UI (`AdminDataStudioView` + `V22PilotImportPanel`) | PASS | Migration + REST wired | PASS | `npm run test:v22` | Verify live Supabase REST persistence |
| Claim Workflow (`Business360ProfileView` + `/api/v1/directory/claims`) | PASS | `v22_business_claim_requests` written | PASS | `npm run test:v22` | End-to-end test with real Auth JWT |
| Quote-Only Pricing ("Liên hệ") | PASS | `price_mode` + nullable price | PASS | `npm run test:v22` | Apply SQL migration |
| Demo Reset Protection | PASS | Preserves `SOURCE_CHECKED_PRIVATE` | PASS | `api/v1/admin/demo-reset.ts` | Verify RPC on live DB |
| Live Production DB / Vercel / GitHub PR | NOT_VERIFIED | NOT_VERIFIED | NOT_VERIFIED | Local env lacks `.git` & live DB token | TIM sign-off, push PR, run SQL migration |
