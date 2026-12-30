# BIZBOX V26.3 – Changed Files Manifest

## Modified Application Files
- `src/modules/websites/WebsiteFactoryBuilderView.tsx` — Eliminated infinite spinner, added 12s timeout & HTTP status diagnostics (`401`/`403`/`503`/`5xx`/timeout), removed hardcoded Production fixture UUID fallback, honored `?slug=` & `?orgId=`, added draft initialization CTA, upgraded to compact V26.3 layout.
- `src/modules/CompanyShowroomView.tsx` — Passed `?slug=<slug>&orgId=<id>` to Website Factory, loaded live DB organizations for MFA AAL2 admins (removing 6-company cap), replaced blank `return null` with explicit empty/auth state, localized Vietnamese labels, tightened compact spacing.
- `src/modules/AdminCenter30View.tsx` — Upgraded to `CompactAppShell` + 10-group `CollapsibleSidebar`, added `enterprises` & `customer_zero` tabs, localized `Nhà máy website` & `Trung tâm dữ liệu chuẩn`.
- `src/modules/GovernanceSecurityView.tsx` — Upgraded to `CompactPageHeader`, 4 `CompactKpiCard`s, 5 `WorkspaceTabs`, compact scrollable RBAC `DataTable`.
- `src/modules/AdminDataStudioView.tsx` — Vietnamese terminology cleanup.
- `src/modules/BusinessCenterView.tsx` — Vietnamese terminology cleanup.
- `src/components/NavigationShell.tsx` — Added `pb-safe` on `MobileBottomNav`.
- `src/components/SiteFooter.tsx` — Localized `Nhà máy website (Miễn phí)` in Vietnamese footer.
- `src/lib/v26I18n.ts` — Localized `backToFactory` to `Quay lại Nhà máy website`.
- `src/lib/v26WebsiteFactoryEngine.ts` — Verified AG & ROAR brand defaults in `buildDefaultCmsContent` (`heroHeadline` preserved as `tenant.displayName`, `products: []`).
- `src/index.css` — Added V26.3 compact design tokens (`--biz-header-h`, `--biz-nav-h`, `--biz-chrome-h`, `--biz-sidebar-w`, `--biz-sidebar-collapsed-w`, `--biz-row-h`, `.pb-safe`, `.compact-scroll`).
- `package.json` — Added `test:v26_3` script (version locked at `26.2.0`).

## Added Application & Test Files
- `src/components/workspace/CompactLayout.tsx`
- `src/components/workspace/CompactData.tsx`
- `src/components/workspace/AdminSidebarConfig.ts`
- `src/components/workspace/index.ts`
- `src/lib/customerZeroRegistry.ts`
- `src/modules/CustomerZeroWorkspaceView.tsx`
- `scripts/verify-v26-3-compact-workspace.ts`

## Added Reusable ROAR Coffee Export Files (8)
- `ROAR_PRODUCT_MASTER.json`
- `ROAR_PRODUCT_MASTER.csv`
- `ROAR_PRODUCT_VARIANTS.csv`
- `ROAR_PRODUCT_IMAGES.json`
- `ROAR_WHOLESALE_PRICING.csv`
- `ROAR_BRAND_PROFILE.json`
- `ROAR_CATALOG_EXPORT_REPORT.md`
- `ROAR_EXPORT_SHA256.txt`

## Added Reports & Dry-Run Adapter (12)
- `BIZBOX_V26_3_FINAL_RELEASE_REPORT.md`
- `BIZBOX_V26_3_ROOT_CAUSE_REPORT.md`
- `BIZBOX_V26_3_CHANGED_FILES.md`
- `BIZBOX_V26_3_GITHUB_SYNC_REPORT.md`
- `BIZBOX_V26_3_CI_ACCEPTANCE_REPORT.md`
- `BIZBOX_V26_3_SECURITY_ACCEPTANCE.md`
- `BIZBOX_CUSTOMER_ZERO_AG_ROAR_REPORT.md`
- `BIZBOX_ENTERPRISE_LEGAL_MAPPING.md`
- `BIZBOX_PRODUCT_IMPORT_DRY_RUN.json`
- `BIZBOX_WEBSITE_FACTORY_ACCEPTANCE.md`
- `BIZBOX_NEXO_INTEGRATION_READINESS.md`
- `BIZBOX_V26_3_OWNER_ACTIONS.md`

## Unchanged Critical Files (Verified)
- `supabase/migrations/` — **18 SQL files untouched** (0 new migrations).
- `src/lib/releaseInfo.ts` — Locked at `26.2.0` / `V26.2` / `18` migrations for Production DB compatibility.
- `api/v1/websites/index.ts`, `domains.ts`, `leads.ts`, `api/v1/nexo/connections.ts` — Existing RBAC, MFA AAL2, and tenant-isolation guards untouched.
- Commercial flags — **19/19 strictly `false`**.
