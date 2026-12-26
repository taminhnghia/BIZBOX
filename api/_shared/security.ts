import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import { resolveRuntimeMode, type RuntimeEnvironmentMode } from './env.js';
import { verifySupabaseAccessToken } from './supabaseAdapter.js';

/**
 * BIZBOX 360 V12.0 — Server-Side Security, RBAC, Tenant Isolation,
 * Rate Limiting, Persistent Idempotency Interface & Audit Logs (Phases 181–190).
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
  role: ServerRole;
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

/**
 * Create a signed HMAC-SHA256 bearer token (used in server tests & future Auth issuance).
 */
export function signSessionToken(payload: { actorId: string; orgId: string; role: ServerRole; expSeconds?: number }): string {
  const body = {
    actorId: payload.actorId,
    orgId: payload.orgId,
    role: payload.role,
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
      exp?: number;
    };
    if (!parsed.actorId || !parsed.orgId || !parsed.role) return null;
    if (typeof parsed.exp !== 'number' || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    return {
      authenticated: true,
      actorId: parsed.actorId,
      orgId: parsed.orgId,
      role: parsed.role,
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

function mapAppRoleToServerRole(appRole?: string | null): ServerRole {
  if (!appRole) return 'viewer';
  if (VALID_SERVER_ROLES.has(appRole as ServerRole)) return appRole as ServerRole;
  if (appRole === 'super_admin') return 'platform_admin';
  if (appRole === 'business_owner') return 'org_admin';
  if (appRole === 'procurement_employee' || appRole === 'business_buyer') return 'buyer';
  if (appRole === 'supplier' || appRole === 'manufacturer' || appRole === 'distributor') return 'seller';
  return 'viewer';
}

/**
 * Verifies either an HMAC-signed internal session token or a real Supabase Auth Bearer JWT
 * against Supabase /auth/v1/user. Never trusts client-supplied orgId or role headers outside DEMO_MODE.
 */
export async function resolveRequestSessionAsync(req: IncomingMessage): Promise<AuthSession | null> {
  const mode = getAppMode();
  const authHeader = String(req.headers.authorization || '').trim();
  if (authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    const hmacSession = verifySessionToken(token);
    if (hmacSession) return hmacSession;

    const verified = await verifySupabaseAccessToken(token);
    if (!verified.ok || !verified.user) return null;
    return {
      authenticated: true,
      actorId: verified.user.id,
      orgId: `user:${verified.user.id}`,
      role: mapAppRoleToServerRole(verified.user.appRole),
      mode,
      demoRolePreviewIgnored: true,
    };
  }
  if (mode === 'DEMO_MODE') {
    return resolveRequestSession(req);
  }
  return null;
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
  reason?: string;
} {
  if (!session) {
    return { allowed: false, status: 401, reason: 'Authentication required.' };
  }
  if (targetOrgId && session.orgId !== targetOrgId && session.role !== 'platform_admin') {
    return { allowed: false, status: 403, reason: 'Tenant isolation violation: cross-organization access denied.' };
  }
  const perms = ROLE_PERMISSIONS[session.role] || new Set();
  if (perms.has('*') || perms.has(permission)) {
    return { allowed: true, status: 200 };
  }
  return { allowed: false, status: 403, reason: `Role "${session.role}" lacks permission "${permission}".` };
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
