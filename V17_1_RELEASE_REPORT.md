# BIZBOX 360 — V17.1 Final Fix Report

**Version:** `17.1.0` (`17.1.0-demo` in `DEMO_MODE`)  
**Date:** `2026-12-25`  
**Repository:** `https://github.com/taminhnghia/BIZBOX.git`  
**Live Deployment Checked:** `https://bizbox-nine.vercel.app/`

## 1. GitHub Actions & npm Standardization (FIXED)
- **Root Cause Found:** Missing `package-lock.json` (only `bun.lock` existed) AND a real peer dependency conflict (`vite@8.4.5` optional peer `esbuild@^0.27.0 || ^0.28.0` vs root `esbuild@^0.25.0`).
- **Fixes Applied:**
  - Updated `esbuild` devDependency to `^0.28.0` in `package.json`.
  - Generated valid `package-lock.json` (`77 KB`) via `npm install --package-lock-only`.
  - Verified a **real clean `npm ci`** in an isolated temp folder (`/tmp/bizbox-clean-npm-ci`): **`added 246 packages in 25s` — exit code 0**.
  - Verified `npm ci --dry-run` cleanly (`273` lockfile entries resolved in `799ms`).
  - Removed `bun.lock` **after** confirming `npm ci` passed cleanly.
  - Added `"installCommand": "npm ci"` and `"buildCommand": "npm run build"` to `vercel.json`.

## 2. Live Vercel Check (12 Old API Bugs)
- Pre-fix `16.0.0-demo` live Vercel smoke: `139 passed, 12 failed`.
- Live `17.0.0-RC-demo` Vercel smoke checked this turn: **`150 passed, 1 failed`** — **11 of 12 old API bugs already verified fixed live!**
- **Last remaining failure (`GET /api/v1/nonexistent-endpoint` returning plain-text `NOT_FOUND`):** Fixed in V17.1 by replacing Next.js-style `api/[...path].ts` with `api/not-found.ts` and explicit rewrite `{ "source": "/api/(.*)", "destination": "/api/not-found" }` in `vercel.json` (re-verify live after pushing V17.1!).

## 3. Playwright E2E Script Upgraded (`scripts/e2e-check.mjs`)
- Now covers **13 key routes** (`/`, `/shopping`, `/services`, `/space`, `/commerce`, `/orders`, `/admin-center`, `/tools`, `/tools/selling-price-calculator`, `/workflows`, `/pillars`, `/business-360`, `/vn-korea`) across desktop (`1440×900`), tablet (`768×1024`), mobile (`390×844`), and all **5 languages** (`vi`, `en`, `zh`, `ja`, `ko`).
- Asserts both **no horizontal overflow** AND **non-empty rendered text** (`textLen > 40`) plus zero `pageerror`s.
- Honest local status: `BLOCKED (CHROMIUM_ABSENT)` — real Chromium/Firefox/WebKit runs automatically on GitHub Actions (`CI=true` fails loudly if browser missing).

## 4. Safety & Guardrails Preserved
- Zero live payments activated; all 13 commercial feature flags remain `false` in `DEMO_MODE`.
- All reconciled DEMO master data preserved (`500` products, `206` businesses, `174` services, `100` offices, `53` trade opportunities, `30` unified events; 0 dupes).
- `SERVICE_SETUP_MASTER_GUIDE.md` updated as the complete one-time centralized setup guide.
