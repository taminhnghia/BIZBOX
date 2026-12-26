# BIZBOX 360 V18.2.0 — Environment Isolation Matrix

Three strictly isolated operating modes enforced centrally in `api/_shared/env.ts` (`resolveRuntimeMode` + `validateEnvironment` + `assertStartupEnvironment`).

| Dimension | `DEMO_MODE` | `CONNECTED_STAGING` | `PRODUCTION_MODE` |
| :--- | :--- | :--- | :--- |
| **Release Version Suffix** | `18.2.0-demo` | `18.2.0-staging` | `18.2.0` |
| **Release Stage** | `DEMO_RELEASE_READY` | `CONNECTED_STAGING` | `PRODUCTION` |
| **Silent Demo Fallback** | Allowed (`true`) | **Blocked (`false`)** | **Blocked (`false`)** |
| **Demo Role Switching** | UI preview only (ignored server-side) | **Blocked (`401`/`403`)** | **Blocked (`401`/`403`)** |
| **Database Requirement** | None (in-memory/synthetic demo) | `STAGING_DATABASE_URL` or Supabase (fail-closed `503`) | `DATABASE_URL` or Supabase (fail-fast startup error) |
| **Session Signing Key** | Ephemeral random fallback | Required (`SESSION_SIGNING_KEY` ≥32 chars) | Required (`SESSION_SIGNING_KEY` ≥32 chars) |
| **`APP_URL`** | Optional | Warning if unset | **Required `https://`** |
| **Commercial Feature Flags (13)** | **Locked `false`** (even if env set `true`) | Opt-in per test flag | Opt-in only after owner approval |
| **PayOS Real Payments** | Disabled (`liveEnabled: false`) | Sandbox / controlled test only | Disabled until webhook + DB verification |
| **Customer/Pilot Data** | Synthetic `DEMO` dataset; `ROAR Coffee` unverified | Controlled staging test accounts | Clean dataset; zero synthetic/demo transactions |
| **AI Service** | Deterministic 5-language fallback | Optional Gemini (`AI_ENABLED=true`) | Optional Gemini (`AI_ENABLED=true`) |
