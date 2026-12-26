# BIZBOX 360 V16.0 — Environment Variable Master Inventory

Authoritative template: `.env.example` (zero real secrets committed).

| Group | Variable | Scope | Default (`DEMO_MODE`) | Required in `PRODUCTION_MODE` |
| --- | --- | --- | --- | --- |
| Runtime | `APP_MODE`, `VITE_APP_MODE` | Both | `DEMO_MODE` | Yes (`PRODUCTION_MODE`) |
| Runtime | `APP_URL` | Server | `http://localhost:3000` | Yes (`https://...`) |
| Runtime | `VITE_PUBLIC_INDEXING_ENABLED` | Client | `false` | Optional |
| Runtime | `FEATURE_ALLOW_DEMO_FALLBACK` | Server | `false` | Must stay `false` |
| Locale | `VITE_DEFAULT_LOCALE`, `VITE_DEFAULT_CURRENCY`, `VITE_DEFAULT_TIMEZONE` | Client | `vi`, `VND`, `Asia/Ho_Chi_Minh` | Yes |
| Supabase | `DATABASE_URL`, `STAGING_DATABASE_URL` | Server | `""` | Yes (`DATABASE_URL`) |
| Supabase | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | Server | `""` | Yes (`SERVICE_ROLE_KEY` server-only) |
| Supabase | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Client | `""` | Yes (public anon key only) |
| Auth | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | Server | `""` | If Google OAuth enabled |
| Auth | `SESSION_SIGNING_KEY` | Server | `""` | Yes (min 32 chars random) |
| PayOS v2 | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY` | Server | `""` | If live payments enabled |
| PayOS v2 | `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL`, `PAYOS_WEBHOOK_URL` | Server | Vercel URLs | If live payments enabled |
| Email | `EMAIL_PROVIDER`, `EMAIL_FROM`, `EMAIL_REPLY_TO` | Server | `disabled` | Yes |
| Email | `RESEND_API_KEY` | Server | `""` | If `EMAIL_PROVIDER=resend` |
| Email | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Server | `""` | If `EMAIL_PROVIDER=smtp` |
| AI | `AI_ENABLED`, `AI_PROVIDER`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_TIMEOUT_MS` | Server | `false`, `deterministic`, `""`, `gemini-helium`, `12000` | Optional |
| Maps | `VITE_MAP_PROVIDER`, `VITE_MAP_TILE_URL`, `VITE_MAP_API_KEY` | Client | `openstreetmap` | Optional |
| Security | `TURNSTILE_SECRET_KEY`, `VITE_TURNSTILE_SITE_KEY` | Server / Client | `""` | Recommended |
| Security | `API_RATE_LIMIT_PER_MINUTE`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | Server | `120`, `""`, `""` | Recommended |
| Ops | `SENTRY_DSN`, `VITE_SENTRY_DSN`, `VITE_GA_MEASUREMENT_ID`, `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | Server / Client | `""` | Optional |
| Flags | 13 commercial flags (`FEATURE_LIVE_PAYMENTS`, etc.) | Server | All `false` | Enable individually after QA |
| NEXO | 9 `*_API_URL` connector endpoints | Server | `""` | Per approved contract |

Never prefix `SUPABASE_SERVICE_ROLE_KEY`, `PAYOS_*`, `RESEND_API_KEY`, `SMTP_PASSWORD`, `GEMINI_API_KEY`, `TURNSTILE_SECRET_KEY`, `SESSION_SIGNING_KEY`, or `DATABASE_URL` with `VITE_`.
