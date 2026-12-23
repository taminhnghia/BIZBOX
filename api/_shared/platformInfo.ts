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
  const mode = process.env.APP_MODE === 'CONNECTED_MODE' ? 'CONNECTED_MODE' : 'DEMO_MODE';
  const dbConfigured = Boolean(process.env.DATABASE_URL || process.env.SUPABASE_URL);
  const aiEnabled = (process.env.AI_ENABLED || 'false').toLowerCase() === 'true' && Boolean(process.env.GEMINI_API_KEY);
  return {
    status: 'ok',
    service: 'BIZBOX API v1',
    version: '11.0.0-demo',
    mode,
    databaseConnected: false,
    databaseConfigured: dbConfigured,
    timezone: 'Asia/Ho_Chi_Minh',
    currency: 'VND',
    aiLiveEnabled: aiEnabled,
    aiProvider: process.env.AI_PROVIDER || 'deterministic',
    idempotencyStorage: dbConfigured ? 'postgres_ready_demo_fallback' : 'in_memory_demo_non_durable',
    securityControls: {
      rbacEnforcedInConnectedMode: true,
      tenantIsolationEnabled: true,
      rateLimiterActive: true,
      xlsxDependencyRemoved: true,
    },
    featureFlags: {
      LIVE_PAYMENTS: false,
      REAL_SETTLEMENT: false,
      REAL_SUBSCRIPTIONS: false,
      LIVE_INVOICING: false,
      LIVE_ECOSYSTEM_SYNC: false,
      REAL_CUSTOMER_DATA: false,
      PUBLIC_COMMERCIAL_LISTINGS: false,
      LIVE_BROKER_PAYOUTS: false,
      LIVE_DONATIONS: false,
      LIVE_FUND_DISBURSEMENTS: false,
      LIVE_REWARD_REDEMPTION: false,
      LIVE_EVENT_PAYMENTS: false,
      PUBLIC_IMPACT_RANKINGS: false,
    },
    timestamp: new Date().toISOString(),
  };
}
