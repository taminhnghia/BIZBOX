/**
 * BIZBOX V22.3.1 — Authoritative Server-Side Identity, Membership, RBAC & MFA (AAL2) Resolver
 *
 * Resolves real authenticated identity from:
 *  - Supabase Auth `/auth/v1/user` (verified live — never trusts unverified client JWTs!)
 *  - `public.v14_user_profiles`
 *  - `public.v14_organization_memberships` (status = 'active')
 *  - `public.v14_organizations`
 *  - `public.v14_roles` (exact schema columns: code, name_vi, name_en, scope, requires_mfa, permissions)
 *
 * FAIL-CLOSED POLICY:
 *  - Never turns query/RLS/schema/service-key errors into an empty membership list.
 *  - Never falls back to `individual_user` when authorization data cannot be verified.
 *  - Validates Supabase project alignment between SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY (if JWT),
 *    and caller JWT issuer (`iss`) without ever logging or returning secret values.
 *  - Never hardcodes any user account, UUID, or role.
 */

export type JwtAalLevel = 'aal1' | 'aal2';

export type IdentityVerificationStep =
  | 'config'
  | 'auth'
  | 'service_key'
  | 'profile'
  | 'memberships'
  | 'organizations'
  | 'roles';

export interface ResolvedOrgSummary {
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

export interface ResolvedRoleInfo {
  code: string;
  name_vi: string;
  name_en: string;
  /** Compatibility convenience label derived from name_vi / name_en / code. */
  display_name: string;
  scope: string | null;
  requires_mfa: boolean;
  permissions: string[];
}

export interface ResolvedActiveMembership {
  id: string;
  org_id: string;
  user_id: string;
  role_code: string;
  status: string;
  organization: ResolvedOrgSummary | null;
  role: ResolvedRoleInfo | null;
}

export interface ResolvedUserProfile {
  id: string;
  email: string | null;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  preferred_locale: string;
  country_code: string;
  time_zone: string;
  status: string;
}

export interface ResolvedMfaFactor {
  id: string;
  factorType: string;
  friendlyName: string | null;
  status: 'verified' | 'unverified';
}

export interface IdentityVerificationDiagnostics {
  serviceKeyConfigured: boolean;
  restAuthMode: 'service_role' | 'user_jwt';
  projectRefMatched: boolean;
  activeMembershipCount: number;
  orgCount: number;
  roleCount: number;
  failingStep?: IdentityVerificationStep;
  upstreamStatus?: number;
  upstreamCode?: string;
}

export interface ResolvedServerIdentity {
  userId: string;
  email: string | null;
  emailConfirmedAt: string | null;
  authProvider: string;
  aal: JwtAalLevel;
  amr: string[];
  mfaEnrolled: boolean;
  mfaFactors: ResolvedMfaFactor[];
  profile: ResolvedUserProfile | null;
  memberships: ResolvedActiveMembership[];
  effectiveRoleCode: string;
  effectiveRoleInfo: ResolvedRoleInfo | null;
  isPlatformAdmin: boolean;
  platformOrgSlug: string | null;
  platformOrgName: string | null;
  requiresMfaForAdmin: boolean;
  mfaSatisfied: boolean;
  mfaState: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required';
  permissions: string[];
  source: 'supabase_authoritative' | 'supabase_rls_user_jwt';
  diagnostics: IdentityVerificationDiagnostics;
}

export interface IdentityResolutionResult {
  ok: boolean;
  status: number;
  code?: string;
  error?: string;
  failingStep?: IdentityVerificationStep;
  diagnostics?: IdentityVerificationDiagnostics;
  identity?: ResolvedServerIdentity;
}

type FetchFn = typeof fetch;
let identityFetchOverride: FetchFn | null = null;

export function setIdentityFetchForTests(fn: FetchFn | null) {
  identityFetchOverride = fn;
}

function getFetch(): FetchFn {
  return identityFetchOverride ?? globalThis.fetch;
}

const PLATFORM_ADMIN_ROLE_CODES = new Set(['super_admin', 'platform_admin']);
const MFA_REQUIRED_ROLE_CODES = new Set(['super_admin', 'platform_admin', 'finance_admin', 'moderator']);

function extractProjectRefFromUrl(supabaseUrl: string): string | null {
  const m = supabaseUrl.match(/^https?:\/\/([a-z0-9-]+)\.supabase\.co(?:\/|$)/i);
  return m ? m[1].toLowerCase() : null;
}

function decodeJwtPayloadUnsafe(token: string): Record<string, unknown> | null {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  try {
    const raw = Buffer.from(parts[1], 'base64url').toString('utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function extractProjectRefFromIssuer(iss: unknown): string | null {
  if (typeof iss !== 'string') return null;
  const m = iss.match(/^https?:\/\/([a-z0-9-]+)\.supabase\.co\/auth\/v1/i);
  return m ? m[1].toLowerCase() : null;
}

/**
 * Decodes JWT payload claims ONLY AFTER the token has been verified by Supabase Auth `/auth/v1/user`.
 * Never use this function standalone for authentication.
 */
export function parseVerifiedJwtClaims(accessToken: string): { aal: JwtAalLevel; amr: string[] } {
  const parsed = decodeJwtPayloadUnsafe(accessToken);
  if (!parsed) return { aal: 'aal1', amr: [] };
  const aal: JwtAalLevel = parsed.aal === 'aal2' ? 'aal2' : 'aal1';
  const amr = Array.isArray(parsed.amr)
    ? parsed.amr
        .map((item) => (typeof item === 'string' ? item : String((item as { method?: unknown })?.method || '')))
        .filter(Boolean)
    : [];
  return { aal, amr };
}

function sanitizePostgrestMessage(raw: string): string {
  return raw
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, 'Bearer [REDACTED]')
    .replace(/eyJ[A-Za-z0-9._-]+/g, '[REDACTED_JWT]')
    .replace(/sb_secret_[A-Za-z0-9._-]+/gi, '[REDACTED_KEY]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 180);
}

interface SafeFetchResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  errorCode?: string;
  errorMessage?: string;
}

async function fetchJsonSafe<T>(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 5000
): Promise<SafeFetchResult<T>> {
  try {
    const resp = await getFetch()(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!resp.ok) {
      let errorCode: string | undefined;
      let errorMessage: string | undefined;
      const rawText = await resp.text().catch(() => '');
      if (rawText) {
        try {
          const parsed = JSON.parse(rawText) as { code?: unknown; message?: unknown; error?: unknown; msg?: unknown };
          if (typeof parsed.code === 'string') errorCode = parsed.code.slice(0, 64);
          const msg = parsed.message || parsed.error || parsed.msg;
          if (typeof msg === 'string') errorMessage = sanitizePostgrestMessage(msg);
        } catch {
          errorMessage = sanitizePostgrestMessage(rawText);
        }
      }
      return { ok: false, status: resp.status, data: null, errorCode, errorMessage };
    }
    const data = (await resp.json().catch(() => null)) as T | null;
    if (data === null) {
      return { ok: false, status: 502, data: null, errorCode: 'INVALID_JSON', errorMessage: 'Invalid JSON response from Supabase.' };
    }
    return { ok: true, status: resp.status, data };
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError');
    return {
      ok: false,
      status: 0,
      data: null,
      errorCode: isTimeout ? 'UPSTREAM_TIMEOUT' : 'NETWORK_ERROR',
      errorMessage: isTimeout ? 'Supabase request timed out.' : 'Unable to reach Supabase.',
    };
  }
}

function normalizePermissions(raw: unknown): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.filter((v): v is string => typeof v === 'string' && v.trim().length > 0);
  if (typeof raw === 'object') {
    return Object.entries(raw as Record<string, unknown>)
      .filter(([, val]) => val === true)
      .map(([k]) => k);
  }
  return [];
}

function buildFailClosedError(params: {
  status: number;
  code: string;
  error: string;
  failingStep: IdentityVerificationStep;
  serviceKeyConfigured: boolean;
  restAuthMode: 'service_role' | 'user_jwt';
  projectRefMatched: boolean;
  upstreamStatus?: number;
  upstreamCode?: string;
}): IdentityResolutionResult {
  return {
    ok: false,
    status: params.status,
    code: params.code,
    error: params.error,
    failingStep: params.failingStep,
    diagnostics: {
      serviceKeyConfigured: params.serviceKeyConfigured,
      restAuthMode: params.restAuthMode,
      projectRefMatched: params.projectRefMatched,
      activeMembershipCount: 0,
      orgCount: 0,
      roleCount: 0,
      failingStep: params.failingStep,
      upstreamStatus: params.upstreamStatus,
      upstreamCode: params.upstreamCode,
    },
  };
}

export async function resolveSupabaseIdentityFromToken(
  accessToken: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<IdentityResolutionResult> {
  const token = (accessToken || '').trim();
  if (!token) {
    return { ok: false, status: 401, code: 'MISSING_ACCESS_TOKEN', error: 'Access token is required.', failingStep: 'auth' };
  }

  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const serviceKeyConfigured = Boolean(serviceKey);
  const restAuthMode: 'service_role' | 'user_jwt' = serviceKeyConfigured ? 'service_role' : 'user_jwt';

  if (!supabaseUrl || !anonKey) {
    return buildFailClosedError({
      status: 503,
      code: 'SUPABASE_AUTH_NOT_CONFIGURED',
      error: 'Supabase authentication environment is not configured.',
      failingStep: 'config',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: false,
    });
  }

  const urlProjectRef = extractProjectRefFromUrl(supabaseUrl);

  // Sanity-check SUPABASE_SERVICE_ROLE_KEY if it is a legacy JWT (never blocks new sb_secret_ keys)
  if (serviceKeyConfigured && serviceKey.split('.').length === 3) {
    const svcPayload = decodeJwtPayloadUnsafe(serviceKey);
    const svcRef = typeof svcPayload?.ref === 'string' ? svcPayload.ref.toLowerCase() : null;
    const svcRole = typeof svcPayload?.role === 'string' ? svcPayload.role : null;
    if (svcRole && svcRole !== 'service_role') {
      return buildFailClosedError({
        status: 503,
        code: 'INVALID_SERVICE_ROLE_KEY',
        error: 'Server SUPABASE_SERVICE_ROLE_KEY does not carry the service_role claim.',
        failingStep: 'service_key',
        serviceKeyConfigured,
        restAuthMode,
        projectRefMatched: false,
      });
    }
    if (urlProjectRef && svcRef && svcRef !== urlProjectRef) {
      return buildFailClosedError({
        status: 503,
        code: 'SERVICE_KEY_PROJECT_MISMATCH',
        error: 'Server SUPABASE_SERVICE_ROLE_KEY belongs to a different Supabase project than SUPABASE_URL.',
        failingStep: 'service_key',
        serviceKeyConfigured,
        restAuthMode,
        projectRefMatched: false,
      });
    }
  }

  // Step 1: Verify access token directly against Supabase Auth /auth/v1/user (never skip!)
  const authRes = await fetchJsonSafe<{
    id?: string;
    email?: string | null;
    email_confirmed_at?: string | null;
    app_metadata?: { provider?: string; bizbox_role?: string; role?: string };
    factors?: Array<{ id?: string; factor_type?: string; friendly_name?: string | null; status?: string }>;
  }>(`${supabaseUrl}/auth/v1/user`, {
    Authorization: `Bearer ${token}`,
    apikey: anonKey,
  });

  if (!authRes.ok || !authRes.data?.id) {
    const isUpstreamDown = authRes.status === 0 || authRes.status >= 500;
    return buildFailClosedError({
      status: isUpstreamDown ? 503 : 401,
      code: isUpstreamDown ? 'SUPABASE_AUTH_UNREACHABLE' : `INVALID_OR_EXPIRED_TOKEN_${authRes.status}`,
      error: isUpstreamDown
        ? 'Unable to verify session with Supabase Auth.'
        : 'Session token is invalid or expired.',
      failingStep: 'auth',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: authRes.status,
      upstreamCode: authRes.errorCode,
    });
  }

  const callerPayload = decodeJwtPayloadUnsafe(token);
  const callerProjectRef = extractProjectRefFromIssuer(callerPayload?.iss);
  if (urlProjectRef && callerProjectRef && callerProjectRef !== urlProjectRef) {
    return buildFailClosedError({
      status: 401,
      code: 'TOKEN_PROJECT_MISMATCH',
      error: 'Session token was issued by a different Supabase project.',
      failingStep: 'auth',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: false,
    });
  }

  const user = authRes.data;
  const userId = user.id!;
  const { aal, amr } = parseVerifiedJwtClaims(token);
  const mfaFactors: ResolvedMfaFactor[] = Array.isArray(user.factors)
    ? user.factors
        .filter((f) => f && typeof f.id === 'string')
        .map((f) => ({
          id: String(f.id),
          factorType: String(f.factor_type || 'totp'),
          friendlyName: f.friendly_name ?? null,
          status: f.status === 'verified' ? 'verified' : 'unverified',
        }))
    : [];
  const mfaEnrolled = mfaFactors.some((f) => f.status === 'verified');

  const metaRoleRaw =
    (typeof user.app_metadata?.bizbox_role === 'string' && user.app_metadata.bizbox_role.trim()) ||
    (typeof user.app_metadata?.role === 'string' &&
    user.app_metadata.role !== 'authenticated' &&
    user.app_metadata.role !== 'anon'
      ? user.app_metadata.role.trim()
      : null);

  // Step 2: Hydrate authoritative profile, memberships, orgs & roles via PostgREST
  const restKey = serviceKey || anonKey;
  const restAuth = serviceKey ? serviceKey : token;
  const restHeaders: Record<string, string> = {
    apikey: restKey,
    Authorization: `Bearer ${restAuth}`,
    Accept: 'application/json',
  };

  const [profileRes, memRes] = await Promise.all([
    fetchJsonSafe<ResolvedUserProfile[]>(
      `${supabaseUrl}/rest/v1/v14_user_profiles?select=id,email,full_name,phone,avatar_url,preferred_locale,country_code,time_zone,status&id=eq.${encodeURIComponent(userId)}&limit=1`,
      restHeaders
    ),
    fetchJsonSafe<Array<{ id: string; org_id: string; user_id: string; role_code: string; status: string }>>(
      `${supabaseUrl}/rest/v1/v14_organization_memberships?select=id,org_id,user_id,role_code,status&user_id=eq.${encodeURIComponent(userId)}&status=eq.active&order=created_at.asc`,
      restHeaders
    ),
  ]);

  // FAIL CLOSED on profile or memberships query errors — never coerce errors into null / []!
  if (!profileRes.ok || !Array.isArray(profileRes.data)) {
    return buildFailClosedError({
      status: 503,
      code: 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
      error: `Failed to verify user profile from Supabase (HTTP ${profileRes.status}${profileRes.errorCode ? `, ${profileRes.errorCode}` : ''}).`,
      failingStep: 'profile',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: profileRes.status,
      upstreamCode: profileRes.errorCode,
    });
  }

  if (!memRes.ok || !Array.isArray(memRes.data)) {
    return buildFailClosedError({
      status: 503,
      code: 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
      error: `Failed to verify active organization memberships from Supabase (HTTP ${memRes.status}${memRes.errorCode ? `, ${memRes.errorCode}` : ''}).`,
      failingStep: 'memberships',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: memRes.status,
      upstreamCode: memRes.errorCode,
    });
  }

  const profile = profileRes.data[0] ?? null;
  const rawMemberships = memRes.data;

  // Step 3: Two-step safe join for organizations & roles using EXACT v14 schema columns:
  // v14_roles: code, name_vi, name_en, scope, requires_mfa, permissions
  const orgIds = Array.from(new Set(rawMemberships.map((m) => m.org_id).filter(Boolean)));
  const roleCodes = Array.from(new Set(rawMemberships.map((m) => m.role_code).filter(Boolean)));

  const [orgsRes, rolesRes] = await Promise.all([
    orgIds.length > 0
      ? fetchJsonSafe<ResolvedOrgSummary[]>(
          `${supabaseUrl}/rest/v1/v14_organizations?select=id,slug,legal_name,trading_name,tax_id,country_code,org_type,verification_status,default_currency&id=in.(${orgIds.map(encodeURIComponent).join(',')})`,
          restHeaders
        )
      : Promise.resolve<SafeFetchResult<ResolvedOrgSummary[]>>({ ok: true, status: 200, data: [] }),
    roleCodes.length > 0
      ? fetchJsonSafe<
          Array<{
            code: string;
            name_vi?: string | null;
            name_en?: string | null;
            scope?: string | null;
            requires_mfa?: boolean | null;
            permissions?: unknown;
          }>
        >(
          `${supabaseUrl}/rest/v1/v14_roles?select=code,name_vi,name_en,scope,requires_mfa,permissions&code=in.(${roleCodes.map(encodeURIComponent).join(',')})`,
          restHeaders
        )
      : Promise.resolve<
          SafeFetchResult<
            Array<{
              code: string;
              name_vi?: string | null;
              name_en?: string | null;
              scope?: string | null;
              requires_mfa?: boolean | null;
              permissions?: unknown;
            }>
          >
        >({ ok: true, status: 200, data: [] }),
  ]);

  if (!orgsRes.ok || !Array.isArray(orgsRes.data)) {
    return buildFailClosedError({
      status: 503,
      code: 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
      error: `Failed to verify organizations from Supabase (HTTP ${orgsRes.status}${orgsRes.errorCode ? `, ${orgsRes.errorCode}` : ''}).`,
      failingStep: 'organizations',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: orgsRes.status,
      upstreamCode: orgsRes.errorCode,
    });
  }

  if (!rolesRes.ok || !Array.isArray(rolesRes.data)) {
    return buildFailClosedError({
      status: 503,
      code: 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
      error: `Failed to verify role definitions from Supabase (HTTP ${rolesRes.status}${rolesRes.errorCode ? `, ${rolesRes.errorCode}` : ''}).`,
      failingStep: 'roles',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: rolesRes.status,
      upstreamCode: rolesRes.errorCode,
    });
  }

  const orgMap = new Map<string, ResolvedOrgSummary>();
  for (const o of orgsRes.data) orgMap.set(o.id, o);

  const roleMap = new Map<string, ResolvedRoleInfo>();
  for (const r of rolesRes.data) {
    const nameVi = (r.name_vi || r.name_en || r.code).trim();
    const nameEn = (r.name_en || r.name_vi || r.code).trim();
    roleMap.set(r.code, {
      code: r.code,
      name_vi: nameVi,
      name_en: nameEn,
      display_name: nameVi,
      scope: r.scope ?? null,
      requires_mfa: Boolean(r.requires_mfa),
      permissions: normalizePermissions(r.permissions),
    });
  }

  // Verify every active membership resolved both its organization and role row (fail closed if RLS hid rows)
  const missingOrg = orgIds.find((id) => !orgMap.has(id));
  if (missingOrg) {
    return buildFailClosedError({
      status: 503,
      code: 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
      error: 'Active organization membership could not be joined with v14_organizations.',
      failingStep: 'organizations',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: 404,
      upstreamCode: 'MISSING_ORG_METADATA',
    });
  }

  const missingRole = roleCodes.find((code) => !roleMap.has(code));
  if (missingRole) {
    return buildFailClosedError({
      status: 503,
      code: 'IDENTITY_AUTHORIZATION_VERIFICATION_FAILED',
      error: 'Active organization membership could not be joined with v14_roles.',
      failingStep: 'roles',
      serviceKeyConfigured,
      restAuthMode,
      projectRefMatched: true,
      upstreamStatus: 404,
      upstreamCode: 'MISSING_ROLE_METADATA',
    });
  }

  const memberships: ResolvedActiveMembership[] = rawMemberships.map((m) => ({
    id: m.id,
    org_id: m.org_id,
    user_id: m.user_id,
    role_code: m.role_code,
    status: m.status,
    organization: orgMap.get(m.org_id) ?? null,
    role: roleMap.get(m.role_code) ?? null,
  }));

  // Determine authoritative platform admin membership (e.g., active super_admin on `bizbox-platform`)
  const platformMembership =
    memberships.find(
      (m) =>
        m.status === 'active' &&
        PLATFORM_ADMIN_ROLE_CODES.has(m.role_code) &&
        m.organization?.slug === 'bizbox-platform'
    ) ||
    memberships.find((m) => m.status === 'active' && PLATFORM_ADMIN_ROLE_CODES.has(m.role_code)) ||
    null;

  const isPlatformAdmin = Boolean(
    platformMembership || (metaRoleRaw && PLATFORM_ADMIN_ROLE_CODES.has(metaRoleRaw))
  );

  // Precedence: verified platform_admin/super_admin > active business membership > verified app_metadata > individual_user
  const effectiveRoleCode =
    platformMembership?.role_code ||
    (metaRoleRaw && PLATFORM_ADMIN_ROLE_CODES.has(metaRoleRaw) ? metaRoleRaw : null) ||
    memberships[0]?.role_code ||
    metaRoleRaw ||
    'individual_user';

  const effectiveRoleInfo =
    platformMembership?.role ||
    roleMap.get(effectiveRoleCode) ||
    null;

  const requiresMfaForAdmin =
    isPlatformAdmin ||
    memberships.some(
      (m) =>
        m.status === 'active' &&
        (m.role?.requires_mfa === true || MFA_REQUIRED_ROLE_CODES.has(m.role_code))
    );

  // MFA is satisfied ONLY when the verified JWT itself contains aal === 'aal2'
  const mfaSatisfied = !requiresMfaForAdmin || aal === 'aal2';
  const mfaState: 'verified_aal2' | 'admin_mfa_required_aal1' | 'not_required' = !requiresMfaForAdmin
    ? 'not_required'
    : aal === 'aal2'
    ? 'verified_aal2'
    : 'admin_mfa_required_aal1';

  const permSet = new Set<string>();
  for (const m of memberships) {
    if (m.role?.permissions) {
      for (const p of m.role.permissions) permSet.add(p);
    }
  }
  if (isPlatformAdmin) permSet.add('*');

  const platformOrgName =
    platformMembership?.organization?.trading_name ||
    platformMembership?.organization?.legal_name ||
    null;

  return {
    ok: true,
    status: 200,
    identity: {
      userId,
      email: user.email ?? null,
      emailConfirmedAt: user.email_confirmed_at ?? null,
      authProvider: user.app_metadata?.provider || 'email',
      aal,
      amr,
      mfaEnrolled,
      mfaFactors,
      profile,
      memberships,
      effectiveRoleCode,
      effectiveRoleInfo,
      isPlatformAdmin,
      platformOrgSlug: platformMembership?.organization?.slug ?? (isPlatformAdmin ? 'bizbox-platform' : null),
      platformOrgName,
      requiresMfaForAdmin,
      mfaSatisfied,
      mfaState,
      permissions: Array.from(permSet),
      source: serviceKeyConfigured ? 'supabase_authoritative' : 'supabase_rls_user_jwt',
      diagnostics: {
        serviceKeyConfigured,
        restAuthMode,
        projectRefMatched: true,
        activeMembershipCount: memberships.length,
        orgCount: orgMap.size,
        roleCount: roleMap.size,
      },
    },
  };
}
