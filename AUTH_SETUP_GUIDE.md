# Authentication Setup Guide (BIZBOX 360 V15.0)

BIZBOX 360 separates real authentication (`/login`, `/register`, `/forgot-password`, `/auth/callback`) from the `DEMO_MODE` role switcher.

## Required Provider Setup (One-Time)
1. **Supabase Auth:** Enable Email/Password authentication in Supabase Dashboard → Authentication → Providers.
2. **Google OAuth:** Follow `GOOGLE_OAUTH_SETUP_GUIDE.md` to configure Google Cloud Console OAuth credentials and add the callback URL:
   - `https://bizbox-nine.vercel.app/auth/callback`
   - `https://<your-supabase-project>.supabase.co/auth/v1/callback`
3. **Cloudflare Turnstile (optional/recommended for production):** Set `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY`. Outside `DEMO_MODE`, Turnstile fails closed when unconfigured.
4. **Environment Variables:** Configure `VITE_SUPABASE_URL` / `SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `SESSION_SIGNING_KEY` (≥ 32 chars in production), and `FEATURE_DEMO_ROLE_SWITCH=false` for production.

## Security Boundary
Client-side role toggles are blocked outside `DEMO_MODE`. All privileged API routes verify HMAC session tokens, RBAC permissions, and tenant (`orgId`) scope server-side.
