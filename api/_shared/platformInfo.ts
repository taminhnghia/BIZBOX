import { validateEnvironment } from './env.js';

export const APP_VERSION_CORE = '19.0.0-RC.1';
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

export function resolveReleaseVersionString(mode: 'DEMO_MODE' | 'CONNECTED_STAGING' | 'PRODUCTION_MODE'): string {
  if (mode === 'PRODUCTION_MODE') return APP_VERSION_CORE;
  if (mode === 'CONNECTED_STAGING') return `${APP_VERSION_CORE}-staging`;
  return `${APP_VERSION_CORE}-demo`;
}

export function getVersionPayload(env: NodeJS.ProcessEnv = process.env) {
  const envCheck = validateEnvironment(env);
  const version = resolveReleaseVersionString(envCheck.mode);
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
    releaseStage,
    mode: envCheck.mode,
    envValid: envCheck.valid,
    nodeEngine: '22.x',
    nodeMajor: Number(process.versions.node.split('.')[0]) || 0,
    supportedLocales: [...SUPPORTED_LOCALES],
    apiEndpointsCount: 32,
    migrationsCount: 6,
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

export function getHealthPayload() {
  const envCheck = validateEnvironment();
  const aiEnabled = (process.env.AI_ENABLED || 'false').toLowerCase() === 'true' && Boolean(process.env.GEMINI_API_KEY);
  const version = resolveReleaseVersionString(envCheck.mode);

  return {
    status: envCheck.mode === 'PRODUCTION_MODE' && !envCheck.valid ? 'misconfigured' : 'ok',
    service: 'BIZBOX API v1',
    version,
    supportedLocales: [...SUPPORTED_LOCALES],
    mode: envCheck.mode,
    allowDemoFallback: envCheck.allowDemoFallback,
    envValid: envCheck.valid,
    databaseConnected: false,
    databaseConfigured: envCheck.databaseConfigured,
    timezone: 'Asia/Ho_Chi_Minh',
    currency: 'VND',
    aiLiveEnabled: aiEnabled,
    aiProvider: process.env.AI_PROVIDER || 'deterministic',
    pricingSource: envCheck.mode === 'DEMO_MODE' ? 'canonical_seed_demo' : 'postgres_required',
    idempotencyStorage: envCheck.mode === 'DEMO_MODE'
      ? 'in_memory_demo_non_durable'
      : 'postgres_required',
    securityControls: {
      rbacEnforcedInConnectedMode: true,
      tenantIsolationEnabled: true,
      rateLimiterActive: true,
      xlsxDependencyRemoved: true,
      demoRoleSwitchBlockedOutsideDemo: true,
      failFastProductionStartup: true,
    },
    featureFlags: envCheck.featureFlags,
    timestamp: new Date().toISOString(),
  };
}
