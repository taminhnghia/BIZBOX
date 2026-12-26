# BIZBOX 360 V16.0 — Production Activation Checklist

- [ ] Supabase project created and all 6 migrations in `supabase/migrations/` applied on staging & production.
- [ ] `supabase/seed_demo.sql` NOT executed on production database.
- [ ] 3 storage buckets created (`public-product-media`, `private-verification-docs`, `private-financial-docs`) with matching MIME/size rules.
- [ ] Google OAuth, Resend/SMTP, Turnstile, PayOS v2, and Gemini credentials configured solely in Vercel host env.
- [ ] `FEATURE_ALLOW_DEMO_FALLBACK="false"` and `FEATURE_DEMO_ROLE_SWITCH="false"` set in production.
- [ ] `SESSION_SIGNING_KEY` generated (>= 32 random chars).
- [ ] PayOS webhook HMAC verified on staging before flipping `FEATURE_LIVE_PAYMENTS="true"`.
- [ ] Run `npm run lint && npm run build && npm test && npm run test:tools && npm run i18n:parity && npm run i18n:leakage`.
- [ ] Run `BASE_URL=https://bizbox-nine.vercel.app npm run smoke`.
- [ ] Run `.github/workflows/e2e-playwright.yml` across Chromium, Firefox, and WebKit for all 5 languages (`vi`/`en`/`zh`/`ja`/`ko`).
