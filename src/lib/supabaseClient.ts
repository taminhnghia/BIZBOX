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

export type GoogleOAuthConfigStatus =
  | 'configured_via_env'
  | 'supabase_dashboard_managed'
  | 'missing_supabase_config';

export interface ClientAuthConfig {
  version?: string;
  releaseLabel?: string;
  mode: ClientRuntimeMode;
  supabaseConfigured: boolean;
  supabaseUrl: string | null;
  googleOAuthEnabled: boolean;
  googleOAuthConfigStatus?: GoogleOAuthConfigStatus;
  mfaRequiredForAdmin?: boolean;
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
  const metaEnv = (import.meta as ImportMeta & { env?: Record<string, string | undefined> }).env;
  const url = String(metaEnv?.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '') || null;
  const anonKey = String(metaEnv?.VITE_SUPABASE_ANON_KEY || '').trim() || null;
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
  role_name?: string | null;
  role_name_vi?: string | null;
  role_name_en?: string | null;
  role_scope?: string | null;
  requires_mfa?: boolean;
  permissions?: string[];
  status: string;
  organization: V14OrganizationSummary | null;
}

export interface SupabaseMfaFactor {
  id: string;
  friendly_name?: string | null;
  factor_type: 'totp' | 'phone' | string;
  status: 'verified' | 'unverified' | string;
  created_at?: string;
  updated_at?: string;
}

export interface ServerIdentityErrorInfo {
  status: number;
  code: string;
  message: string;
  failingStep?: string;
}

export interface ServerVerifiedIdentity {
  userId: string;
  email: string | null;
  emailVerified: boolean;
  fullName: string;
  authProvider: string;
  aal: 'aal1' | 'aal2';
  amr: string[];
  mfaEnrolled: boolean;
  mfaRequired: boolean;
  mfaSatisfied: boolean;
  mfaState: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required';
  mfaFactors: SupabaseMfaFactor[];
  isPlatformAdmin: boolean;
  platformOrgSlug: string | null;
  platformOrgName: string | null;
  effectiveRoleCode: string;
  permissions: string[];
  profile: V14UserProfile | null;
  memberships: V14ActiveMembership[];
}

export function decodeClientJwtAal(accessToken?: string | null): {
  aal: 'aal1' | 'aal2';
  amr: string[];
  provider: string;
  exp: number | null;
} {
  if (!accessToken || typeof accessToken !== 'string') {
    return { aal: 'aal1', amr: [], provider: 'email', exp: null };
  }
  try {
    const parts = accessToken.split('.');
    if (parts.length !== 3) return { aal: 'aal1', amr: [], provider: 'email', exp: null };
    const b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
    const parsed = JSON.parse(atob(padded)) as {
      aal?: string;
      amr?: Array<string | { method?: string }>;
      app_metadata?: { provider?: string };
      exp?: number;
    };
    const aal = parsed.aal === 'aal2' ? 'aal2' : 'aal1';
    const amr = Array.isArray(parsed.amr)
      ? parsed.amr.map((x) => (typeof x === 'string' ? x : String(x?.method || ''))).filter(Boolean)
      : [];
    const provider = typeof parsed.app_metadata?.provider === 'string' ? parsed.app_metadata.provider : 'email';
    return { aal, amr, provider, exp: typeof parsed.exp === 'number' ? parsed.exp * 1000 : null };
  } catch {
    return { aal: 'aal1', amr: [], provider: 'email', exp: null };
  }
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

export async function supabaseSignOut(accessToken?: string, scope: 'local' | 'global' = 'local'): Promise<void> {
  const cfg = getLocalClientSupabaseConfig();
  saveStoredSupabaseSession(null);
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) return;
  try {
    const url = scope === 'global' ? `${cfg.url}/auth/v1/logout?scope=global` : `${cfg.url}/auth/v1/logout`;
    await fetch(url, {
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

export async function supabaseSignOutGlobal(accessToken?: string): Promise<void> {
  return supabaseSignOut(accessToken, 'global');
}

export async function supabaseFetchServerIdentity(
  accessToken: string
): Promise<{
  ok: boolean;
  status: number;
  code?: string;
  failingStep?: string;
  identity?: ServerVerifiedIdentity;
  error?: string;
}> {
  if (!accessToken) {
    return { ok: false, status: 401, code: 'AUTH_REQUIRED', error: 'Authentication required.' };
  }
  try {
    const resp = await fetch('/api/v1/auth/me', {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!resp.ok) {
      const body = (await resp.json().catch(() => ({}))) as {
        code?: string;
        error?: string;
        failingStep?: string;
      };
      return {
        ok: false,
        status: resp.status,
        code: body.code || `HTTP_${resp.status}`,
        failingStep: body.failingStep,
        error: body.error || `HTTP_${resp.status}`,
      };
    }
    const raw = (await resp.json()) as {
      userId?: string;
      email?: string | null;
      emailConfirmedAt?: string | null;
      authProvider?: string;
      profile?: V14UserProfile | null;
      memberships?: Array<{
        id: string;
        org_id: string;
        user_id: string;
        role_code: string;
        status: string;
        organization?: V14OrganizationSummary | null;
        role?: {
          code?: string;
          name_vi?: string | null;
          name_en?: string | null;
          display_name?: string | null;
          scope?: string | null;
          requires_mfa?: boolean;
          permissions?: string[];
        } | null;
      }>;
      effectiveRoleCode?: string;
      isPlatformAdmin?: boolean;
      platformOrgSlug?: string | null;
      platformOrgName?: string | null;
      aal?: 'aal1' | 'aal2';
      amr?: string[];
      mfaEnrolled?: boolean;
      mfaFactors?: Array<{
        id: string;
        factorType?: string;
        factor_type?: string;
        friendlyName?: string | null;
        friendly_name?: string | null;
        status: string;
      }>;
      requiresMfaForAdmin?: boolean;
      mfaSatisfied?: boolean;
      mfaState?: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required';
      permissions?: string[];
    };
    if (!raw.userId) {
      return { ok: false, status: 502, code: 'INVALID_IDENTITY_RESPONSE', error: 'Invalid identity payload.' };
    }
    const mappedMemberships: V14ActiveMembership[] = Array.isArray(raw.memberships)
      ? raw.memberships.map((m) => ({
          id: m.id,
          org_id: m.org_id,
          user_id: m.user_id,
          role_code: m.role_code,
          role_name: m.role?.name_vi ?? m.role?.name_en ?? m.role?.display_name ?? null,
          role_name_vi: m.role?.name_vi ?? null,
          role_name_en: m.role?.name_en ?? null,
          role_scope: m.role?.scope ?? null,
          requires_mfa: Boolean(m.role?.requires_mfa),
          permissions: Array.isArray(m.role?.permissions) ? m.role.permissions : [],
          status: m.status,
          organization: m.organization ?? null,
        }))
      : [];
    const mappedFactors: SupabaseMfaFactor[] = Array.isArray(raw.mfaFactors)
      ? raw.mfaFactors.map((f) => ({
          id: f.id,
          factor_type: f.factorType || f.factor_type || 'totp',
          friendly_name: f.friendlyName ?? f.friendly_name ?? null,
          status: f.status,
        }))
      : [];
    const aal: 'aal1' | 'aal2' = raw.aal === 'aal2' ? 'aal2' : 'aal1';
    const mfaRequired = Boolean(raw.requiresMfaForAdmin);
    const mfaState: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required' =
      raw.mfaState ?? (mfaRequired ? (aal === 'aal2' ? 'verified_aal2' : 'admin_mfa_required_aal1') : 'not_required');
    const identity: ServerVerifiedIdentity = {
      userId: raw.userId,
      email: raw.email ?? null,
      emailVerified: Boolean(raw.emailConfirmedAt),
      fullName: raw.profile?.full_name || raw.email || '',
      authProvider: raw.authProvider || 'email',
      aal,
      amr: Array.isArray(raw.amr) ? raw.amr : [],
      mfaEnrolled: Boolean(raw.mfaEnrolled),
      mfaRequired,
      mfaSatisfied: Boolean(raw.mfaSatisfied),
      mfaState,
      mfaFactors: mappedFactors,
      isPlatformAdmin: Boolean(raw.isPlatformAdmin),
      platformOrgSlug: raw.platformOrgSlug ?? null,
      platformOrgName: raw.platformOrgName ?? null,
      effectiveRoleCode: raw.effectiveRoleCode || 'individual_user',
      permissions: Array.isArray(raw.permissions) ? raw.permissions : [],
      profile: raw.profile ?? null,
      memberships: mappedMemberships,
    };
    return { ok: true, status: 200, identity };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      code: 'IDENTITY_NETWORK_ERROR',
      error: err instanceof Error ? err.message : 'NETWORK_ERROR',
    };
  }
}

export async function supabaseMfaListFactors(
  accessToken: string
): Promise<{ ok: boolean; factors: SupabaseMfaFactor[]; message?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) {
    return { ok: false, factors: [], message: 'Supabase Auth is not configured.' };
  }
  try {
    const resp = await fetch(`${cfg.url}/auth/v1/user`, {
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
      cache: 'no-store',
    });
    if (!resp.ok) return { ok: false, factors: [], message: `HTTP_${resp.status}` };
    const data = (await resp.json().catch(() => ({}))) as { factors?: SupabaseMfaFactor[] };
    const factors = Array.isArray(data.factors) ? data.factors : [];
    return { ok: true, factors };
  } catch (err) {
    return { ok: false, factors: [], message: err instanceof Error ? err.message : 'NETWORK_ERROR' };
  }
}

export async function supabaseMfaEnrollTotp(
  accessToken: string,
  friendlyName = 'BIZBOX Authenticator'
): Promise<{
  ok: boolean;
  factorId?: string;
  qrCode?: string;
  secret?: string;
  uri?: string;
  message?: string;
}> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) {
    return { ok: false, message: 'Supabase Auth is not configured.' };
  }
  try {
    const resp = await fetch(`${cfg.url}/auth/v1/factors`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        factor_type: 'totp',
        friendly_name: friendlyName,
      }),
    });
    const data = (await resp.json().catch(() => ({}))) as {
      id?: string;
      totp?: { qr_code?: string; secret?: string; uri?: string };
      message?: string;
      msg?: string;
      error_description?: string;
    };
    if (!resp.ok || !data.id || !data.totp?.secret) {
      return {
        ok: false,
        message: data.error_description || data.msg || data.message || 'Unable to enroll TOTP MFA factor.',
      };
    }
    return {
      ok: true,
      factorId: data.id,
      qrCode: data.totp.qr_code,
      secret: data.totp.secret,
      uri: data.totp.uri,
    };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'NETWORK_ERROR' };
  }
}

export async function supabaseMfaChallengeAndVerify(
  accessToken: string,
  factorId: string,
  code: string
): Promise<{
  ok: boolean;
  session?: StoredSupabaseSession;
  user?: SupabaseAuthUser;
  aal?: 'aal1' | 'aal2';
  message?: string;
}> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) {
    return { ok: false, message: 'Supabase Auth is not configured.' };
  }
  const cleanCode = code.replace(/\D/g, '').slice(0, 6);
  if (cleanCode.length !== 6) {
    return { ok: false, message: 'Enter a valid 6-digit verification code.' };
  }
  try {
    const chResp = await fetch(`${cfg.url}/auth/v1/factors/${encodeURIComponent(factorId)}/challenge`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    const chData = (await chResp.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
      msg?: string;
      error_description?: string;
    };
    if (!chResp.ok || !chData.id) {
      return {
        ok: false,
        message: chData.error_description || chData.msg || chData.message || 'Unable to start MFA challenge.',
      };
    }

    const vResp = await fetch(`${cfg.url}/auth/v1/factors/${encodeURIComponent(factorId)}/verify`, {
      method: 'POST',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        challenge_id: chData.id,
        code: cleanCode,
      }),
    });
    const vData = (await vResp.json().catch(() => ({}))) as {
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
      message?: string;
      msg?: string;
      error_description?: string;
    };
    if (!vResp.ok || !vData.access_token) {
      return {
        ok: false,
        message: vData.error_description || vData.msg || vData.message || 'Invalid verification code.',
      };
    }

    const expiresIn = typeof vData.expires_in === 'number' ? vData.expires_in : 3600;
    const jwtInfo = decodeClientJwtAal(vData.access_token);
    const user: SupabaseAuthUser | undefined = vData.user?.id
      ? {
          id: vData.user.id,
          email: vData.user.email ?? null,
          emailConfirmedAt: vData.user.email_confirmed_at ?? null,
          appMetadata: vData.user.app_metadata ?? {},
          userMetadata: vData.user.user_metadata ?? {},
        }
      : undefined;
    const upgraded: StoredSupabaseSession = {
      accessToken: vData.access_token,
      refreshToken: vData.refresh_token,
      userId: user?.id,
      email: user?.email ?? undefined,
      emailConfirmedAt: user?.emailConfirmedAt ?? null,
      expiresAt: Date.now() + expiresIn * 1000,
    };
    return { ok: true, session: upgraded, user, aal: jwtInfo.aal };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'NETWORK_ERROR' };
  }
}

export async function supabaseMfaUnenroll(
  accessToken: string,
  factorId: string
): Promise<{ ok: boolean; message?: string }> {
  const cfg = getLocalClientSupabaseConfig();
  if (!cfg.configured || !cfg.url || !cfg.anonKey || !accessToken) {
    return { ok: false, message: 'Supabase Auth is not configured.' };
  }
  try {
    const resp = await fetch(`${cfg.url}/auth/v1/factors/${encodeURIComponent(factorId)}`, {
      method: 'DELETE',
      headers: {
        apikey: cfg.anonKey,
        Authorization: `Bearer ${accessToken}`,
      },
    });
    if (!resp.ok) {
      const data = (await resp.json().catch(() => ({}))) as { msg?: string; message?: string; error_description?: string };
      return { ok: false, message: data.error_description || data.msg || data.message || 'Unable to remove MFA factor.' };
    }
    return { ok: true };
  } catch (err) {
    return { ok: false, message: err instanceof Error ? err.message : 'NETWORK_ERROR' };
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

export async function supabaseFetchActiveMembershipsResult(
  userId: string,
  accessToken: string
): Promise<{
  ok: boolean;
  status: number;
  data: V14ActiveMembership[];
  failingStep?: 'memberships' | 'organizations' | 'roles';
  error?: string;
}> {
  // Step 1: Safe flat select (immune to PostgREST nested FK embed naming mismatches)
  const memRes = await supabaseRestSelect<{
    id: string;
    org_id: string;
    user_id: string;
    role_code: string;
    status: string;
  }>(
    'v14_organization_memberships',
    `select=id,org_id,user_id,role_code,status&user_id=eq.${encodeURIComponent(userId)}&status=eq.active&order=created_at.asc`,
    accessToken
  );
  if (!memRes.ok || !memRes.data) {
    return {
      ok: false,
      status: memRes.status || 503,
      data: [],
      failingStep: 'memberships',
      error: memRes.error || 'MEMBERSHIPS_QUERY_FAILED',
    };
  }
  if (memRes.data.length === 0) {
    return { ok: true, status: 200, data: [] };
  }

  const orgIds = [...new Set(memRes.data.map((m) => m.org_id).filter(Boolean))];
  const roleCodes = [...new Set(memRes.data.map((m) => m.role_code).filter(Boolean))];

  // Step 2: Query EXACT v14_roles columns (code, name_vi, name_en, scope, requires_mfa, permissions)
  const [orgRes, roleRes] = await Promise.all([
    orgIds.length > 0
      ? supabaseRestSelect<V14OrganizationSummary>(
          'v14_organizations',
          `select=id,slug,legal_name,trading_name,tax_id,country_code,org_type,verification_status,default_currency&id=in.(${orgIds.map((id) => encodeURIComponent(id)).join(',')})`,
          accessToken
        )
      : Promise.resolve({ ok: true, data: [] as V14OrganizationSummary[], status: 200, error: undefined as string | undefined }),
    roleCodes.length > 0
      ? supabaseRestSelect<{
          code: string;
          name_vi?: string | null;
          name_en?: string | null;
          scope?: string | null;
          requires_mfa?: boolean | null;
          permissions?: string[];
        }>(
          'v14_roles',
          `select=code,name_vi,name_en,scope,requires_mfa,permissions&code=in.(${roleCodes.map((c) => encodeURIComponent(c)).join(',')})`,
          accessToken
        )
      : Promise.resolve({
          ok: true,
          data: [] as Array<{
            code: string;
            name_vi?: string | null;
            name_en?: string | null;
            scope?: string | null;
            requires_mfa?: boolean | null;
            permissions?: string[];
          }>,
          status: 200,
          error: undefined as string | undefined,
        }),
  ]);

  if (!orgRes.ok || !orgRes.data) {
    return {
      ok: false,
      status: orgRes.status || 503,
      data: [],
      failingStep: 'organizations',
      error: orgRes.error || 'ORGANIZATIONS_QUERY_FAILED',
    };
  }
  if (!roleRes.ok || !roleRes.data) {
    return {
      ok: false,
      status: roleRes.status || 503,
      data: [],
      failingStep: 'roles',
      error: roleRes.error || 'ROLES_QUERY_FAILED',
    };
  }

  const orgMap = new Map<string, V14OrganizationSummary>();
  for (const o of orgRes.data) orgMap.set(o.id, o);

  const roleMap = new Map<
    string,
    { code: string; name_vi?: string | null; name_en?: string | null; scope?: string | null; requires_mfa?: boolean | null; permissions?: string[] }
  >();
  for (const r of roleRes.data) roleMap.set(r.code, r);

  const mapped: V14ActiveMembership[] = memRes.data.map((m) => {
    const roleMeta = roleMap.get(m.role_code);
    return {
      id: m.id,
      org_id: m.org_id,
      user_id: m.user_id,
      role_code: m.role_code,
      role_name: roleMeta?.name_vi ?? roleMeta?.name_en ?? null,
      role_name_vi: roleMeta?.name_vi ?? null,
      role_name_en: roleMeta?.name_en ?? null,
      role_scope: roleMeta?.scope ?? null,
      requires_mfa: Boolean(roleMeta?.requires_mfa),
      permissions: Array.isArray(roleMeta?.permissions) ? roleMeta.permissions : [],
      status: m.status,
      organization: orgMap.get(m.org_id) ?? null,
    };
  });

  return { ok: true, status: 200, data: mapped };
}

export async function supabaseFetchActiveMemberships(
  userId: string,
  accessToken: string
): Promise<V14ActiveMembership[]> {
  const res = await supabaseFetchActiveMembershipsResult(userId, accessToken);
  return res.ok ? res.data : [];
}

export function shouldUseDemoFallback(): boolean {
  return isDemoMode();
}
