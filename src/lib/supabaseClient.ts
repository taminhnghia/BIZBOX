/**
 * BIZBOX V20 — Browser-Safe Supabase Auth & RLS PostgREST Client
 *
 * Uses ONLY public browser-safe credentials (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY).
 * NEVER imports or references SUPABASE_SERVICE_ROLE_KEY or any server secret.
 * All database queries run under the authenticated user's JWT (or anon role for public catalogs)
 * and strictly respect Supabase Row-Level Security (RLS) across the 72 existing tables.
 */
import {
  getEffectiveRuntimeMode,
  isDemoMode,
  lockRuntimeModeFromServer,
  type ClientRuntimeMode,
} from './runtimeMode';

export interface ClientAuthConfig {
  mode: ClientRuntimeMode;
  supabaseConfigured: boolean;
  supabaseUrl: string | null;
  googleOAuthEnabled: boolean;
  turnstileEnabled: boolean;
  turnstileSiteKey: string | null;
  demoRoleSwitchAllowed: boolean;
  allowDemoFallback?: boolean;
  livePaymentsEnabled?: boolean;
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
  const local = getLocalClientSupabaseConfig();
  try {
    const resp = await fetch('/api/v1/auth/config', { cache: 'no-store' });
    if (resp.ok) {
      const data = (await resp.json()) as ClientAuthConfig;
      const locked = lockRuntimeModeFromServer(data.mode);
      return {
        ...data,
        mode: locked,
        supabaseConfigured: Boolean(data.supabaseConfigured || local.configured),
        supabaseUrl: data.supabaseUrl || local.url,
        demoRoleSwitchAllowed: locked === 'DEMO_MODE' && Boolean(data.demoRoleSwitchAllowed),
        allowDemoFallback: locked === 'DEMO_MODE',
        livePaymentsEnabled: false,
      };
    }
  } catch {
    // Fall through to fail-closed local config below
  }
  const currentMode = getEffectiveRuntimeMode();
  return {
    mode: currentMode,
    supabaseConfigured: local.configured,
    supabaseUrl: local.url,
    googleOAuthEnabled: false,
    turnstileEnabled: false,
    turnstileSiteKey: null,
    demoRoleSwitchAllowed: currentMode === 'DEMO_MODE',
    allowDemoFallback: currentMode === 'DEMO_MODE',
    livePaymentsEnabled: false,
  };
}

const AUTH_SESSION_STORAGE_KEY = 'bizbox_supabase_session_v1';

export interface StoredSupabaseSession {
  accessToken: string;
  refreshToken?: string;
  userId?: string;
  email?: string;
  emailConfirmedAt?: string | null;
  expiresAt?: number;
}

export interface SupabaseAuthUser {
  id: string;
  email: string | null;
  emailConfirmedAt: string | null;
  appMetadata: Record<string, unknown>;
  userMetadata: Record<string, unknown>;
}

export interface V14UserProfile {
  id: string;
  email: string | null;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  preferred_locale: 'vi' | 'en' | 'zh' | 'ja' | 'ko';
  country_code: string;
  time_zone: string;
  status: string;
}

export interface V14OrganizationSummary {
  id: string;
  slug: string;
  legal_name: string;
  trading_name: string | null;
  tax_id: string | null;
  country_code: string;
  org_type: string;
  verification_status: string;
  default_currency: string;
}

export interface V14ActiveMembership {
  id: string;
  org_id: string;
  user_id: string;
  role_code: string;
  status: string;
  organization: V14OrganizationSummary | null;
}

export function getStoredSupabaseSession(): StoredSupabaseSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSupabaseSession;
    if (!parsed?.accessToken) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredSupabaseSession(session: StoredSupabaseSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!session) {
      window.sessionStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
      // Clear any client-cached active org selection on logout
      window.sessionStorage.removeItem('bizbox_active_org_id_v20');
    } else {
      window.sessionStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export async function supabasePasswordSignIn(input: {
  email: string;
  password: string;
}): Promise<{
  ok: boolean;
  errorCode?: string;
  message?: string;
  session?: StoredSupabaseSession;
  user?: SupabaseAuthUser;
}> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, errorCode: 'AUTH_NOT_CONFIGURED', message: 'Supabase Auth is not configured.' };
  }
  const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: {
      apikey: cfg.anonKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ email: input.email.trim(), password: input.password }),
  });
  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    error_description?: string;
    msg?: string;
    error?: string;
    user?: {
      id?: string;
      email?: string | null;
      email_confirmed_at?: string | null;
      app_metadata?: Record<string, unknown>;
      user_metadata?: Record<string, unknown>;
    };
  };
  if (!resp.ok || !data.access_token) {
    return {
      ok: false,
      errorCode: data.error || 'AUTH_INVALID_CREDENTIALS',
      message: data.error_description || data.msg || 'Authentication failed.',
    };
  }
  const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;
  const user: SupabaseAuthUser | undefined = data.user?.id
    ? {
        id: data.user.id,
        email: data.user.email ?? input.email.trim(),
        emailConfirmedAt: data.user.email_confirmed_at ?? null,
        appMetadata: data.user.app_metadata ?? {},
        userMetadata: data.user.user_metadata ?? {},
      }
    : undefined;
  const session: StoredSupabaseSession = {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    userId: user?.id,
    email: user?.email ?? input.email.trim(),
    emailConfirmedAt: user?.emailConfirmedAt ?? null,
    expiresAt: Date.now() + expiresIn * 1000,
  };
  return { ok: true, session, user };
}

export async function supabaseRefreshSession(refreshToken: string): Promise<{
  ok: boolean;
  session?: StoredSupabaseSession;
  user?: SupabaseAuthUser;
}> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !refreshToken) return { ok: false };
  try {
    const resp = await fetch(`${cfg.url}/auth/v1/token?grant_type=refresh_token`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });
    if (!resp.ok) return { ok: false };
    const data = (await resp.json().catch(() => ({}))) as {
      access_token?: string;
      refresh_token?: string;
      expires_in?: number;
      user?: {
        id?: string;
        email?: string | null;
        email_confirmed_at?: string | null;
        app_metadata?: Record<string, unknown>;
        user_metadata?: Record<string, unknown>;
      };
    };
    if (!data.access_token) return { ok: false };
    const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;
    const user: SupabaseAuthUser | undefined = data.user?.id
      ? {
          id: data.user.id,
          email: data.user.email ?? null,
          emailConfirmedAt: data.user.email_confirmed_at ?? null,
          appMetadata: data.user.app_metadata ?? {},
          userMetadata: data.user.user_metadata ?? {},
        }
      : undefined;
    const session: StoredSupabaseSession = {
      accessToken: data.access_token,
      refreshToken: data.refresh_token || refreshToken,
      userId: user?.id,
      email: user?.email ?? undefined,
      emailConfirmedAt: user?.emailConfirmedAt ?? null,
      expiresAt: Date.now() + expiresIn * 1000,
    };
    return { ok: true, session, user };
  } catch {
    return { ok: false };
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
  redirectTo?: string;
}): Promise<{ ok: boolean; errorCode?: string; message?: string; session?: StoredSupabaseSession; needsEmailVerification?: boolean }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, errorCode: 'AUTH_NOT_CONFIGURED', message: 'Supabase Auth is not configured.' };
  }
  const accountType = input.accountType === 'business' ? 'business' : 'individual';
  // SECURITY: Never send role/is_admin/platform_admin/org_admin from browser user_metadata.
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
  const signupUrl = new URL(`${cfg.url}/auth/v1/signup`);
  if (input.redirectTo) signupUrl.searchParams.set('redirect_to', input.redirectTo);
  const resp = await fetch(signupUrl.toString(), {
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
  const data = (await resp.json().catch(() => ({}))) as {
    access_token?: string;
    refresh_token?: string;
    expires_in?: number;
    user?: { id?: string; email?: string; email_confirmed_at?: string | null };
    msg?: string;
    error_description?: string;
  };
  if (!resp.ok) {
    return {
      ok: false,
      errorCode: 'SIGNUP_FAILED',
      message: data.error_description || data.msg || 'Registration failed.',
    };
  }
  if (data.access_token) {
    const expiresIn = typeof data.expires_in === 'number' ? data.expires_in : 3600;
    return {
      ok: true,
      needsEmailVerification: !data.user?.email_confirmed_at,
      session: {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        userId: data.user?.id,
        email: data.user?.email || input.email.trim(),
        emailConfirmedAt: data.user?.email_confirmed_at ?? null,
        expiresAt: Date.now() + expiresIn * 1000,
      },
    };
  }
  return { ok: true, needsEmailVerification: true };
}

export async function supabaseResendVerificationEmail(email: string, redirectTo?: string): Promise<{ ok: boolean; message?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, message: 'Supabase Auth is not configured.' };
  }
  try {
    const url = new URL(`${cfg.url}/auth/v1/resend`);
    if (redirectTo) url.searchParams.set('redirect_to', redirectTo);
    const resp = await fetch(url.toString(), {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type: 'signup', email: email.trim() }),
    });
    if (!resp.ok) {
      const data = (await resp.json().catch(() => ({}))) as { msg?: string; error_description?: string };
      return { ok: false, message: data.error_description || data.msg || 'Unable to resend verification email.' };
    }
    return { ok: true };
  } catch {
    return { ok: false, message: 'Network error while resending verification email.' };
  }
}

export async function supabaseGetCurrentUser(accessToken: string): Promise<{
  ok: boolean;
  user?: SupabaseAuthUser;
  userId?: string;
  email?: string;
}> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) return { ok: false };
  try {
    const resp = await fetch(`${cfg.url}/auth/v1/user`, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!resp.ok) return { ok: false };
    const data = (await resp.json().catch(() => ({}))) as {
      id?: string;
      email?: string | null;
      email_confirmed_at?: string | null;
      app_metadata?: Record<string, unknown>;
      user_metadata?: Record<string, unknown>;
    };
    if (!data.id) return { ok: false };
    const user: SupabaseAuthUser = {
      id: data.id,
      email: data.email ?? null,
      emailConfirmedAt: data.email_confirmed_at ?? null,
      appMetadata: data.app_metadata ?? {},
      userMetadata: data.user_metadata ?? {},
    };
    return { ok: true, user, userId: data.id, email: data.email ?? undefined };
  } catch {
    return { ok: false };
  }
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

export async function supabasePasswordReset(email: string, redirectTo?: string): Promise<{
  ok: boolean;
  errorCode?: string;
  message?: string;
}> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, errorCode: 'AUTH_NOT_CONFIGURED', message: 'Supabase Auth is not configured.' };
  }
  const url = new URL(`${cfg.url}/auth/v1/recover`);
  if (redirectTo) url.searchParams.set('redirect_to', redirectTo);
  const resp = await fetch(url.toString(), {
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

export async function supabaseUpdatePassword(
  newPassword: string,
  accessToken: string
): Promise<{ ok: boolean; message?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) {
    return { ok: false, message: 'Supabase Auth is not configured.' };
  }
  const resp = await fetch(`${cfg.url}/auth/v1/user`, {
    method: 'PUT',
    headers: {
      apikey: cfg.anonKey,
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ password: newPassword }),
  });
  if (!resp.ok) {
    const data = (await resp.json().catch(() => ({}))) as { msg?: string; error_description?: string };
    return { ok: false, message: data.error_description || data.msg || 'Unable to update password.' };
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

// =============================================================================
// RLS-RESPECTING POSTGREST REPOSITORY HELPERS (anon or authenticated Bearer JWT)
// =============================================================================

export interface PostgrestResult<T> {
  ok: boolean;
  data: T | null;
  status: number;
  error?: string;
}

export async function supabaseRestSelect<T>(
  table: string,
  queryString = '',
  accessToken?: string | null
): Promise<PostgrestResult<T[]>> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, data: null, status: 503, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  const headers: Record<string, string> = {
    apikey: cfg.anonKey,
    Accept: 'application/json',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  } else {
    headers.Authorization = `Bearer ${cfg.anonKey}`;
  }
  const qs = queryString ? (queryString.startsWith('?') ? queryString : `?${queryString}`) : '';
  try {
    const resp = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}${qs}`, {
      method: 'GET',
      headers,
      cache: 'no-store',
    });
    if (!resp.ok) {
      const errBody = await resp.text().catch(() => '');
      return { ok: false, data: null, status: resp.status, error: errBody || `HTTP_${resp.status}` };
    }
    const rows = (await resp.json().catch(() => [])) as T[];
    return { ok: true, data: Array.isArray(rows) ? rows : [], status: resp.status };
  } catch (err) {
    return {
      ok: false,
      data: null,
      status: 0,
      error: err instanceof Error ? err.message : 'NETWORK_ERROR',
    };
  }
}

export async function supabaseRestInsert<T>(
  table: string,
  payload: Record<string, unknown>,
  accessToken: string
): Promise<PostgrestResult<T>> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, data: null, status: 503, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  if (!accessToken) {
    return { ok: false, data: null, status: 401, error: 'AUTH_REQUIRED' };
  }
  try {
    const resp = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      const errBody = await resp.text().catch(() => '');
      return { ok: false, data: null, status: resp.status, error: errBody || `HTTP_${resp.status}` };
    }
    const rows = (await resp.json().catch(() => [])) as T[];
    return { ok: true, data: Array.isArray(rows) ? rows[0] ?? null : (rows as unknown as T), status: resp.status };
  } catch (err) {
    return {
      ok: false,
      data: null,
      status: 0,
      error: err instanceof Error ? err.message : 'NETWORK_ERROR',
    };
  }
}

export async function supabaseRestUpdate<T>(
  table: string,
  filterQueryString: string,
  payload: Record<string, unknown>,
  accessToken: string
): Promise<PostgrestResult<T>> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey) {
    return { ok: false, data: null, status: 503, error: 'SUPABASE_NOT_CONFIGURED' };
  }
  if (!accessToken) {
    return { ok: false, data: null, status: 401, error: 'AUTH_REQUIRED' };
  }
  const qs = filterQueryString.startsWith('?') ? filterQueryString : `?${filterQueryString}`;
  try {
    const resp = await fetch(`${cfg.url}/rest/v1/${encodeURIComponent(table)}${qs}`, {
      method: 'PATCH',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) {
      const errBody = await resp.text().catch(() => '');
      return { ok: false, data: null, status: resp.status, error: errBody || `HTTP_${resp.status}` };
    }
    const rows = (await resp.json().catch(() => [])) as T[];
    return { ok: true, data: Array.isArray(rows) ? rows[0] ?? null : null, status: resp.status };
  } catch (err) {
    return {
      ok: false,
      data: null,
      status: 0,
      error: err instanceof Error ? err.message : 'NETWORK_ERROR',
    };
  }
}

export async function supabaseFetchUserProfile(
  userId: string,
  accessToken: string
): Promise<PostgrestResult<V14UserProfile | null>> {
  const res = await supabaseRestSelect<V14UserProfile>(
    'v14_user_profiles',
    `select=id,email,full_name,phone,avatar_url,preferred_locale,country_code,time_zone,status&id=eq.${encodeURIComponent(userId)}&limit=1`,
    accessToken
  );
  if (!res.ok) return { ok: false, data: null, status: res.status, error: res.error };
  return { ok: true, data: res.data?.[0] ?? null, status: res.status };
}

export async function supabaseEnsureUserProfile(
  user: SupabaseAuthUser,
  accessToken: string
): Promise<PostgrestResult<V14UserProfile | null>> {
  const existing = await supabaseFetchUserProfile(user.id, accessToken);
  if (!existing.ok) return existing;
  if (existing.data) return existing;
  // Create minimal non-privileged profile matching auth.uid() (RLS + trigger block mfa_enrolled/status tamper)
  const fullName = String(user.userMetadata?.full_name || '').trim();
  const locale = String(user.userMetadata?.preferred_locale || 'vi');
  const safeLocale = ['vi', 'en', 'zh', 'ja', 'ko'].includes(locale) ? locale : 'vi';
  return supabaseRestInsert<V14UserProfile>(
    'v14_user_profiles',
    {
      id: user.id,
      email: user.email,
      full_name: fullName,
      preferred_locale: safeLocale,
    },
    accessToken
  );
}

export async function supabaseFetchActiveMemberships(
  userId: string,
  accessToken: string
): Promise<V14ActiveMembership[]> {
  const res = await supabaseRestSelect<{
    id: string;
    org_id: string;
    user_id: string;
    role_code: string;
    status: string;
    organization?: V14OrganizationSummary | null;
  }>(
    'v14_organization_memberships',
    `select=id,org_id,user_id,role_code,status,organization:v14_organizations(id,slug,legal_name,trading_name,tax_id,country_code,org_type,verification_status,default_currency)&user_id=eq.${encodeURIComponent(userId)}&status=eq.active&order=created_at.asc`,
    accessToken
  );
  if (!res.ok || !res.data) return [];
  return res.data.map((m) => ({
    id: m.id,
    org_id: m.org_id,
    user_id: m.user_id,
    role_code: m.role_code,
    status: m.status,
    organization: m.organization ?? null,
  }));
}

export function shouldUseDemoFallback(): boolean {
  return isDemoMode();
}
