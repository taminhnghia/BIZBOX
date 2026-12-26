/**
 * BIZBOX 360 V14.0 — Browser-Safe Supabase Configuration Helper
 *
 * Reads ONLY public browser-safe variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
 * or fetches safe public metadata from /api/v1/auth/config.
 * NEVER imports or references SUPABASE_SERVICE_ROLE_KEY or server secrets.
 */

export interface ClientAuthConfig {
  mode: 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE';
  supabaseConfigured: boolean;
  supabaseUrl: string | null;
  googleOAuthEnabled: boolean;
  turnstileEnabled: boolean;
  turnstileSiteKey: string | null;
  demoRoleSwitchAllowed: boolean;
}

export function getLocalClientSupabaseConfig(): {
  url: string | null;
  anonKey: string | null;
  configured: boolean;
} {
  const url = String(import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '') || null;
  const anonKey = String(import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim() || null;
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey),
  };
}

export async function fetchServerAuthConfig(): Promise<ClientAuthConfig> {
  try {
    const resp = await fetch('/api/v1/auth/config');
    if (resp.ok) {
      return (await resp.json()) as ClientAuthConfig;
    }
  } catch {
    // Fallback strictly to safe non-connected descriptor
  }
  const local = getLocalClientSupabaseConfig();
  return {
    mode: 'DEMO_MODE',
    supabaseConfigured: local.configured,
    supabaseUrl: local.url,
    googleOAuthEnabled: false,
    turnstileEnabled: false,
    turnstileSiteKey: null,
    demoRoleSwitchAllowed: true,
  };
}

/**
 * Call Supabase Auth REST endpoint directly from browser using public anon key only.
 * Gracefully reports unconfigured when credentials are not yet supplied.
 */
export async function supabasePasswordSignIn(input: {
  email: string;
  password: string;
}): Promise<{ ok: boolean; errorCode?: string; message?: string; accessToken?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, errorCode: 'AUTH_NOT_CONFIGURED', message: 'Supabase Auth is not configured yet.' };
  }
  const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: cfg.anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: input.email.trim(), password: input.password }),
  });
  const data = (await resp.json().catch(() => ({}))) as { access_token?: string; error_description?: string; msg?: string };
  if (!resp.ok || !data.access_token) {
    return {
      ok: false,
      errorCode: 'AUTH_INVALID_CREDENTIALS',
      message: data.error_description || data.msg || 'Authentication failed.',
    };
  }
  return { ok: true, accessToken: data.access_token };
}

const AUTH_SESSION_STORAGE_KEY = 'bizbox_supabase_session_v1';

export interface StoredSupabaseSession {
  accessToken: string;
  email?: string;
  expiresAt?: number;
}

export function getStoredSupabaseSession(): StoredSupabaseSession | null {
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSupabaseSession;
    if (!parsed?.accessToken) return null;
    if (parsed.expiresAt && parsed.expiresAt < Date.now()) {
      window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSupabaseSession(session: StoredSupabaseSession | null): void {
  try {
    if (!session) window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    else window.sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
}

export async function supabasePasswordSignUp(input: {
  email: string;
  password: string;
  fullName: string;
  locale: string;
  accountType?: 'individual' | 'business';
  organizationName?: string;
  taxCode?: string;
}): Promise<{ ok: boolean; errorCode?: string; message?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, errorCode: 'AUTH_NOT_CONFIGURED', message: 'Supabase Auth is not configured yet.' };
  }
  const accountType = input.accountType === 'business' ? 'business' : 'individual';
  // SECURITY: Never send role/is_admin/platform_admin from browser user_metadata.
  const userData: Record<string, string> = {
    full_name: input.fullName.trim(),
    preferred_locale: input.locale,
    account_type: accountType,
  };
  if (accountType === 'business' && input.organizationName?.trim()) {
    userData.organization_name = input.organizationName.trim();
  }
  if (accountType === 'business' && input.taxCode?.trim()) {
    userData.tax_code = input.taxCode.trim();
  }
  const resp = await fetch(`${cfg.url}/auth/v1/signup`, {
    method: 'POST',
    headers: {
      apikey: cfg.anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email.trim(),
      password: input.password,
      data: userData,
    }),
  });
  const data = (await resp.json().catch(() => ({}))) as { msg?: string; error_description?: string };
  if (!resp.ok) {
    return {
      ok: false,
      errorCode: 'SIGNUP_FAILED',
      message: data.error_description || data.msg || 'Registration failed.',
    };
  }
  return { ok: true };
}

export async function supabaseGetCurrentUser(accessToken: string): Promise<{ ok: boolean; email?: string; userId?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) return { ok: false };
  const resp = await fetch(`${cfg.url}/auth/v1/user`, {
    headers: {
      apikey: cfg.anonKey,
      Authorization: `Bearer ${accessToken}`,
    },
  });
  if (!resp.ok) return { ok: false };
  const data = (await resp.json().catch(() => ({}))) as { id?: string; email?: string };
  return { ok: Boolean(data.id), userId: data.id, email: data.email };
}

export async function supabaseSignOut(accessToken?: string): Promise<void> {
  const cfg = getLocalClientSupabaseConfig();
  saveStoredSupabaseSession(null);
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) return;
  try {
    await fetch(`${cfg.url}/auth/v1/logout`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
  } catch {
    // Session cleared locally even if network fails
  }
}

export async function supabasePasswordReset(email: string): Promise<{ ok: boolean; errorCode?: string; message?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, errorCode: 'AUTH_NOT_CONFIGURED', message: 'Supabase Auth is not configured yet.' };
  }
  const resp = await fetch(`${cfg.url}/auth/v1/recover`, {
    method: 'POST',
    headers: {
      apikey: cfg.anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: email.trim() }),
  });
  if (!resp.ok) {
    return { ok: false, errorCode: 'RESET_FAILED', message: 'Unable to send recovery email.' };
  }
  return { ok: true };
}

export function buildSupabaseGoogleOAuthUrl(redirectTo: string): string | null {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url) return null;
  const url = new URL(`${cfg.url}/auth/v1/authorize`);
  url.searchParams.set('provider', 'google');
  url.searchParams.set('redirect_to', redirectTo);
  return url.toString();
}
