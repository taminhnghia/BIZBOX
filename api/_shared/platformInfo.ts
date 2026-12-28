import { validateEnvironment } from './env.js';
import { auditCatalogPricingParity } from './canonicalPricing.js';
import { getDurablePersistenceBundle } from './durableStores.js';
import { probeDatabaseHealth, type DatabaseHealthProbeResult } from './dbHealth.js';
import {
  BIZBOX_MIGRATIONS_COUNT,
  BIZBOX_RELEASE_LABEL,
  BIZBOX_VERSION_CORE,
  resolveReleaseVersionString as resolveSharedReleaseVersion,
  type BizboxRuntimeMode,
} from '../../src/lib/releaseInfo.js';

export const APP_VERSION_CORE = BIZBOX_VERSION_CORE;
export const APP_RELEASE_LABEL = BIZBOX_RELEASE_LABEL;
export const SUPPORTED_LOCALES = ['vi', 'en', 'zh', 'ja', 'ko'] as const;

export const ECOSYSTEM_ADAPTERS_SERVER = [
  { id: 'nexo-erp', name: 'NEXO ERP', status: 'mock_adapter', liveReady: false, requiredEnv: 'NEXO_ERP_API_URL' },
  { id: 'vinaoffice', name: 'VinaOffice', status: 'mock_adapter', liveReady: false, requiredEnv: 'VINAOFFICE_API_URL' },
  { id: 'nexo-one', name: 'NEXO One', status: 'mock_adapter', liveReady: false, requiredEnv: 'NEXO_ONE_API_URL' },
  { id: 'nestra', name: 'NESTRA', status: 'mock_adapter', liveReady: false, requiredEnv: 'NESTRA_API_URL' },
  { id: 'ntrip', name: 'NTrip', status: 'pending_credentials', liveReady: false, requiredEnv: 'NTRIP_API_URL' },
  { id: 'socivi', name: 'SOCIVI', status: 'mock_adapter', liveReady: false, requiredEnv: 'SOCIVI_API_URL' },
  { id: 'roar-coffee', name: 'ROAR Coffee', status: 'mock_adapter', liveReady: false, requiredEnv: 'ROAR_COFFEE_API_URL' },
  { id: 'vietsource', name: 'VietSource', status: 'mock_adapter', liveReady: false, requiredEnv: 'VIETSOURCE_API_URL' },
  { id: 'viecai', name: 'ViecAI', status: 'pending_credentials', liveReady: false, requiredEnv: 'VIECAI_API_URL' },
];

export function resolveReleaseVersionString(mode: BizboxRuntimeMode): string {
  return resolveSharedReleaseVersion(mode);
}

export function resolveGitCommitSha(env: NodeJS.ProcessEnv = process.env): string | null {
  const raw = (env.VERCEL_GIT_COMMIT_SHA || env.GITHUB_SHA || env.GIT_COMMIT_SHA || '').trim();
  if (!raw) return null;
  const cleaned = raw.replace(/[^a-fA-F0-9]/g, '').slice(0, 40);
  return cleaned.length >= 7 ? cleaned : null;
}

export function getVersionPayload(env: NodeJS.ProcessEnv = process.env) {
  const envCheck = validateEnvironment(env);
  const version = resolveReleaseVersionString(envCheck.mode);
  const commitSha = resolveGitCommitSha(env);
  const enabledFlagsCount = Object.values(envCheck.featureFlags).filter(Boolean).length;
  const releaseStage =
    envCheck.mode === 'PRODUCTION_MODE'
      ? 'PRODUCTION'
      : envCheck.mode === 'CONNECTED_STAGING'
      ? 'CONNECTED_STAGING'
      : 'DEMO_RELEASE_READY';

  return {
    name: 'bizbox-platform',
    service: 'BIZBOX 360',
    version,
    coreVersion: APP_VERSION_CORE,
    releaseLabel: APP_RELEASE_LABEL,
    commitSha,
    releaseStage,
    mode: envCheck.mode,
    envValid: envCheck.valid,
    nodeEngine: '22.x',
    nodeMajor: Number(process.versions.node.split('.')[0]) || 0,
    supportedLocales: [...SUPPORTED_LOCALES],
    apiEndpointsCount: 35,
    migrationsCount: BIZBOX_MIGRATIONS_COUNT,
    databaseConfigured: envCheck.databaseConfigured,
    featureFlagsTotal: Object.keys(envCheck.featureFlags).length,
    featureFlagsEnabledCount: enabledFlagsCount,
    aiMode:
      (env.AI_ENABLED || 'false').toLowerCase() === 'true' && Boolean(env.GEMINI_API_KEY)
        ? 'configured'
        : 'deterministic',
    securityHeadersEnabled: true,
    secretsExposed: false,
    timestamp: new Date().toISOString(),
  };
}

export interface ProbePayloadOptions {
  env?: NodeJS.ProcessEnv;
  bypassCache?: boolean;
  timeoutMs?: number;
}

function resolveHealthStatus(
  mode: BizboxRuntimeMode,
  envValid: boolean,
  dbProbe: DatabaseHealthProbeResult
): { status: 'ok' | 'degraded' | 'unreachable' | 'misconfigured'; httpStatus: 200 | 503 } {
  if (mode !== 'DEMO_MODE') {
    if (!envValid) return { status: 'misconfigured', httpStatus: 503 };
    if (!dbProbe.databaseConnected) return { status: 'unreachable', httpStatus: 503 };
    if (!dbProbe.schemaReady) return { status: 'degraded', httpStatus: 503 };
    return { status: 'ok', httpStatus: 200 };
  }
  if (dbProbe.databaseConfigured && !dbProbe.databaseConnected) {
    return { status: 'degraded', httpStatus: 200 };
  }
  return { status: 'ok', httpStatus: 200 };
}

export async function getHealthPayloadAsync(options: ProbePayloadOptions = {}) {
  const env = options.env ?? process.env;
  const envCheck = validateEnvironment(env);
  const aiEnabled = (env.AI_ENABLED || 'false').toLowerCase() === 'true' && Boolean(env.GEMINI_API_KEY);
  const version = resolveReleaseVersionString(envCheck.mode);
  const commitSha = resolveGitCommitSha(env);
  const dbProbe = await probeDatabaseHealth({
    env,
    bypassCache: options.bypassCache,
    timeoutMs: options.timeoutMs,
  });
  const { status, httpStatus } = resolveHealthStatus(envCheck.mode, envCheck.valid, dbProbe);

  return {
    httpStatus,
    payload: {
      status,
      service: 'BIZBOX API v1',
      version,
      coreVersion: APP_VERSION_CORE,
      releaseLabel: APP_RELEASE_LABEL,
      commitSha,
      supportedLocales: [...SUPPORTED_LOCALES],
      mode: envCheck.mode,
      allowDemoFallback: envCheck.allowDemoFallback,
      envValid: envCheck.valid,
      databaseConfigured: dbProbe.databaseConfigured,
      databaseConnected: dbProbe.databaseConnected,
      schemaReady: dbProbe.schemaReady,
      dbProbe: {
        status: dbProbe.status,
        latencyMs: dbProbe.latencyMs,
        probeMethod: dbProbe.probeMethod,
        checks: dbProbe.checks,
        errorCode: dbProbe.errorCode,
        checkedAt: dbProbe.checkedAt,
      },
      timezone: 'Asia/Ho_Chi_Minh',
      currency: 'VND',
      aiLiveEnabled: aiEnabled,
      aiProvider: env.AI_PROVIDER || 'deterministic',
      pricingSource: envCheck.mode === 'DEMO_MODE' ? 'canonical_seed_demo' : 'postgres_required',
      idempotencyStorage:
        envCheck.mode === 'DEMO_MODE'
          ? 'in_memory_demo_non_durable'
          : dbProbe.databaseConnected && dbProbe.schemaReady
            ? 'supabase_postgres_verified'
            : 'postgres_unavailable',
      securityControls: {
        rbacEnforcedInConnectedMode: true,
        tenantIsolationEnabled: true,
        rateLimiterActive: true,
        xlsxDependencyRemoved: true,
        demoRoleSwitchBlockedOutsideDemo: true,
        failFastProductionStartup: true,
      },
      featureFlags: envCheck.featureFlags,
      secretsExposed: false,
      timestamp: new Date().toISOString(),
    },
  };
}

export async function getReadinessPayloadAsync(options: ProbePayloadOptions = {}) {
  const env = options.env ?? process.env;
  const envCheck = validateEnvironment(env);
  const pricing = auditCatalogPricingParity();
  const persistence = getDurablePersistenceBundle(envCheck.mode);
  const version = resolveReleaseVersionString(envCheck.mode);
  const commitSha = resolveGitCommitSha(env);
  const dbProbe = await probeDatabaseHealth({
    env,
    bypassCache: options.bypassCache,
    timeoutMs: options.timeoutMs,
  });

  const blockers: string[] = [];
  if (envCheck.mode === 'DEMO_MODE') blockers.push('RUNNING_IN_DEMO_MODE');
  if (!envCheck.valid) blockers.push('ENV_VALIDATION_FAILED');
  if (!envCheck.authSigningConfigured) blockers.push('AUTH_SIGNING_NOT_CONFIGURED');
  if (!dbProbe.databaseConfigured) blockers.push('DATABASE_NOT_CONFIGURED');
  if (!dbProbe.databaseConnected) blockers.push(dbProbe.errorCode || 'DATABASE_NOT_CONNECTED');
  if (dbProbe.databaseConnected && !dbProbe.schemaReady) blockers.push('SCHEMA_MIGRATION_INCOMPLETE');
  if (!pricing.inSync) blockers.push('PRICING_PARITY_DRIFT');

  const readyForProduction =
    envCheck.mode !== 'DEMO_MODE' &&
    envCheck.valid &&
    envCheck.authSigningConfigured &&
    dbProbe.databaseConfigured &&
    dbProbe.databaseConnected &&
    dbProbe.schemaReady &&
    pricing.inSync;

  const httpStatus: 200 | 503 =
    envCheck.mode !== 'DEMO_MODE' && !readyForProduction ? 503 : 200;

  return {
    httpStatus,
    payload: {
      status: readyForProduction
        ? 'ready'
        : envCheck.mode === 'DEMO_MODE'
          ? 'demo_mode'
          : 'not_ready',
      readyForProduction,
      version,
      coreVersion: APP_VERSION_CORE,
      releaseLabel: APP_RELEASE_LABEL,
      commitSha,
      migrationsCount: BIZBOX_MIGRATIONS_COUNT,
      mode: envCheck.mode,
      envValid: envCheck.valid,
      allowDemoFallback: envCheck.allowDemoFallback,
      databaseConfigured: dbProbe.databaseConfigured,
      databaseConnected: dbProbe.databaseConnected,
      schemaReady: dbProbe.schemaReady,
      authSigningConfigured: envCheck.authSigningConfigured,
      dbProbe: {
        status: dbProbe.status,
        latencyMs: dbProbe.latencyMs,
        probeMethod: dbProbe.probeMethod,
        checks: dbProbe.checks,
        errorCode: dbProbe.errorCode,
        checkedAt: dbProbe.checkedAt,
      },
      missingRequired: envCheck.missingRequired,
      warnings: envCheck.warnings,
      blockers: [...new Set(blockers)],
      durability:
        envCheck.mode !== 'DEMO_MODE' && dbProbe.databaseConnected && dbProbe.schemaReady
          ? 'postgres_durable'
          : persistence.durability,
      pricingParity: pricing,
      featureFlags: envCheck.featureFlags,
      secretsExposed: false,
      timestamp: new Date().toISOString(),
    },
  };
}

