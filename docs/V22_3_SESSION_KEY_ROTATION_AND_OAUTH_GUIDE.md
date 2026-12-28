# BIZBOX V22.3.1 — SESSION_SIGNING_KEY Rotation & Google OAuth Checklist

## 1. Safe `SESSION_SIGNING_KEY` Rotation Procedure

BIZBOX uses `SESSION_SIGNING_KEY` server-side for HMAC-signed internal tokens (separate from Supabase Auth JWTs, which are verified live against Supabase `/auth/v1/user`).

1. **Generate a fresh high-entropy key** (minimum 32 random bytes, hex/base64url):
   ```bash
   openssl rand -hex 32
   ```
2. **Schedule a brief maintenance window** (off-peak). Rotating immediately invalidates any active HMAC-signed internal tokens; Supabase Auth sessions remain unaffected because they verify against Supabase.
3. **Update Vercel Environment Variables** (`Project Settings → Environment Variables`):
   - Replace `SESSION_SIGNING_KEY` in **Production** (and **Preview** if distinct).
   - Never expose this key with a `VITE_` prefix or commit it to GitHub.
4. **Trigger a clean Vercel Redeploy** so all Serverless Functions pick up the rotated key.
5. **Verify post-rotation health & auth:**
   - `GET /api/v1/health` → HTTP 200, `databaseConnected: true`, `authSigningConfigured: true`.
   - `GET /api/v1/version` → HTTP 200, `version: "22.3.1"`, `secretsExposed: false`.
   - Verify an old HMAC token is rejected with HTTP 401.
   - Verify real Supabase Auth sign-in → `GET /api/v1/auth/me` returns HTTP 200 with verified identity.
6. **Audit & record** rotation date, operator, and environment in your internal ops log (never record the key value itself).

---

## 2. Supabase Google OAuth Setup Checklist

> **Verified status from TIM's Supabase Dashboard screenshot (`dknrnzxwgqkfdtscrqkv`):**
> - **Enable Sign in with Google**: currently **OFF**
> - **Client IDs**: currently **empty**
> - **Client Secret (for OAuth)**: currently **empty**
> - **Callback URL (for OAuth)**: `https://dknrnzxwgqkfdtscrqkv.supabase.co/auth/v1/callback`

Complete these steps in order:

1. **Google Cloud Console → APIs & Services → OAuth consent screen:**
   - Configure app name (`BIZBOX`), support email, authorized domain (`bizbox-nine.vercel.app` and `supabase.co`).
   - Add scopes: `openid`, `email`, `profile`.
2. **Google Cloud Console → Credentials → Create OAuth Client ID (Web application):**
   - **Authorized JavaScript origins:**
     - `https://bizbox-nine.vercel.app`
   - **Authorized redirect URIs:**
     - `https://dknrnzxwgqkfdtscrqkv.supabase.co/auth/v1/callback`
3. **Supabase Dashboard (`dknrnzxwgqkfdtscrqkv`) → Authentication → Providers → Google:**
   - Toggle **Enable Sign in with Google** → **ON**.
   - Paste **Client ID** and **Client Secret**.
   - Leave **Skip nonce checks** **OFF** and **Allow users without an email** **OFF**.
   - Click **Save**.
4. **Supabase Dashboard → Authentication → URL Configuration:**
   - **Site URL**: `https://bizbox-nine.vercel.app`
   - **Additional Redirect URLs**:
     - `https://bizbox-nine.vercel.app/auth/callback`
5. **Live Verification:**
   - Open `https://bizbox-nine.vercel.app/login` → Click **Tiếp tục với Google**.
   - Confirm redirect through Google → `/auth/callback` → `/account` shows verified email, real memberships, and real role.
   - Sign out and verify `GET /api/v1/auth/me` returns HTTP 401.
