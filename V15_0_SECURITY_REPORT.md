# BIZBOX 360 V15.0 — Security Report

## Active Controls Verified in Code
- **RBAC & Tenant Isolation:** Privileged API routes enforce HMAC-signed session checks, permission checks, and `orgId` tenant scoping server-side (`api/_shared/security.ts`).
- **Demo Role Switch Guard:** Blocked outside `DEMO_MODE` (`FEATURE_DEMO_ROLE_SWITCH`).
- **Fail-Closed External Boundaries:** Production pricing provider, durable stores, and Turnstile verification fail closed outside `DEMO_MODE` if unconfigured.
- **PayOS Webhook Integrity:** Canonical string sorting + HMAC-SHA256 verification + replay protection (`api/_shared/payosAdapter.ts`).
- **Storage Upload Policy:** Rejects path traversal (`..`), disallowed MIME types, and oversized payloads (`api/_shared/supabaseAdapter.ts`).
- **CSV Formula Injection Defense:** All tool CSV exports and bulk import/export utilities neutralize cells starting with `=`, `+`, `-`, `@`, `\t`, `\r`.
- **Dependency Hygiene:** Vulnerable `xlsx@0.18.5` dependency remains removed.
- **No Secret Exposure:** `/api/v1/integrations/control` never returns secret values; `.env.example` contains placeholders only.
- **AI Prompt Sanitizer:** Strips control-override instructions in `api/_shared/aiService.ts`.
- **Headers & Frame Safety:** `X-Content-Type-Options: nosniff` and `Referrer-Policy: strict-origin-when-cross-origin` active; no `X-Frame-Options: DENY` blocking preview iframes.
- **Non-MLM / Medical Data Guard:** Trust and community engines reject medical fields and multi-level commission models.

## Remaining Before Live Production
- Attach live PostgreSQL/Supabase with RLS verified under load.
- Set `SESSION_SIGNING_KEY` (≥ 32 random chars) and `TURNSTILE_SECRET_KEY`.
- Run penetration test & real browser E2E against staging.
