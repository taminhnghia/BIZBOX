# BIZBOX 360 V19.0.0-RC.1 — Integration Matrix

All **25 service cards** (`16` platform services + `9` NEXO ecosystem connectors) exposed via `GET /api/v1/integrations/control` and `POST /api/v1/integrations/test`.  
**Explicit V19 States (`v19Status`):** `NOT_CONFIGURED` | `CONFIGURED_UNVERIFIED` | `CONNECTED` | `DEGRADED` | `FAILED` | `DISABLED`.  
**Strict Rule:** Zero secret values are ever sent to browsers. Env presence yields `CONFIGURED_UNVERIFIED`, **never** `CONNECTED`, until a live handshake succeeds.

| Key | Service | Category | Env Scope | Required Variables | Mandatory (Prod) | Default Status (No Creds) |
| :--- | :--- | :--- | :--- | :--- | :-: | :--- |
| `supabase-database` | Supabase Database (PostgreSQL) | platform | `server_only` | `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Yes | `NOT_CONFIGURED` |
| `supabase-auth` | Supabase Auth | platform | `mixed` | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Yes | `NOT_CONFIGURED` |
| `supabase-storage` | Supabase Storage | platform | `server_only` | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Yes | `NOT_CONFIGURED` |
| `supabase-realtime` | Supabase Realtime | platform | `client_public` | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | No | `NOT_CONFIGURED` |
| `google-oauth` | Google OAuth | platform | `server_only` | `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` | No | `NOT_CONFIGURED` |
| `map-provider` | Leaflet / OpenStreetMap | platform | `client_public` | `VITE_MAP_TILE_URL` | No | `NOT_CONFIGURED` |
| `payos` | PayOS v2 | payment | `server_only` | `PAYOS_CLIENT_ID`, `PAYOS_API_KEY`, `PAYOS_CHECKSUM_KEY`, `PAYOS_RETURN_URL`, `PAYOS_CANCEL_URL` | No | `NOT_CONFIGURED` / `DISABLED` |
| `resend` | Resend Email | messaging | `server_only` | `RESEND_API_KEY`, `EMAIL_FROM` | No | `NOT_CONFIGURED` |
| `smtp` | SMTP Relay | messaging | `server_only` | `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `EMAIL_FROM` | No | `NOT_CONFIGURED` |
| `gemini` | Google Gemini AI | ai | `server_only` | `GEMINI_API_KEY`, `GEMINI_MODEL` | No | `DISABLED` (deterministic) |
| `turnstile` | Cloudflare Turnstile | security | `server_only` | `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | No | `NOT_CONFIGURED` |
| `upstash` | Upstash Redis | security | `server_only` | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | No | `NOT_CONFIGURED` |
| `sentry` | Sentry | observability | `server_only` | `SENTRY_DSN` | No | `NOT_CONFIGURED` |
| `google-analytics` | Google Analytics 4 | observability | `client_public` | `VITE_GA_MEASUREMENT_ID` | No | `NOT_CONFIGURED` |
| `n8n` | n8n Automation | automation | `server_only` | `N8N_WEBHOOK_URL`, `N8N_WEBHOOK_SECRET` | No | `NOT_CONFIGURED` |
| `nexo-ecosystem` | NEXO Ecosystem Hub | ecosystem | `server_only` | `NEXO_ERP_API_URL` | No | `DISABLED` (`restricted`) |
| `nexo-erp` … `viecai` (9) | NEXO Partner Connectors | ecosystem | `server_only` | `<CONNECTOR>_API_URL` | No | `DISABLED` (`restricted`) |
