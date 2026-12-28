/**
 * BIZBOX V22.2 — Real Asynchronous Database Health & Schema Readiness Probe
 *
 * Strictly distinguishes:
 *  - databaseConfigured (environment variables exist)
 *  - databaseConnected (actual live round-trip query to PostgreSQL/Supabase succeeded)
 *  - schemaReady (required V14 + V22.0 + V22.1 tables/views/RPCs responded OK)
 *
 * Serverless-safe for Vercel: uses Supabase PostgREST HTTPS with strict AbortSignal
 * timeout (no leaked pg pools) and never exposes secrets, URLs with credentials, or
 * stack traces in responses.
 */

export type DatabaseHealthStatus =
  | 'connected'
  | 'degraded_schema'
  | 'unreachable'
  | 'timeout'
  | 'not_configured';

export interface DatabaseSchemaChecks {
  selectOne: boolean;
  v14Organizations: boolean;
  v22PublicDirectory: boolean;
  v22ImportBatches: boolean;
  v22_1SearchRpc: boolean;
}

export interface DatabaseHealthProbeResult {
  databaseConfigured: boolean;
  databaseConnected: boolean;
  schemaReady: boolean;
  status: DatabaseHealthStatus;
  latencyMs: number | null;
  probeMethod:
    | 'supabase_rpc_select_one'
    | 'supabase_rest_schema_probe'
    | 'postgres_url_configured_no_pg_driver'
    | 'none';
  checks: DatabaseSchemaChecks;
  errorCode: string | null;
  checkedAt: string;
}

type FetchFn = typeof fetch;
let fetchOverride: FetchFn | null = null;
let cachedProbe: { at: number; key: string; result: DatabaseHealthProbeResult } | null = null;
const CACHE_TTL_MS = 5000;

export function setDbHealthFetchForTests(fn: FetchFn | null) {
  fetchOverride = fn;
  cachedProbe = null;
}

export function clearDbHealthCache() {
  cachedProbe = null;
}

function getFetch(): FetchFn {
  return fetchOverride ?? globalThis.fetch;
}

function emptyChecks(): DatabaseSchemaChecks {
  return {
    selectOne: false,
    v14Organizations: false,
    v22PublicDirectory: false,
    v22ImportBatches: false,
    v22_1SearchRpc: false,
  };
}

function sanitizeErrorCode(err: unknown): { status: 'timeout' | 'unreachable'; code: string } {
  if (err instanceof Error) {
    if (err.name === 'TimeoutError' || err.name === 'AbortError' || /timeout|abort/i.test(err.message)) {
      return { status: 'timeout', code: 'DB_PROBE_TIMEOUT' };
    }
  }
  return { status: 'unreachable', code: 'DB_PROBE_NETWORK_ERROR' };
}

async function safeProbe(
  url: string,
  headers: Record<string, string>,
  init: { method?: string; body?: unknown; timeoutMs?: number } = {}
): Promise<{ ok: boolean; status: number; json: unknown }> {
  const resp = await getFetch()(url, {
    method: init.method || 'GET',
    headers,
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
    signal: AbortSignal.timeout(init.timeoutMs ?? 4500),
  });
  let json: unknown = null;
  const text = await resp.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = null;
    }
  }
  return { ok: resp.ok, status: resp.status, json };
}

export async function probeDatabaseHealth(options: {
  env?: NodeJS.ProcessEnv;
  bypassCache?: boolean;
  timeoutMs?: number;
} = {}): Promise<DatabaseHealthProbeResult> {
  const env = options.env ?? process.env;
  const timeoutMs = options.timeoutMs ?? 4500;
  const supabaseUrl = (env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const serviceKey = (env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  const hasRawPgUrl = Boolean((env.DATABASE_URL || env.STAGING_DATABASE_URL || '').trim());
  const databaseConfigured = Boolean((supabaseUrl && serviceKey) || hasRawPgUrl);
  const nowIso = new Date().toISOString();

  if (!supabaseUrl || !serviceKey) {
    return {
      databaseConfigured,
      databaseConnected: false,
      schemaReady: false,
      status: 'not_configured',
      latencyMs: null,
      probeMethod: hasRawPgUrl ? 'postgres_url_configured_no_pg_driver' : 'none',
      checks: emptyChecks(),
      errorCode: hasRawPgUrl ? 'SUPABASE_REST_KEY_REQUIRED_FOR_SERVERLESS_PROBE' : 'DATABASE_NOT_CONFIGURED',
      checkedAt: nowIso,
    };
  }

  const cacheKey = `${supabaseUrl}::${serviceKey.slice(0, 6)}`;
  if (
    !options.bypassCache &&
    !fetchOverride &&
    cachedProbe &&
    cachedProbe.key === cacheKey &&
    Date.now() - cachedProbe.at < CACHE_TTL_MS
  ) {
    return cachedProbe.result;
  }

  const headers: Record<string, string> = {
    apikey: serviceKey,
    Authorization: `Bearer ${serviceKey}`,
    'Content-Type': 'application/json',
  };

  const startedAt = Date.now();
  try {
    // 1. Prefer true SELECT 1 + schema check RPC if V22.2 migration is installed
    const rpcRes = await safeProbe(`${supabaseUrl}/rest/v1/rpc/v22_2_health_probe`, headers, {
      method: 'POST',
      body: {},
      timeoutMs,
    });

    if (rpcRes.ok && rpcRes.json && typeof rpcRes.json === 'object') {
      const data = rpcRes.json as Record<string, unknown>;
      const chkObj = (data.checks && typeof data.checks === 'object' ? data.checks : {}) as Record<string, unknown>;
      const checks: DatabaseSchemaChecks = {
        selectOne: data.selectOne === true || chkObj.selectOne === true,
        v14Organizations: Boolean(chkObj.v14Organizations),
        v22PublicDirectory: Boolean(chkObj.v22PublicDirectory),
        v22ImportBatches: Boolean(chkObj.v22ImportBatches),
        v22_1SearchRpc: Boolean(chkObj.v22_1SearchRpc),
      };
      const schemaReady =
        checks.v14Organizations &&
        checks.v22PublicDirectory &&
        checks.v22ImportBatches &&
        checks.v22_1SearchRpc;
      const result: DatabaseHealthProbeResult = {
        databaseConfigured: true,
        databaseConnected: checks.selectOne,
        schemaReady,
        status: !checks.selectOne ? 'unreachable' : schemaReady ? 'connected' : 'degraded_schema',
        latencyMs: Math.max(0, Date.now() - startedAt),
        probeMethod: 'supabase_rpc_select_one',
        checks,
        errorCode: schemaReady ? null : 'SCHEMA_MIGRATION_INCOMPLETE',
        checkedAt: new Date().toISOString(),
      };
      cachedProbe = { at: Date.now(), key: cacheKey, result };
      return result;
    }

    // Reject auth/permission errors immediately — do not mask 401/403 as missing RPC
    if (rpcRes.status === 401 || rpcRes.status === 403) {
      const result: DatabaseHealthProbeResult = {
        databaseConfigured: true,
        databaseConnected: false,
        schemaReady: false,
        status: 'unreachable',
        latencyMs: Math.max(0, Date.now() - startedAt),
        probeMethod: 'supabase_rpc_select_one',
        checks: emptyChecks(),
        errorCode: `DB_AUTH_REJECTED_HTTP_${rpcRes.status}`,
        checkedAt: new Date().toISOString(),
      };
      cachedProbe = { at: Date.now(), key: cacheKey, result };
      return result;
    }

    // 2. Fallback: real live PostgREST probes against required V14 / V22.0 / V22.1 structures
    const [orgRes, dirRes, batchRes, searchRpcRes] = await Promise.all([
      safeProbe(`${supabaseUrl}/rest/v1/v14_organizations?select=id&limit=1`, headers, { timeoutMs }),
      safeProbe(`${supabaseUrl}/rest/v1/v22_public_business_directory?select=org_id&limit=1`, headers, { timeoutMs }),
      safeProbe(`${supabaseUrl}/rest/v1/v22_import_batches?select=id&limit=1`, headers, { timeoutMs }),
      safeProbe(`${supabaseUrl}/rest/v1/rpc/v22_1_search_public_directory`, headers, {
        method: 'POST',
        body: { p_page: 1, p_page_size: 1 },
        timeoutMs,
      }),
    ]);

    const checks: DatabaseSchemaChecks = {
      selectOne: orgRes.ok || dirRes.ok || batchRes.ok,
      v14Organizations: orgRes.ok,
      v22PublicDirectory: dirRes.ok,
      v22ImportBatches: batchRes.ok,
      v22_1SearchRpc: searchRpcRes.ok,
    };
    const databaseConnected = checks.selectOne;
    const schemaReady =
      checks.v14Organizations &&
      checks.v22PublicDirectory &&
      checks.v22ImportBatches &&
      checks.v22_1SearchRpc;

    const firstFailureStatus = [orgRes, dirRes, batchRes, searchRpcRes].find((r) => !r.ok)?.status ?? null;
    const result: DatabaseHealthProbeResult = {
      databaseConfigured: true,
      databaseConnected,
      schemaReady,
      status: !databaseConnected ? 'unreachable' : schemaReady ? 'connected' : 'degraded_schema',
      latencyMs: Math.max(0, Date.now() - startedAt),
      probeMethod: 'supabase_rest_schema_probe',
      checks,
      errorCode: schemaReady
        ? null
        : databaseConnected
          ? 'SCHEMA_MIGRATION_INCOMPLETE'
          : firstFailureStatus
            ? `DB_PROBE_HTTP_${firstFailureStatus}`
            : 'DB_PROBE_FAILED',
      checkedAt: new Date().toISOString(),
    };
    cachedProbe = { at: Date.now(), key: cacheKey, result };
    return result;
  } catch (err) {
    const info = sanitizeErrorCode(err);
    const result: DatabaseHealthProbeResult = {
      databaseConfigured: true,
      databaseConnected: false,
      schemaReady: false,
      status: info.status,
      latencyMs: Math.max(0, Date.now() - startedAt),
      probeMethod: 'supabase_rest_schema_probe',
      checks: emptyChecks(),
      errorCode: info.code,
      checkedAt: new Date().toISOString(),
    };
    cachedProbe = { at: Date.now(), key: cacheKey, result };
    return result;
  }
}
