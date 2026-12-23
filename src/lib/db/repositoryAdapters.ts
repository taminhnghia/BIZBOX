/**
 * BIZBOX 360 V11.0 — Repository Adapter Layer (Phases 151–155)
 * Clean abstraction allowing seamless switch between zero-credential DEMO_MODE
 * (`LocalDemoRepositoryAdapter`) and server-backed Supabase PostgreSQL (`SupabasePostgresAdapter`).
 * Never exposes service-role keys in browser code.
 */
import { dbAdapter } from './adapter';

export type RepositoryEngine = 'LocalDemoRepositoryAdapter' | 'SupabasePostgresAdapter';

export interface TenantScopedContext {
  orgId: string;
  actorId: string;
  role: string;
}

export interface RepositoryResult<T> {
  ok: boolean;
  data?: T;
  engine: RepositoryEngine;
  simulated: boolean;
  error?: string;
}

export interface BizboxRepositoryAdapter {
  readonly engine: RepositoryEngine;
  readonly isLiveDatabase: boolean;
  readTenantRecord<T>(ctx: TenantScopedContext, collection: string, key: string, fallback: T): Promise<RepositoryResult<T>>;
  writeTenantRecord<T>(ctx: TenantScopedContext, collection: string, key: string, value: T): Promise<RepositoryResult<boolean>>;
  healthCheck(): { ok: boolean; engine: RepositoryEngine; connected: boolean; note: string };
}

function tenantKey(orgId: string, collection: string, key: string): string {
  const safeOrg = orgId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
  const safeCol = collection.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
  const safeKey = key.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  return `tenant_${safeOrg}_${safeCol}_${safeKey}`;
}

export class LocalDemoRepositoryAdapter implements BizboxRepositoryAdapter {
  readonly engine: RepositoryEngine = 'LocalDemoRepositoryAdapter';
  readonly isLiveDatabase = false;

  async readTenantRecord<T>(
    ctx: TenantScopedContext,
    collection: string,
    key: string,
    fallback: T
  ): Promise<RepositoryResult<T>> {
    if (!ctx.orgId.trim()) {
      return { ok: false, engine: this.engine, simulated: true, error: 'Thiếu orgId (tenant isolation).' };
    }
    const scopedKey = tenantKey(ctx.orgId, collection, key);
    const data = dbAdapter.get<T>(scopedKey, fallback);
    return { ok: true, data, engine: this.engine, simulated: true };
  }

  async writeTenantRecord<T>(
    ctx: TenantScopedContext,
    collection: string,
    key: string,
    value: T
  ): Promise<RepositoryResult<boolean>> {
    if (!ctx.orgId.trim()) {
      return { ok: false, engine: this.engine, simulated: true, error: 'Thiếu orgId (tenant isolation).' };
    }
    const scopedKey = tenantKey(ctx.orgId, collection, key);
    const ok = dbAdapter.set<T>(scopedKey, value);
    return {
      ok,
      data: ok,
      engine: this.engine,
      simulated: true,
      error: ok ? undefined : 'Không thể ghi localStorage (có thể đầy bộ nhớ trình duyệt).',
    };
  }

  healthCheck() {
    return {
      ok: true,
      engine: this.engine,
      connected: false,
      note: 'DEMO_MODE hoạt động hoàn toàn không cần database credentials; dữ liệu cô lập theo orgId trên trình duyệt.',
    };
  }
}

export class SupabasePostgresAdapter implements BizboxRepositoryAdapter {
  readonly engine: RepositoryEngine = 'SupabasePostgresAdapter';
  readonly isLiveDatabase = false; // Remains false until verified server credentials & RLS checks pass

  constructor(private readonly endpointUrl?: string) {}

  private ensureServerConfigured(): string | null {
    if (!this.endpointUrl) {
      return 'Supabase/PostgreSQL chưa được cấu hình (thiếu SUPABASE_URL / DATABASE_URL ở phía server).';
    }
    return null;
  }

  async readTenantRecord<T>(
    _ctx: TenantScopedContext,
    _collection: string,
    _key: string,
    _fallback: T
  ): Promise<RepositoryResult<T>> {
    const err = this.ensureServerConfigured();
    return {
      ok: false,
      engine: this.engine,
      simulated: false,
      error: err || 'Truy vấn trực tiếp Supabase bị khóa phía trình duyệt — phải đi qua API server có xác thực JWT & RLS.',
    };
  }

  async writeTenantRecord<T>(
    _ctx: TenantScopedContext,
    _collection: string,
    _key: string,
    _value: T
  ): Promise<RepositoryResult<boolean>> {
    const err = this.ensureServerConfigured();
    return {
      ok: false,
      engine: this.engine,
      simulated: false,
      error: err || 'Ghi trực tiếp Supabase bị khóa phía trình duyệt — phải đi qua API server có xác thực JWT & RLS.',
    };
  }

  healthCheck() {
    return {
      ok: false,
      engine: this.engine,
      connected: false,
      note: 'Adapter PostgreSQL/Supabase đã sẵn sàng schema SQL & RLS (supabase/migrations/20261223_bizbox_v11_schema.sql) nhưng đang tắt trong DEMO_MODE.',
    };
  }
}

export function createActiveRepositoryAdapter(): BizboxRepositoryAdapter {
  const mode = typeof import.meta !== 'undefined' && import.meta.env?.VITE_APP_MODE === 'CONNECTED_MODE'
    ? 'CONNECTED_MODE'
    : 'DEMO_MODE';
  if (mode === 'CONNECTED_MODE' && typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) {
    return new SupabasePostgresAdapter(String(import.meta.env.VITE_SUPABASE_URL));
  }
  return new LocalDemoRepositoryAdapter();
}
