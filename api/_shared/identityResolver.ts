/**
 * BIZBOX V22.3 — Authoritative Server-Side Identity, Membership, RBAC & MFA (AAL2) Resolver
 *
 * Resolves real authenticated identity from:
 *  - Supabase Auth `/auth/v1/user` (verified live — never trusts unverified client JWTs!)
 *  - `public.v14_user_profiles`
 *  - `public.v14_organization_memberships` (status = 'active')
 *  - `public.v14_organizations`
 *  - `public.v14_roles`
 *
 * Strictly separates:
 *  - Personal identity (`individual_user`)
 *  - Business workspace roles (scoped per active organization membership)
 *  - Platform administration authority (`super_admin` / `platform_admin`, e.g., on `bizbox-platform`)
 *
 * Never trusts client-supplied roles or localStorage. Never falls back to DEMO identities.
 */

export type JwtAalLevel = 'aal1' | 'aal2';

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
  display_name: string | null;
  scope: string | null;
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
  isPlatformAdmin: boolean;
  platformOrgSlug: string | null;
  requiresMfaForAdmin: boolean;
  mfaSatisfied: boolean;
  permissions: string[];
  source: 'supabase_authoritative' | 'supabase_auth_only_no_service_key';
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
const MFA_REQUIRED_ROLE_CODES = new Set(['super_admin', 'platform_admin', 'finance_admin']);

/**
 * Decodes JWT payload claims ONLY AFTER the token has been verified by Supabase Auth `/auth/v1/user`.
 * Never use this function standalone for authentication.
 */
export function parseVerifiedJwtClaims(accessToken: string): { aal: JwtAalLevel; amr: string[] } {
  const parts = String(accessToken || '').split('.');
  if (parts.length !== 3) return { aal: 'aal1', amr: [] };
  try {
    const raw = Buffer.from(parts[1], 'base64url').toString('utf8');
    const parsed = JSON.parse(raw) as {
      aal?: unknown;
      amr?: Array<string | { method?: string }>;
    };
    const aal: JwtAalLevel = parsed.aal === 'aal2' ? 'aal2' : 'aal1';
    const amr = Array.isArray(parsed.amr)
      ? parsed.amr
          .map((item) => (typeof item === 'string' ? item : item?.method || ''))
          .filter(Boolean)
      : [];
    return { aal, amr };
  } catch {
    return { aal: 'aal1', amr: [] };
  }
}

async function fetchJsonSafe<T>(
  url: string,
  headers: Record<string, string>,
  timeoutMs = 5000
): Promise<{ ok: boolean; status: number; data: T | null }> {
  try {
    const resp = await getFetch()(url, {
      method: 'GET',
      headers,
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!resp.ok) return { ok: false, status: resp.status, data: null };
    const data = (await resp.json().catch(() => null)) as T | null;
    return { ok: true, status: resp.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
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

export async function resolveSupabaseIdentityFromToken(
  accessToken: string,
  env: NodeJS.ProcessEnv = process.env
): Promise<{ ok: boolean; status: number; identity?: ResolvedServerIdentity; error?: string }> {
  const token = (accessToken || '').trim();
  if (!token) return { ok: false, status: 401, error: 'MISSING_ACCESS_TOKEN' };

  const supabaseUrl = (env.SUPABASE_URL || env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (env.SUPABASE_ANON_KEY || env.VITE_SUPABASE_ANON_KEY || '').trim();
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

  if (!supabaseUrl || !anonKey) {
    return { ok: false, status: 503, error: 'SUPABASE_AUTH_NOT_CONFIGURED' };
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
    return {
      ok: false,
      status: authRes.status === 0 || authRes.status >= 500 ? 503 : 401,
      error: authRes.status === 0 ? 'SUPABASE_AUTH_UNREACHABLE' : `INVALID_OR_EXPIRED_TOKEN_${authRes.status}`,
    };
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
  // Prefer server-side service role (bypasses any restrictive embedded-join RLS gaps while strictly scoped to verified userId).
  // If service role is unset, fall back strictly to the caller's own RLS-enforced JWT.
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

  const profile = profileRes.ok && Array.isArray(profileRes.data) ? profileRes.data[0] ?? null : null;
  const rawMemberships = memRes.ok && Array.isArray(memRes.data) ? memRes.data : [];

  // Two-step safe join for organizations & roles (immune to FK embed naming mismatches!)
  const orgIds = Array.from(new Set(rawMemberships.map((m) => m.org_id).filter(Boolean)));
  const roleCodes = Array.from(new Set(rawMemberships.map((m) => m.role_code).filter(Boolean)));

  const [orgsRes, rolesRes] = await Promise.all([
    orgIds.length > 0
      ? fetchJsonSafe<ResolvedOrgSummary[]>(
          `${supabaseUrl}/rest/v1/v14_organizations?select=id,slug,legal_name,trading_name,tax_id,country_code,org_type,verification_status,default_currency&id=in.(${orgIds.map(encodeURIComponent).join(',')})`,
          restHeaders
        )
      : Promise.resolve({ ok: true, status: 200, data: [] as ResolvedOrgSummary[] }),
    roleCodes.length > 0
      ? fetchJsonSafe<Array<{ code: string; display_name?: string | null; name?: string | null; scope?: string | null; permissions?: unknown }>>(
          `${supabaseUrl}/rest/v1/v14_roles?select=code,display_name,scope,permissions&code=in.(${roleCodes.map(encodeURIComponent).join(',')})`,
          restHeaders
        )
      : Promise.resolve({ ok: true, status: 200, data: [] as Array<{ code: string; display_name?: string | null; name?: string | null; scope?: string | null; permissions?: unknown }> }),
  ]);

  const orgMap = new Map<string, ResolvedOrgSummary>();
  if (orgsRes.ok && Array.isArray(orgsRes.data)) {
    for (const o of orgsRes.data) orgMap.set(o.id, o);
  }
  const roleMap = new Map<string, ResolvedRoleInfo>();
  if (rolesRes.ok && Array.isArray(rolesRes.data)) {
    for (const r of rolesRes.data) {
      roleMap.set(r.code, {
        code: r.code,
        display_name: r.display_name ?? r.name ?? null,
        scope: r.scope ?? null,
        permissions: normalizePermissions(r.permissions),
      });
    }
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

  // Determine authoritative platform admin membership (e.g., TIM on `bizbox-platform`)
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

  const requiresMfaForAdmin =
    isPlatformAdmin ||
    memberships.some((m) => m.status === 'active' && MFA_REQUIRED_ROLE_CODES.has(m.role_code));

  // MFA is satisfied ONLY when the verified JWT itself contains aal === 'aal2'
  const mfaSatisfied = !requiresMfaForAdmin || aal === 'aal2';

  const permSet = new Set<string>();
  for (const m of memberships) {
    if (m.role?.permissions) {
      for (const p of m.role.permissions) permSet.add(p);
    }
  }
  if (isPlatformAdmin) permSet.add('*');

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
      isPlatformAdmin,
      platformOrgSlug: platformMembership?.organization?.slug ?? (isPlatformAdmin ? 'bizbox-platform' : null),
      requiresMfaForAdmin,
      mfaSatisfied,
      permissions: Array.from(permSet),
      source: serviceKey ? 'supabase_authoritative' : 'supabase_auth_only_no_service_key',
    },
  };
}
