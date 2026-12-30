# BIZBOX V26.3 — Compact Workspace, Unified Admin Center & Customer Zero (AG & ROAR Coffee)

**Status:** Review Candidate (RC) — **Pending TIM Approval** (No merge, no deploy, no production database writes)
**Production Baseline:** `taminhnghia/BIZBOX` `main` @ `4b6a8f40b026ab53853d473abb6cc9fe63afafdb` (`2026-12-30T10:55:06Z`)
**DB Schema Lock:** `107` public tables · Migrations `#1–#18` untouched · `19/19` commercial flags strictly `false`
**Package / Runtime Version Lock:** `26.2.0` (`V26.2`) preserved to remain 100% compatible with the deployed `bizbox_v26_readiness_check()` PostgreSQL RPC and existing V18–V26.2 CI suites.

---

## 1. AG & ROAR Coffee Discovery Report (Zero Fabrication)

### A. AG (`CÔNG TY CỔ PHẦN ĐẦU TƯ AG`)
| Field | Value | Verification Status | Source |
|---|---|---|---|
| Legal name | `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` | `VERIFIED_CODEBASE` | `src/modules/SecondaryViews.tsx:535`, `scripts/e2e-check.mjs:207` |
| Platform role | BIZBOX 360 legal operator | `VERIFIED_CODEBASE` | `src/modules/SecondaryViews.tsx:539` |
| Support email | `taminhnghia.com@gmail.com` | `VERIFIED_CODEBASE` | `src/modules/SecondaryViews.tsx:599` |
| Province (fixture) | `TP. Hồ Chí Minh` | `VERIFIED_CODEBASE` | `src/lib/v26WebsiteFactoryEngine.ts:915` |
| Related public repos | `AG-Capital-Advisory`, `AG-Invest-V1.0` | `VERIFIED_PUBLIC` | `github.com/taminhnghia` (read-only) |
| Tax ID (MST) | `null` | `PENDING_OWNER_INPUT` | Not present in repo — **not invented** |
| Registered street address | `null` | `PENDING_OWNER_INPUT` | Only city exists — **not invented** |
| Official logo / brand kit | `null` | `PENDING_OWNER_INPUT` | No official logo SVG/PNG in repo |
| Product / service SKUs | `null` | `PENDING_SOURCE_EXPORT` | Awaiting approved B2B service catalog |

### B. ROAR Coffee (`ROAR COFFEE®`)
| Field | Value | Verification Status | Source |
|---|---|---|---|
| Brand name | `ROAR COFFEE®` | `VERIFIED_PUBLIC` | `https://roarcoffee.vn/` (HTTP/2 200) |
| Tagline (VI) | `Khơi bản lĩnh. Đậm chất riêng.` | `VERIFIED_PUBLIC` | `ROAR-Coffee-V3/src/lib/roarBrandMaster.ts` |
| Tagline (EN) | `Igniting Courage. Defining Character.` | `VERIFIED_PUBLIC` | `ROAR-Coffee-V3/src/lib/roarBrandMaster.ts` |
| Official website (preserved) | `https://roarcoffee.vn/` & `/shop` | `VERIFIED_PUBLIC` | HTTP/2 200 · **DNS/domain untouched** |
| Contact emails | `hello@roarcoffee.vn` · `b2b@roarcoffee.vn` | `VERIFIED_PUBLIC` | `https://roarcoffee.vn/` public contact |
| Primary UI token | `#00552B` (Lion / Phin Heritage) | `VERIFIED_PUBLIC` | `ROAR_V4_BRAND_MASTER.md` (`verified_ui_token`; print swatch confirmation pending) |
| GS1 Vietnam company prefix | `893531280` | `VERIFIED_PUBLIC` | `ROAR-Coffee-V3/src/lib/pricing.ts` & `catalogSkuBarcode.ts` |
| Legal entity & MST | `null` | `PENDING_OWNER_INPUT` | Not published on `roarcoffee.vn` — **not invented** |
| Master catalog JSON | **HTTP 404** | `PENDING_SOURCE_EXPORT` | `public/assets/aistudio/ROAR-COFFEE-Catalog-AIStudio-893531280-20261214_814685dd.json` missing from GitHub `main` |
| Live `/api/products` | **NOT_FOUND** | `PENDING_SOURCE_EXPORT` | `https://roarcoffee.vn/api/products` returned 404 |

---

## 2. Legal Entity vs. Commercial Brand Mapping (Owner Decision Required)

| Question | Current Finding | Required Action |
|---|---|---|
| Does `ROAR Coffee` operate under `CÔNG TY CỔ PHẦN ĐẦU TƯ AG` (shared legal entity, separate commercial brand & storefront) or under a separate legal entity? | BIZBOX's legacy DEMO seed (`src/data/seed.ts:515`) contains the unverified string `"Công ty TNHH ROAR Coffee (VAT 8%)"` while V12–V26 governance engines mark ROAR Coffee strictly `PENDING_VERIFICATION` / `awaiting_approved_assets`. | **TIM must confirm** legal entity & MST before any production organization record is created or linked. |
| Are existing `br-roar` / `prod-coffee-roar` records in `src/data/seed.ts` allowed in production import? | **NO — QUARANTINED.** Contains unverified price (`285,000 VND`), stock (`640`), and `isOfficialVerified: true` demo flag. | Excluded by `runCustomerZeroDryRunImport()` (`HOLD_QUARANTINED_DEMO`). |

---

## 3. ROAR Coffee Product Import Dry-Run Summary

- **Source repo inspected (read-only):** `https://github.com/taminhnghia/ROAR-Coffee-V3` (pushed `2026-12-29T15:32:51Z`)
- **Production DB writes executed:** **`0` (`false`)**
- **Records ready for production write:** **`0`** (strict fail-closed)
- **Verified GS1 EAN-13 category ranges mapped (8):**
  1. `roasted` (1–99) · retail pack discount eligible
  2. `roasted_beans` (101–199) · 5-tier wholesale eligible
  3. `drip_bag` (201–249) · retail pack discount eligible
  4. `instant` (251–299) · retail pack discount eligible
  5. `nuts_snacks_cacao` (301–499) · retail pack discount eligible
  6. `pepper` (501–549) · **6 verified dossier slugs** (`tieu-den-hat-coi-xay-70g`, `tieu-den-so-45g`, `tieu-den-so-90g`, `tieu-den-xay-45g`, `tieu-den-xay-90g`, `tieu-so-hat-coi-xay-70g`)
  7. `gift_voucher` (551–599)
  8. `green_bean` (601–799) · 5-tier wholesale eligible
- **Verified pricing rules preserved:**
  - Retail pack discounts: `1–2` (0%), `3–4` (5%), `5–9` (10%), `≥10` (15%)
  - Wholesale 5-tier bean schedule: `1 kg` (1–4), `5–19 kg`, `20–49 kg`, `50–99 kg`, `Sỉ: ≥100 kg`
- **Verified 8 mascots:** Tiger (Đậm/Bold), Lion (Phin/Heritage `#00552B`), Fox (Espresso), Eagle (Espresso Gold), Owl, Wolf, Black Panther, Dragon.
- **Image rights:** All product images in `ROAR-Coffee-V3` remain `pending_brand_approval` — not copied or published.

---

## 4. Free Enterprise Websites (Draft Only)

| Enterprise | Slug | Template | Status | Domain Policy |
|---|---|---|---|---|
| AG | `/site/ag-investment-test` | `corporate` | `draft` (`noindex`) | Draft only; awaiting MST, logo & service catalog |
| ROAR Coffee | `/site/roar-coffee-test` | `fnb` | `draft` (`noindex`) | **Preserves `https://roarcoffee.vn/` untouched** |

Both draft defaults now reflect verified brand titles, taglines (`Khơi bản lĩnh. Đậm chất riêng.` / `Igniting Courage. Defining Character.`), `#00552B` UI color for ROAR, and verified public contact emails (`hello@roarcoffee.vn`, `taminhnghia.com@gmail.com`) with `products: []` (zero invented products).

---

## 5. NEXO Ecosystem Readiness Matrix

All 8 ecosystem connectors (`nexo-one`, `nexo-erp`, `vinaoffice`, `socivi`, `vietsource`, `viecai`, `ntrip`, `nestra`) remain strictly:
- `apiContractVersion`: `v26.0-draft`
- `liveSyncEnabled`: `false`
- `connectionState`: `not_configured` / `disabled` (zero fake "connected" statuses)
- `agMappingStatus` & `roarMappingStatus`: `pending_org_mapping` (awaiting production UUIDs & server-side secrets)

---

## 6. Compact Workspace UI Inventory (13 Reusable Components)

Located under `src/components/workspace/`:
- `CompactLayout.tsx`: `CompactAppShell`, `CompactHeader`, `CollapsibleSidebar`, `CompactPageHeader`, `CompactKpiCard`, `WorkspaceTabs`
- `CompactData.tsx`: `DataTable`, `FilterBar`, `DetailDrawer`, `ResponsiveForm`, `EmptyState`, `LoadingSkeleton`, `StatusIndicator`
- `AdminSidebarConfig.ts`: 10 localized (`vi/en/zh/ja/ko`) collapsible groups consolidating all 12 Phase 2 destinations + Customer Zero
- `index.ts`: Barrel export

---

## 7. Changed Files Manifest

- `src/index.css` — added V26.3 compact layout tokens, `.pb-safe`, `.compact-scroll`
- `src/components/workspace/CompactLayout.tsx` (new)
- `src/components/workspace/CompactData.tsx` (new)
- `src/components/workspace/AdminSidebarConfig.ts` (new)
- `src/components/workspace/index.ts` (new)
- `src/lib/customerZeroRegistry.ts` (new)
- `src/modules/CustomerZeroWorkspaceView.tsx` (new)
- `src/modules/AdminCenter30View.tsx` (upgraded to Unified Admin Center + Enterprise Management + Customer Zero tab)
- `src/modules/GovernanceSecurityView.tsx` (upgraded to CompactPageHeader + 4 KPIs + 5 WorkspaceTabs + live audit tab)
- `src/lib/v26WebsiteFactoryEngine.ts` (verified AG/ROAR draft metadata defaults)
- `src/components/NavigationShell.tsx` (`pb-safe` mobile safe-area clearance)
- `src/modules/AdminDataStudioView.tsx` (Vietnamese label cleanup)
- `src/modules/BusinessCenterView.tsx` (`Trung tâm Chi phí` Vietnamese label)
- `package.json` (added `"test:v26_3"`)
- `scripts/verify-v26-3-compact-workspace.ts` (new)
- `docs/V26_3_CUSTOMER_ZERO_AND_COMPACT_WORKSPACE_REPORT.md` (new)

---

## 8. Honest Environment Disclosures & API Gaps

1. **No Git metadata / GitHub write access in AIS sandbox:** GitHub `taminhnghia/BIZBOX` `main` was verified read-only at `4b6a8f40b026ab53853d473abb6cc9fe63afafdb`. No V26.3 branch exists on GitHub yet; changes must be pushed from TIM's local/connected environment to open/update the V26.3 PR.
2. **No local Playwright Chromium binary in sandbox:** Headless desktop/mobile screenshots (`1366×768`, `1440×900`, `1920×1080`, `360px`, `390px`, `430px`) must be generated and reviewed in GitHub Actions (`.github/workflows/e2e-playwright.yml` — ImageMagick preserved).
3. **API gap (documented, not mocked):** There is no single server endpoint joining `organizations` + `websites` + `nexo_connections` + owner email + catalog count in one round-trip. Enterprise Management honestly composes existing authorized endpoints (`master-data?domain=organizations`, `websites?view=admin-overview`, `nexo/connections`) and shows `—` / `"Chưa truy vấn được"` when unavailable or denied (`401`/`403`).
4. **Live non-admin tenant isolation test (`ISO-07`):** Automated isolation tests pass in CI (`verify-v26-website-factory.ts`, `verify-v26-2-security-closure.ts`). Live two-tenant verification on Production requires TIM to provision separate non-admin AG & ROAR accounts (never use Super Admin as tenant isolation proof).

---

## 9. Remaining Owner Actions (TIM Approval Checklist)

1. Confirm **legal entity ownership & Tax ID (MST)** for both AG (`CÔNG TY CỔ PHẦN ĐẦU TƯ AG`) and ROAR Coffee (shared vs. separate legal entity).
2. Export the authoritative **ROAR Coffee master catalog JSON/CSV** (SKU, EAN-13, variants, packaging weights, retail/wholesale prices, actual stock) from ROAR Coffee V3's private DB.
3. Confirm **packaging HEX swatches** and **image usage rights** for AG logo and ROAR Coffee product packshots.
4. Provide **verified AG B2B service catalog** and street address.
5. Provision **two separate non-admin enterprise accounts** (AG & ROAR) for live tenant-isolation acceptance testing.
6. Push/review this V26.3 branch in GitHub, review CI Playwright screenshots, and explicitly approve before merging, importing production data, or publishing any draft website.
