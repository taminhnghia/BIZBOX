# BIZBOX V26.3 – Minimal Owner Actions Required (TIM)

Everything safe to build and verify in code has been completed. Only these **owner-exclusive actions** remain before Go Live:

1. **Sync Code & Open One Review PR** (sandbox has no `.git` / GitHub token)
   - Follow exact commands in `BIZBOX_V26_3_GITHUB_SYNC_REPORT.md` to push branch `review/v26-3-final-go-live-hardening` against `main` (`4b6a8f40b026ab53853d473abb6cc9fe63afafdb`).
   - Wait for GitHub Actions CI (`build`, `typecheck`, `i18n`, `e2e-playwright.yml`) to pass with screenshots.
2. **Merge & Retest Live Production (`https://bizbox-nine.vercel.app`)**
   - Sign in with Super Admin + **MFA AAL2**.
   - Open **Không gian doanh nghiệp → select ROAR Coffee → Nhà máy website** and confirm it loads ROAR Coffee (no infinite spinner, no false `NETWORK_ERROR`, real HTTP status shown if empty/unapproved).
3. **Confirm Legal Mapping & Real `org_id` UUIDs** (`BIZBOX_ENTERPRISE_LEGAL_MAPPING.md`)
   - Provide verified legal name, MST/tax ID, legal address, and confirm whether ROAR Coffee is a standalone legal entity or a commercial brand under AG.
   - Confirm exact Supabase `organizations.id` UUIDs for AG and ROAR Coffee.
4. **Approve ROAR Coffee Media Manifest & Live Pricing** (`ROAR_CATALOG_EXPORT_REPORT.md`)
   - Verify snapshot prices/inventory exported from `ROAR-COFFEE-SKU-Barcode-893531280.xlsx` against live ERP.
   - Supply/approve public CDN image URLs for the 96 parent products (`ROAR_PRODUCT_IMAGES.json`) so status can graduate from `awaiting_approved_assets`.
5. **Keep Locked Until Explicit Sign-Off**
   - Keep `https://roarcoffee.vn` DNS untouched.
   - Keep AG & ROAR BIZBOX websites in `draft` (`noindex`) until content & legal approval is done.
   - Keep all 19/19 commercial feature flags `false`.
