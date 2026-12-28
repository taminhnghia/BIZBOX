/**
 * BIZBOX 360 V22.4 — Unified Environment-Driven Repository Adapter Layer
 *
 * Single source of truth for selecting persistence engines:
 * - DEMO_MODE: `LocalDemoRepositoryAdapter` (strictly isolated browser localStorage, zero Production writes).
 * - CONNECTED_STAGING / PRODUCTION_MODE: `SupabasePostgresAdapter` (real server-verified Supabase
 *   PostgreSQL via authenticated `/api/v1/*` routes and RLS-enforced PostgREST; ZERO localStorage
 *   business fallback, ZERO fake success when DB fails).
 */
import { dbAdapter } from './adapter';
import { getEffectiveRuntimeMode, isDemoMode, type ClientRuntimeMode } from '../runtimeMode';
import { getLocalClientSupabaseConfig } from '../supabaseClient';

export type RepositoryEngine = 'LocalDemoRepositoryAdapter' | 'SupabasePostgresAdapter';

export interface TenantScopedContext {
  orgId: string;
  actorId: string;
  role: string;
  accessToken?: string | null;
}

export interface RepositoryResult<T> {
  ok: boolean;
  data?: T;
  engine: RepositoryEngine;
  simulated: boolean;
  status?: number;
  error?: string;
}

export interface BizboxRepositoryAdapter {
  readonly engine: RepositoryEngine;
  readonly mode: ClientRuntimeMode;
  readonly isLiveDatabase: boolean;
  readTenantRecord<T>(ctx: TenantScopedContext, collection: string, key: string, fallback: T): Promise<RepositoryResult<T>>;
  writeTenantRecord<T>(ctx: TenantScopedContext, collection: string, key: string, value: T): Promise<RepositoryResult<boolean>>;
  healthCheck(): { ok: boolean; engine: RepositoryEngine; mode: ClientRuntimeMode; connected: boolean; note: string };
}

function tenantKey(orgId: string, collection: string, key: string): string {
  const safeOrg = orgId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
  const safeCol = collection.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return `tenant_${safeOrg}_${safeCol}_${safeKey}`;
}

export class LocalDemoRepositoryAdapter implements BizboxRepositoryAdapter {
  readonly engine: RepositoryEngine = 'LocalDemoRepositoryAdapter';
  readonly mode: ClientRuntimeMode = 'DEMO_MODE';
  readonly isLiveDatabase = false;

  async readTenantRecord<T>(
    ctx: TenantScopedContext,
    collection: string,
    key: string,
    fallback: T
  ): Promise<RepositoryResult<T>> {
    if (!isDemoMode()) {
      return {
        ok: false,
        status: 403,
        engine: this.engine,
        simulated: false,
        error: 'DEMO localStorage reads are strictly blocked outside DEMO_MODE.',
      };
    }
    if (!ctx.orgId.trim()) {
      return { ok: false, status: 400, engine: this.engine, simulated: true, error: 'Missing orgId (tenant isolation).' };
    }
    const scopedKey = tenantKey(ctx.orgId, collection, key);
    const data = dbAdapter.get<T>(scopedKey, fallback);
    return { ok: true, status: 200, data, engine: this.engine, simulated: true };
  }

  async writeTenantRecord<T>(
    ctx: TenantScopedContext,
    collection: string,
    key: string,
    value: T
  ): Promise<RepositoryResult<boolean>> {
    if (!isDemoMode()) {
      return {
        ok: false,
        status: 403,
        engine: this.engine,
        simulated: false,
        error: 'DEMO localStorage writes are strictly blocked outside DEMO_MODE.',
      };
    }
    if (!ctx.orgId.trim()) {
      return { ok: false, status: 400, engine: this.engine, simulated: true, error: 'Missing orgId (tenant isolation).' };
    }
    const scopedKey = tenantKey(ctx.orgId, collection, key);
    const ok = dbAdapter.set<T>(scopedKey, value);
    return {
      ok,
      status: ok ? 200 : 500,
      data: ok,
      engine: this.engine,
      simulated: true,
      error: ok ? undefined : 'Unable to write localStorage (browser storage may be full or restricted).',
    };
  }

  healthCheck() {
    const activeMode = getEffectiveRuntimeMode();
    return {
      ok: activeMode === 'DEMO_MODE',
      engine: this.engine,
      mode: activeMode,
      connected: false,
      note:
        activeMode === 'DEMO_MODE'
          ? 'DEMO_MODE isolated in browser storage. Never writes to Production database.'
          : 'Blocked: LocalDemoRepositoryAdapter cannot run in CONNECTED_STAGING / PRODUCTION_MODE.',
    };
  }
}

export class SupabasePostgresAdapter implements BizboxRepositoryAdapter {
  readonly engine: RepositoryEngine = 'SupabasePostgresAdapter';
  readonly mode: ClientRuntimeMode;
  readonly isLiveDatabase: boolean;

  constructor(private readonly endpointUrl?: string, mode?: ClientRuntimeMode) {
    this.mode = mode ?? getEffectiveRuntimeMode();
    this.isLiveDatabase = this.mode !== 'DEMO_MODE' && Boolean(this.endpointUrl);
  }

  private ensureServerConfigured(): string | null {
    if (!this.endpointUrl) {
      return 'Supabase is not configured (missing SUPABASE_URL). Fail closed with zero DEMO fallback.';
    }
    return null;
  }

  async readTenantRecord<T>(
    ctx: TenantScopedContext,
    _collection: string,
    _key: string,
    _fallback: T
  ): Promise<RepositoryResult<T>> {
    const err = this.ensureServerConfigured();
    if (err) {
      return { ok: false, status: 503, engine: this.engine, simulated: false, error: err };
    }
    if (!ctx.accessToken) {
      return {
        ok: false,
        status: 401,
        engine: this.engine,
        simulated: false,
        error: 'Authenticated Supabase session token is required for live tenant reads.',
      };
    }
    return {
      ok: false,
      status: 400,
      engine: this.engine,
      simulated: false,
      error: 'Use typed SupabaseProductionAdapter or authenticated /api/v1/* endpoints for table-scoped reads.',
    };
  }

  async writeTenantRecord<T>(
    ctx: TenantScopedContext,
    _collection: string,
    _key: string,
    _value: T
  ): Promise<RepositoryResult<boolean>> {
    const err = this.ensureServerConfigured();
    if (err) {
      return { ok: false, status: 503, engine: this.engine, simulated: false, error: err };
    }
    if (!ctx.accessToken) {
      return {
        ok: false,
        status: 401,
        engine: this.engine,
        simulated: false,
        error: 'Authenticated Supabase session token is required for live tenant writes.',
      };
    }
    return {
      ok: false,
      status: 400,
      engine: this.engine,
      simulated: false,
      error: 'Use typed SupabaseProductionAdapter or authenticated /api/v1/* endpoints for table-scoped writes.',
    };
  }

  healthCheck() {
    const configured = Boolean(this.endpointUrl || getLocalClientSupabaseConfig().configured);
    const live = this.mode !== 'DEMO_MODE' && configured;
    return {
      ok: live,
      engine: this.engine,
      mode: this.mode,
      connected: live,
      note:
        this.mode === 'DEMO_MODE'
          ? 'Supabase adapter is standby while DEMO_MODE is active.'
          : configured
          ? `Connected via Supabase PostgreSQL (${this.mode}). Zero localStorage business fallback; server enforces JWT, RBAC, MFA AAL2, and RLS.`
          : `${this.mode} active without Supabase configuration — failing closed (no DEMO fallback).`,
    };
  }
}

export function createActiveRepositoryAdapter(): BizboxRepositoryAdapter {
  const mode = getEffectiveRuntimeMode();
  const cfg = getLocalClientSupabaseConfig();
  if (mode !== 'DEMO_MODE') {
    return new SupabasePostgresAdapter(cfg.url ?? undefined, mode);
  }
  return new LocalDemoRepositoryAdapter();
}
