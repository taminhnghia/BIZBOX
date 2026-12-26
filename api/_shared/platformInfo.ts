import { validateEnvironment } from './env.js';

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

export function getHealthPayload() {
  const envCheck = validateEnvironment();
  const aiEnabled = (process.env.AI_ENABLED || 'false').toLowerCase() === 'true' && Boolean(process.env.GEMINI_API_KEY);
  const version =
    envCheck.mode === 'PRODUCTION_MODE'
      ? '17.0.0-RC'
      : envCheck.mode === 'CONNECTED_STAGING'
      ? '17.0.0-RC-staging'
      : '17.0.0-RC-demo';

  return {
    status: envCheck.mode === 'PRODUCTION_MODE' && !envCheck.valid ? 'misconfigured' : 'ok',
    service: 'BIZBOX API v1',
    version,
    supportedLocales: ['vi', 'en', 'zh', 'ja', 'ko'],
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
