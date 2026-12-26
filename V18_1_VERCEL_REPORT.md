# BIZBOX 360 V18.1 — Vercel Build Recovery & Routing Report

**Version:** `18.1.0` (`18.1.0-demo` in `DEMO_MODE`)  
**Target Deployment:** `https://bizbox-nine.vercel.app/`  
**Repository:** `https://github.com/taminhnghia/BIZBOX.git`  
**Honest Status:** **LOCALLY_VERIFIED_PRE_PUSH** *(private Vercel build logs are NOT accessible from this container)*

---

## 1. Observed Live Baseline (2026-12-26)
- `GET https://bizbox-nine.vercel.app/api/v1/health` → **HTTP 200 JSON** reporting **`17.0.0-RC-demo`** (confirms `V18.0.0` did not promote to live production).
- `GET https://bizbox-nine.vercel.app/api/v1/nonexistent-v181-check` → **HTTP 404 plain text** (`The page could not be found / NOT_FOUND`) because the live `17.0.0-RC` build predates `api/not-found.ts`.

## 2. Root Causes Identified & Fixed in Codebase
| # | Issue Identified | Fix Applied in V18.1 | Verification |
| :-: | :--- | :--- | :--- |
| 1 | **`package.json` lacked `engines.node`** while `vite@8.4.5` & `@vitejs/plugin-react@6.4.0` require Node `>=20.19.0 \|\| >=22.12.0` | Added `"engines": { "node": "22.x" }` and `.nvmrc` (`22`) | **PASS** (aligns Vercel, CI, and local Node `v22.24.0`) |
| 2 | **Residual `bun.lock` (38 KB)** coexisted with `package-lock.json` (77 KB) | Deleted `bun.lock` and refreshed `package-lock.json` cleanly via `npm install --package-lock-only` | **PASS** (single npm lockfile enforced) |
| 3 | **`vite.config.ts` used `__dirname`** (Vite 8 native loader warning) | Replaced with ESM-safe `path.dirname(fileURLToPath(import.meta.url))` | **PASS** (zero config loader warnings on build) |
| 4 | **`vercel.json` lacked explicit `framework` and `outputDirectory`** | Added `"framework": "vite"` and `"outputDirectory": "dist"` while keeping `installCommand: "npm ci"`, `buildCommand: "npm run build"`, API 404 JSON rewrite, SPA fallback, and security headers | **PASS** |

## 3. Isolated Clean Build & Serverless Verification
- **Clean Install + Typecheck + Build** (`/tmp/v181-final-ci` — deleted after check):
  - `npm ci --no-audit --no-fund`: **PASS** (`246` packages in `12s`)
  - `npm run typecheck` (`tsc --noEmit`): **PASS** (`0` errors)
  - `npm run build` (`vite v8.4.5`): **PASS** (`1.62s`, `2417` modules transformed, zero Vite config warnings)
- **Serverless Function Inventory & Bundling:**
  - Total API handlers (excluding `api/_shared/`): **`31`** (`api/not-found.ts` + 29 under `api/v1/` + `api/webhooks/payos.ts`)
  - Relative `.js` import extensions in `api/`: **PASS** (zero missing extensions)
  - Browser global leakage (`window`, `document`, `import.meta.env`) in server-imported engines: **PASS** (guarded behind `typeof window !== 'undefined'`)
  - `esbuild --bundle --platform=node --format=esm --packages=external`: **PASS (`31/31`)**; largest bundled handler: `api/v1/v15/ecosystem-summary.ts` (**`392 KB`**)
- **Routing & Fallback Contract (verified on `http://localhost:3000`):**
  - Unknown `/api/*` endpoint (`GET /api/v1/nonexistent-endpoint`) returns **HTTP 404 JSON** (not SPA HTML).
  - SPA deep links across all 18 pillars, 60 tools, 30 admin modules, auth routes, and 5 locale prefixes return **HTTP 200 HTML**.

## 4. External Limitation & Required Post-Push Action
Because this workspace has no access to the private Vercel Dashboard or `vercel` CLI, we **cannot read the historical V18.0.0 Vercel build log**. After pushing V18.1.0 to `main`:
1. Confirm Vercel Project Settings → General → **Node.js Version = `22.x`**, **Root Directory = `.`**.
2. Trigger **Redeploy without build cache** if Vercel cached an older runtime/lockfile.
3. Run:
   ```bash
   BASE_URL=https://bizbox-nine.vercel.app npm run smoke
   ```
   Confirm `GET /api/v1/health` reports **`18.1.0-demo`**, `GET /api/v1/nonexistent-endpoint` returns **404 JSON**, and **151/151 PASS**.
4. If Vercel still reports a platform-level build error (e.g., function plan limit or cached setting), inspect the Vercel **Build Logs** tab directly.
