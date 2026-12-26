# BIZBOX 360 V17.0-RC — Environment Variable Master Inventory

Authoritative template: `.env.example` (zero secrets committed).  
Never prefix server secrets (`SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_*`, `RESEND_API_KEY`, `SMTP_PASSWORD`, `GEMINI_API_KEY`, `TURNSTILE_SECRET_KEY`, `SESSION_SIGNING_KEY`, `DATABASE_URL`) with `VITE_`.

## Actively Referenced in Runtime Code (`process.env.*`)
Verified via `grep -rhoE 'process\.env\.[A-Z0-9_]+' api/ server.ts src/`:
`AI_ENABLED`, `AI_PROVIDER`, `AI_TIMEOUT_MS`, `API_RATE_LIMIT_PER_MINUTE`, `APP_MODE`, `FEATURE_DEMO_ROLE_SWITCH`, `GDPR_DELETION_SLA_DAYS`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `NODE_ENV`, `PAYOS_CHECKSUM_KEY`, `PORT`, `SESSION_SIGNING_KEY`, `TURNSTILE_SECRET_KEY`, `TURNSTILE_SITE_KEY`.

## Full Cross-Environment Matrix

| Group | Variable(s) | Scope | `DEMO_MODE` | `CONNECTED_STAGING` | `PRODUCTION_MODE` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Runtime | `APP_MODE`, `VITE_APP_MODE` | Both | `DEMO_MODE` | `CONNECTED_STAGING` | `PRODUCTION_MODE` |
| Runtime | `APP_URL`, `PORT` | Server | `http://localhost:3000`, `3000` | Staging URL | Production HTTPS URL |
| Safety | `FEATURE_ALLOW_DEMO_FALLBACK`, `FEATURE_DEMO_ROLE_SWITCH` | Server | `true`/`false` | **`false`** | **`false`** |
| Locale | `VITE_DEFAULT_LOCALE`, `VITE_DEFAULT_CURRENCY`, `VITE_DEFAULT_TIMEZONE` | Client | `vi`, `VND`, `Asia/Ho_Chi_Minh` | Same | Same |
| Supabase | `DATABASE_URL`, `STAGING_DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Server | `""` | Staging values | Prod values |
| Supabase | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Client | `""` | Staging public anon | Prod public anon |
| Auth | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `SESSION_SIGNING_KEY` | Server | `""` | Random ≥32 chars | Random ≥32 chars |
| PayOS v2 | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL` | Server | `""` | Sandbox keys | Live keys (locked off initially) |
| Email | `EMAIL_PROVIDER`, `RESEND_API_KEY`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | Server | `disabled` | Sandbox/verified | Verified domain |
| AI | `AI_ENABLED`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT_MS` | Server | `false`, `deterministic` | Optional | Optional |
| Anti-Bot | `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY` | Both | `""` | Test or site keys | Live keys |
| Rate Limit | `API_RATE_LIMIT_PER_MINUTE`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Server | `120`, `""` | Staging Redis | Prod Redis |
| Ops/Maps | `SENTRY_DSN`, `VITE_SENTRY_DSN`, `VITE_GA_MEASUREMENT_ID`, `VITE_MAP_TILE_URL`, `VITE_MAP_API_KEY`, `N8N_WEBHOOK_URL` | Both | `""` / OSM | Optional | Optional |
| Privacy | `GDPR_DELETION_SLA_DAYS` | Server | `30` | `30` | Legal-confirmed SLA |
| Flags | 13 commercial flags (`LIVE_PAYMENTS`, `REAL_SETTLEMENT`, etc.) | Server | **All `false`** | Selective QA | **All `false` until sign-off** |
