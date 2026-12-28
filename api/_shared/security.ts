import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { resolveRuntimeMode, type RuntimeEnvironmentMode } from './env.js';
import {
  resolveSupabaseIdentityFromToken,
  type JwtAalLevel,
  type ResolvedActiveMembership,
  type ResolvedServerIdentity,
} from './identityResolver.js';

/**
 * BIZBOX 360 V22.3.1 — Server-Side Security, Authoritative RBAC, Tenant Isolation,
 * AAL2 MFA Enforcement, Rate Limiting, Persistent Idempotency Interface & Audit Logs.
 */

export type ServerRole =
  | 'platform_admin'
  | 'data_steward'
  | 'org_admin'
  | 'buyer'
  | 'seller'
  | 'auditor'
  | 'viewer';

export interface AuthSession {
  authenticated: boolean;
  actorId: string;
  orgId: string;
  orgSlug?: string | null;
  role: ServerRole;
  roleCode?: string;
  isPlatformAdmin?: boolean;
  memberships?: ResolvedActiveMembership[];
  aal?: JwtAalLevel;
  mfaEnrolled?: boolean;
  mfaRequired?: boolean;
  mfaSatisfied?: boolean;
  permissions?: string[];
  identity?: ResolvedServerIdentity;
  mode: RuntimeEnvironmentMode;
  demoRolePreviewIgnored: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  orgId: string;
  actorId: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId?: string;
  outcome: 'allowed' | 'denied' | 'error' | 'simulated';
  detail?: string;
}

// Ephemeral fallback signing secret if env var is unset (never hardcoded)
const EPHEMERAL_SIGNING_SECRET = crypto.randomBytes(32);

function getSigningSecret(): Buffer {
  const envKey = (process.env.SESSION_SIGNING_KEY || '').trim();
  return envKey ? Buffer.from(envKey, 'utf8') : EPHEMERAL_SIGNING_SECRET;
}

export function getAppMode(): RuntimeEnvironmentMode {
  return resolveRuntimeMode().mode;
}

export function isDemoActionAllowed(mode: RuntimeEnvironmentMode = getAppMode()): boolean {
  return mode === 'DEMO_MODE';
}

/**
 * Create a signed HMAC-SHA256 bearer token (used in server tests & future Auth issuance).
 */
export function signSessionToken(payload: {
  actorId: string;
  orgId: string;
  role: ServerRole;
  aal?: JwtAalLevel;
  expSeconds?: number;
}): string {
  const body = {
    actorId: payload.actorId,
    orgId: payload.orgId,
    role: payload.role,
    aal: payload.aal ?? 'aal1',
    exp: Math.floor(Date.now() / 1000) + (payload.expSeconds ?? 3600),
  };
  const encoded = Buffer.from(JSON.stringify(body), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): AuthSession | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expected = crypto.createHmac('sha256', getSigningSecret()).update(encoded).digest('base64url');
  const a = Buffer.from(sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      actorId?: string;
      orgId?: string;
      role?: ServerRole;
      aal?: JwtAalLevel;
      exp?: number;
    };
    if (!parsed.actorId || !parsed.orgId || !parsed.role) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    const aal: JwtAalLevel = parsed.aal === 'aal2' ? 'aal2' : 'aal1';
    const isPlatformAdmin = parsed.role === 'platform_admin';
    return {
      authenticated: true,
      actorId: parsed.actorId,
      orgId: parsed.orgId,
      role: parsed.role,
      roleCode: parsed.role,
      isPlatformAdmin,
      aal,
      mfaEnrolled: aal === 'aal2',
      mfaRequired: isPlatformAdmin,
      mfaSatisfied: !isPlatformAdmin || aal === 'aal2',
      mode: getAppMode(),
      demoRolePreviewIgnored: true,
    };
  } catch {
    return null;
  }
}

export function resolveRequestSession(req: IncomingMessage): AuthSession | null {
  const mode = getAppMode();
  const authHeader = String(req.headers.authorization || '').trim();
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    return verifySessionToken(token);
  }
  // Never fall back to demo visitor in CONNECTED_STAGING or PRODUCTION_MODE
  if (mode === 'DEMO_MODE') {
    const demoOrg = String(req.headers['x-bizbox-org-id'] || 'org-demo-default')
      .replace(/[^a-zA-Z0-9_-]/g, '')
      .slice(0, 64) || 'org-demo-default';
    return {
      authenticated: false,
      actorId: 'demo-visitor',
      orgId: demoOrg,
      role: 'viewer',
      roleCode: 'public_visitor',
      isPlatformAdmin: false,
      aal: 'aal1',
      mfaRequired: false,
      mfaSatisfied: true,
      mode: 'DEMO_MODE',
      demoRolePreviewIgnored: Boolean(req.headers['x-bizbox-demo-role']),
    };
  }
  return null;
}

const VALID_SERVER_ROLES = new Set<ServerRole>([
  'platform_admin',
  'data_steward',
  'org_admin',
  'buyer',
  'seller',
  'auditor',
  'viewer',
]);

export function mapAppRoleToServerRole(appRole?: string | null): ServerRole {
  if (!appRole) return 'viewer';
  if (VALID_SERVER_ROLES.has(appRole as ServerRole)) return appRole as ServerRole;
  if (appRole === 'super_admin' || appRole === 'platform_admin') return 'platform_admin';
  if (appRole === 'finance_admin' || appRole === 'finance_checker' || appRole === 'moderator') return 'data_steward';
  if (appRole === 'business_owner' || appRole === 'org_admin') return 'org_admin';
  if (appRole === 'procurement_employee' || appRole === 'business_buyer') return 'buyer';
  if (
    appRole === 'supplier' ||
    appRole === 'manufacturer' ||
    appRole === 'distributor' ||
    appRole === 'service_provider' ||
    appRole === 'property_owner' ||
    appRole === 'broker'
  ) {
    return 'seller';
  }
  return 'viewer';
}

export interface SessionResolutionResult {
  ok: boolean;
  session: AuthSession | null;
  status: number;
  code?: string;
  error?: string;
  failingStep?: string;
  diagnostics?: Record<string, unknown>;
}

/**
 * Verifies either an HMAC-signed internal session token or a real Supabase Auth Bearer JWT
 * against Supabase /auth/v1/user AND hydrates authoritative memberships/roles from:
 * v14_user_profiles, v14_organizations, v14_organization_memberships, and v14_roles.
 *
 * Strictly distinguishes HTTP 401 (unauthenticated/expired) from HTTP 503
 * (authorization data could not be verified — fail closed, never downgrade to individual_user).
 */
export async function resolveRequestSessionResultAsync(req: IncomingMessage): Promise<SessionResolutionResult> {
  const mode = getAppMode();
  const authHeader = String(req.headers.authorization || '').trim();
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const hmacSession = verifySessionToken(token);
    if (hmacSession) {
      return { ok: true, session: hmacSession, status: 200 };
    }

    const resolved = await resolveSupabaseIdentityFromToken(token);
    if (!resolved.ok || !resolved.identity) {
      return {
        ok: false,
        session: null,
        status: resolved.status || 401,
        code: resolved.code || 'AUTH_VERIFICATION_FAILED',
        error: resolved.error || 'Unable to verify session.',
        failingStep: resolved.failingStep,
        diagnostics: resolved.diagnostics ? { ...resolved.diagnostics } : undefined,
      };
    }
    const id = resolved.identity;

    // Optional workspace selection header is strictly validated against verified active memberships
    const requestedOrgId = String(req.headers['x-bizbox-org-id'] || '').trim();
    const activeMembership =
      (requestedOrgId ? id.memberships.find((m) => m.org_id === requestedOrgId && m.status === 'active') : null) ||
      id.memberships.find((m) => m.status === 'active' && m.organization?.slug === 'bizbox-platform') ||
      id.memberships.find((m) => m.status === 'active') ||
      null;

    const serverRole: ServerRole = id.isPlatformAdmin
      ? 'platform_admin'
      : mapAppRoleToServerRole(activeMembership?.role_code || id.effectiveRoleCode);

    return {
      ok: true,
      status: 200,
      session: {
        authenticated: true,
        actorId: id.userId,
        orgId: activeMembership?.org_id || `user:${id.userId}`,
        orgSlug: activeMembership?.organization?.slug ?? id.platformOrgSlug ?? null,
        role: serverRole,
        roleCode: id.isPlatformAdmin ? id.effectiveRoleCode : activeMembership?.role_code || id.effectiveRoleCode,
        isPlatformAdmin: id.isPlatformAdmin,
        memberships: id.memberships,
        aal: id.aal,
        mfaEnrolled: id.mfaEnrolled,
        mfaRequired: id.requiresMfaForAdmin,
        mfaSatisfied: id.mfaSatisfied,
        permissions: id.permissions,
        identity: id,
        mode,
        demoRolePreviewIgnored: true,
      },
    };
  }
  if (mode === 'DEMO_MODE') {
    const demoSession = resolveRequestSession(req);
    return demoSession
      ? { ok: true, session: demoSession, status: 200 }
      : { ok: false, session: null, status: 401, code: 'AUTH_REQUIRED', error: 'Authentication required.' };
  }
  return { ok: false, session: null, status: 401, code: 'AUTH_REQUIRED', error: 'Valid authenticated session is required.' };
}

export async function resolveRequestSessionAsync(req: IncomingMessage): Promise<AuthSession | null> {
  const res = await resolveRequestSessionResultAsync(req);
  return res.ok ? res.session : null;
}

const ROLE_PERMISSIONS: Record<ServerRole, Set<string>> = {
  platform_admin: new Set(['*']),
  data_steward: new Set(['audit:read', 'catalog:read', 'catalog:write', 'matching:run', 'verification:review']),
  org_admin: new Set(['org:read', 'org:write', 'order:create', 'audit:read', 'catalog:read', 'matching:run']),
  buyer: new Set(['org:read', 'order:create', 'catalog:read', 'matching:run']),
  seller: new Set(['org:read', 'catalog:read', 'catalog:write', 'matching:run']),
  auditor: new Set(['org:read', 'audit:read', 'catalog:read']),
  viewer: new Set(['catalog:read', 'matching:run']),
};

export function authorizeAction(session: AuthSession | null, permission: string, targetOrgId?: string): {
  allowed: boolean;
  status: number;
  code?: string;
  reason?: string;
} {
  if (!session) {
    return { allowed: false, status: 401, code: 'AUTH_REQUIRED', reason: 'Authentication required.' };
  }
  if (targetOrgId && session.orgId !== targetOrgId && session.role !== 'platform_admin') {
    return {
      allowed: false,
      status: 403,
      code: 'TENANT_ISOLATION_DENIED',
      reason: 'Tenant isolation violation: cross-organization access denied.',
    };
  }
  const perms = ROLE_PERMISSIONS[session.role] || new Set();
  if (perms.has('*') || perms.has(permission)) {
    return { allowed: true, status: 200 };
  }
  return {
    allowed: false,
    status: 403,
    code: 'FORBIDDEN_ROLE',
    reason: `Role "${session.role}" lacks permission "${permission}".`,
  };
}

/**
 * Enforces BOTH platform/steward authorization AND real verified MFA (JWT aal === 'aal2')
 * for privileged administrative actions outside DEMO_MODE.
 */
export function authorizeAdminWithMfa(
  session: AuthSession | null,
  permission: string,
  options: { requireAal2?: boolean } = {}
): { allowed: boolean; status: number; code?: string; reason?: string } {
  const base = authorizeAction(session, permission);
  if (!base.allowed) return base;
  if (!session || session.mode === 'DEMO_MODE') return base;
  const requireAal2 = options.requireAal2 ?? true;
  if (requireAal2 && session.mfaRequired !== false && session.aal !== 'aal2') {
    return {
      allowed: false,
      status: 403,
      code: 'MFA_AAL2_REQUIRED',
      reason: 'Multi-factor authentication (AAL2) verification is required for this administrative action.',
    };
  }
  return { allowed: true, status: 200 };
}

// Sliding-window rate limiter
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

export function checkRateLimit(key: string, maxPerMinute?: number): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const limit = maxPerMinute ?? Math.max(20, Math.min(600, Number(process.env.API_RATE_LIMIT_PER_MINUTE) || 120));
  const now = Date.now();
  const existing = rateBuckets.get(key);
  if (!existing || now > existing.resetAt) {
    const resetAt = now + 60_000;
    rateBuckets.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: limit - 1, resetAt };
  }
  existing.count += 1;
  return {
    allowed: existing.count <= limit,
    remaining: Math.max(0, limit - existing.count),
    resetAt: existing.resetAt,
  };
}

// Persistent Idempotency Store interface
export interface IdempotencyRecord {
  orgId: string;
  fingerprint: string;
  status: number;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface IdempotencyStore {
  readonly durability: 'in_memory_demo' | 'postgres_durable';
  get(key: string, orgId: string): Promise<IdempotencyRecord | null>;
  set(key: string, record: IdempotencyRecord): Promise<void>;
}

export class InMemoryIdempotencyStore implements IdempotencyStore {
  readonly durability = 'in_memory_demo' as const;
  private readonly store = new Map<string, IdempotencyRecord>();

  async get(key: string, orgId: string): Promise<IdempotencyRecord | null> {
    const rec = this.store.get(`${orgId}::${key}`);
    return rec ?? null;
  }

  async set(key: string, record: IdempotencyRecord): Promise<void> {
    if (this.store.size > 5000) {
      const oldestKey = this.store.keys().next().value;
      if (oldestKey) this.store.delete(oldestKey);
    }
    this.store.set(`${record.orgId}::${key}`, record);
  }
}

export const sharedIdempotencyStore = new InMemoryIdempotencyStore();

// Structured in-memory Audit Log ring buffer (never logs secrets or raw PII)
const auditBuffer: AuditLogEntry[] = [];

export function recordServerAudit(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): AuditLogEntry {
  const full: AuditLogEntry = {
    id: `aud-${crypto.randomUUID()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  auditBuffer.unshift(full);
  if (auditBuffer.length > 200) auditBuffer.pop();
  return full;
}

export function getServerAuditLogs(orgId?: string, isAdmin: boolean = false): AuditLogEntry[] {
  if (isAdmin) return auditBuffer.slice(0, 100);
  if (!orgId) return [];
  return auditBuffer.filter((e) => e.orgId === orgId).slice(0, 100);
}

export function applySecurityHeaders(res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
}

export function getClientIp(req: IncomingMessage): string {
  const forwarded = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return forwarded || req.socket?.remoteAddress || 'local';
}
