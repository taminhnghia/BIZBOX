/**
 * BIZBOX 360 V11.0 — Integration Gateway & Versioned Ecosystem Contracts (Phases 171–175)
 * Prepared MockAdapter / DisabledAdapter / ConnectedAdapter contracts.
 * Zero unverified live connections — all live sync flags remain strictly false.
 */

export type AdapterMode = 'mock' | 'disabled' | 'connected';

export interface ConnectorDefinition {
  id: string;
  name: string;
  contractVersion: string;
  featureFlag: string;
  consentRequired: boolean;
  idempotencyHeader: 'X-Idempotency-Key';
  website?: string;
  category: 'erp' | 'workplace' | 'property' | 'hospitality' | 'partner_network' | 'supply' | 'sourcing' | 'recruitment' | 'media';
  adapterMode: AdapterMode;
  verifiedConnected: false; // Honest DEMO status: never report connected unless verified
  liveSyncEnabled: false;
  syncDirection: 'inbound' | 'outbound' | 'bidirectional';
  domains: string[];
  requiredEnvVars: string[];
  mappingStatus: 'mock_contract_unverified' | 'pending_api_docs' | 'brand_assets_pending';
  retryPolicy: { maxRetries: number; backoffMs: number };
  conflictResolution: 'source_wins_manual_review' | 'bizbox_wins' | 'timestamp_lww';
  disclosure: string;
}

export interface IntegrationSyncResult {
  connectorId: string;
  contractVersion: string;
  idempotencyKey: string;
  mode: AdapterMode;
  ok: boolean;
  simulated: boolean;
  recordsProcessed: number;
  message: string;
  timestamp: string;
}

export interface IntegrationAdapter {
  readonly connectorId: string;
  readonly contractVersion: string;
  readonly mode: AdapterMode;
  testConnection(): { ok: boolean; verifiedConnected: boolean; message: string };
  simulateSync(idempotencyKey: string): IntegrationSyncResult;
}

export const ECOSYSTEM_CONNECTORS: ConnectorDefinition[] = [
  {
    id: 'nexo-erp',
    name: 'NEXO ERP',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_NEXO_ERP',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    website: 'https://www.nexoerp.asia/',
    category: 'erp',
    adapterMode: 'mock',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'bidirectional',
    domains: ['Organizations', 'Customers', 'Suppliers', 'Products', 'Purchase Orders', 'Sales Orders', 'Inventory', 'Invoices', 'Assets'],
    requiredEnvVars: ['NEXO_ERP_API_URL', 'NEXO_ERP_CLIENT_ID', 'NEXO_ERP_WEBHOOK_SECRET'],
    mappingStatus: 'mock_contract_unverified',
    retryPolicy: { maxRetries: 3, backoffMs: 1500 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Hợp đồng mô phỏng cục bộ (chưa kiểm chứng API production hoặc SSO).',
  },
  {
    id: 'vinaoffice',
    name: 'VinaOffice',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_VINAOFFICE',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    website: 'https://www.vinaoffice.asia/',
    category: 'workplace',
    adapterMode: 'mock',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'bidirectional',
    domains: ['Tasks', 'Approvals', 'Documents', 'Notifications', 'Collaboration', 'Calendar'],
    requiredEnvVars: ['VINAOFFICE_API_URL', 'VINAOFFICE_API_TOKEN'],
    mappingStatus: 'mock_contract_unverified',
    retryPolicy: { maxRetries: 3, backoffMs: 1200 },
    conflictResolution: 'bizbox_wins',
    disclosure: 'Ánh xạ mô phỏng — cần tài liệu API chính thức trước khi đồng bộ thật.',
  },
  {
    id: 'nestra',
    name: 'NESTRA & NESTRA Pro',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_NESTRA',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'property',
    adapterMode: 'mock',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'inbound',
    domains: ['Office Listings', 'Commercial Spaces', 'Viewing Requests', 'Property Managers', 'Lease Inquiries'],
    requiredEnvVars: ['NESTRA_API_URL', 'NESTRA_API_KEY'],
    mappingStatus: 'mock_contract_unverified',
    retryPolicy: { maxRetries: 2, backoffMs: 2000 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Bảo toàn external source ID tránh trùng mặt bằng; lịch khảo sát là mô phỏng.',
  },
  {
    id: 'ntrip',
    name: 'NTrip & NTrip Pro',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_NTRIP',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'hospitality',
    adapterMode: 'disabled',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'inbound',
    domains: ['Meeting Venues', 'Event Venues', 'Hospitality', 'Local Services', 'Reservations'],
    requiredEnvVars: ['NTRIP_API_URL', 'NTRIP_PARTNER_KEY'],
    mappingStatus: 'pending_api_docs',
    retryPolicy: { maxRetries: 2, backoffMs: 2000 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Chưa có thông tin xác thực API; đặt phòng/địa điểm chỉ mang tính mô phỏng.',
  },
  {
    id: 'nexo-one',
    name: 'NEXO One Partner Network',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_NEXO_ONE',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'partner_network',
    adapterMode: 'mock',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'bidirectional',
    domains: ['Partner Onboarding', 'Affiliate Attribution', 'Referral Sources', 'Partner Opportunities', 'Commercial Agreements', 'Commission Reporting'],
    requiredEnvVars: ['NEXO_ONE_API_URL', 'NEXO_ONE_WEBHOOK_SECRET'],
    mappingStatus: 'mock_contract_unverified',
    retryPolicy: { maxRetries: 3, backoffMs: 1500 },
    conflictResolution: 'bizbox_wins',
    disclosure: 'Tách biệt giới thiệu quan hệ và thương mại; chặn trùng hoa hồng và không chi trả thật.',
  },
  {
    id: 'roar-coffee',
    name: 'ROAR Coffee Roastery',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_ROAR_COFFEE',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'supply',
    adapterMode: 'disabled',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'inbound',
    domains: ['Office Coffee', 'Pantry Supply', 'Corporate Gifts', 'Recurring Supply'],
    requiredEnvVars: ['ROAR_COFFEE_API_URL'],
    mappingStatus: 'brand_assets_pending',
    retryPolicy: { maxRetries: 2, backoffMs: 1500 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Chờ bộ ảnh, thông số và bảng giá được thương hiệu phê duyệt (awaiting_approved_assets).',
  },
  {
    id: 'vietsource',
    name: 'VietSource',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_VIETSOURCE',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'sourcing',
    adapterMode: 'mock',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'inbound',
    domains: ['Manufacturer Discovery', 'Sourcing Requests', 'Supplier Catalogs', 'OEM/ODM Opportunities'],
    requiredEnvVars: ['VIETSOURCE_API_URL', 'VIETSOURCE_TOKEN'],
    mappingStatus: 'mock_contract_unverified',
    retryPolicy: { maxRetries: 2, backoffMs: 1500 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Danh mục nhà máy dùng dữ liệu DEMO nội bộ; không kết nối tồn kho trực tiếp.',
  },
  {
    id: 'viecai',
    name: 'ViecAI',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_VIECAI',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'recruitment',
    adapterMode: 'disabled',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'outbound',
    domains: ['Recruitment Requests', 'Job Listings', 'Professional Services'],
    requiredEnvVars: ['VIECAI_API_URL', 'VIECAI_KEY'],
    mappingStatus: 'pending_api_docs',
    retryPolicy: { maxRetries: 2, backoffMs: 1500 },
    conflictResolution: 'bizbox_wins',
    disclosure: 'Adapter ở trạng thái tắt chờ API chính thức.',
  },
  {
    id: 'socivi',
    name: 'SOCIVI',
    contractVersion: 'v1.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_SOCIVI',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'media',
    adapterMode: 'mock',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'outbound',
    domains: ['Approved Company Content', 'Product Campaigns', 'Event Promotion', 'Content Calendar'],
    requiredEnvVars: ['SOCIVI_API_URL', 'SOCIVI_TOKEN'],
    mappingStatus: 'mock_contract_unverified',
    retryPolicy: { maxRetries: 2, backoffMs: 1000 },
    conflictResolution: 'bizbox_wins',
    disclosure: 'Chỉ cho phép đẩy nội dung đã duyệt; không tự động đăng bài mạng xã hội thật.',
  },
];

export function createIntegrationAdapter(def: ConnectorDefinition): IntegrationAdapter {
  if (def.adapterMode === 'disabled') {
    return {
      connectorId: def.id,
      contractVersion: def.contractVersion,
      mode: 'disabled',
      testConnection: () => ({
        ok: false,
        verifiedConnected: false,
        message: `${def.name} đang ở chế độ DisabledAdapter — cần cấu hình ${def.requiredEnvVars.join(', ')}.`,
      }),
      simulateSync: (idempotencyKey) => ({
        connectorId: def.id,
        contractVersion: def.contractVersion,
        idempotencyKey,
        mode: 'disabled',
        ok: false,
        simulated: true,
        recordsProcessed: 0,
        message: `Đồng bộ bị chặn vì ${def.name} chưa được kích hoạt.`,
        timestamp: new Date().toISOString(),
      }),
    };
  }
  return {
    connectorId: def.id,
    contractVersion: def.contractVersion,
    mode: 'mock',
    testConnection: () => ({
      ok: true,
      verifiedConnected: false,
      message: `${def.name} (${def.contractVersion}) phản hồi qua MockAdapter (chưa phải kết nối production đã xác minh).`,
    }),
    simulateSync: (idempotencyKey) => ({
      connectorId: def.id,
      contractVersion: def.contractVersion,
      idempotencyKey,
      mode: 'mock',
      ok: true,
      simulated: true,
      recordsProcessed: def.domains.length,
      message: `Mô phỏng kiểm tra hợp đồng ${def.contractVersion} trên ${def.domains.length} miền dữ liệu (${def.syncDirection}) thành công.`,
      timestamp: new Date().toISOString(),
    }),
  };
}

/**
 * Optional V12.2 extended contracts prepared alongside the canonical 9-connector registry.
 * Does NOT break existing code or tests expecting ECOSYSTEM_CONNECTORS.length === 9.
 */
export const OPTIONAL_PRO_CONNECTOR_EXTENSIONS: ConnectorDefinition[] = [
  {
    id: 'nestra-pro',
    name: 'NESTRA Pro',
    contractVersion: 'v2.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_NESTRA_PRO',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'property',
    adapterMode: 'disabled',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'bidirectional',
    domains: ['Enterprise Leasing', 'Portfolio Management', 'Broker Attribution', 'Lease Contracts', 'Utility Reconciliation'],
    requiredEnvVars: ['NESTRA_PRO_API_URL', 'NESTRA_PRO_API_KEY', 'NESTRA_PRO_WEBHOOK_SECRET'],
    mappingStatus: 'pending_api_docs',
    retryPolicy: { maxRetries: 3, backoffMs: 2000 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Hợp đồng mở rộng tùy chọn cho quản lý danh mục mặt bằng doanh nghiệp — chưa kết nối trực tiếp.',
  },
  {
    id: 'ntrip-pro',
    name: 'NTrip Pro',
    contractVersion: 'v2.0.0-draft',
    featureFlag: 'ENABLE_CONNECTOR_NTRIP_PRO',
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    category: 'hospitality',
    adapterMode: 'disabled',
    verifiedConnected: false,
    liveSyncEnabled: false,
    syncDirection: 'bidirectional',
    domains: ['Corporate Event Venues', 'Group Travel Blocks', 'Conference Logistics', 'Delegate Check-in'],
    requiredEnvVars: ['NTRIP_PRO_API_URL', 'NTRIP_PRO_API_KEY', 'NTRIP_PRO_WEBHOOK_SECRET'],
    mappingStatus: 'pending_api_docs',
    retryPolicy: { maxRetries: 3, backoffMs: 2000 },
    conflictResolution: 'source_wins_manual_review',
    disclosure: 'Hợp đồng mở rộng tùy chọn cho sự kiện và công tác đoàn — chưa kết nối trực tiếp.',
  },
];

export const ALL_ECOSYSTEM_CONNECTOR_CONTRACTS: ConnectorDefinition[] = [
  ...ECOSYSTEM_CONNECTORS,
  ...OPTIONAL_PRO_CONNECTOR_EXTENSIONS,
];

export function getConnectorHealthSnapshot() {
  return ALL_ECOSYSTEM_CONNECTOR_CONTRACTS.map((c) => ({
    id: c.id,
    name: c.name,
    contractVersion: c.contractVersion,
    adapterMode: c.adapterMode,
    verifiedConnected: false as const,
    liveSyncEnabled: false as const,
    timeoutMs: 8000,
    maxRetries: c.retryPolicy.maxRetries,
    consentRequired: c.consentRequired,
    webhookSignatureRequired: true,
    tenantScoped: true,
    requiredEnvVars: c.requiredEnvVars,
  }));
}

/**
 * Guarded contract dry-run enforcing consent, feature flag disabled check,
 * and idempotency key deduplication before any ecosystem dispatch.
 */
export function executeGuardedContractDryRun(input: {
  connectorId: string;
  consentGranted: boolean;
  featureFlagEnabled: boolean;
  idempotencyKey: string;
  seenKeys?: Set<string>;
}): IntegrationSyncResult {
  const def = ALL_ECOSYSTEM_CONNECTOR_CONTRACTS.find((c) => c.id === input.connectorId);
  const now = new Date().toISOString();
  if (!def) {
    return {
      connectorId: input.connectorId,
      contractVersion: 'unknown',
      idempotencyKey: input.idempotencyKey,
      mode: 'disabled',
      ok: false,
      simulated: true,
      recordsProcessed: 0,
      message: 'Connector không tồn tại.',
      timestamp: now,
    };
  }
  if (!input.consentGranted) {
    return {
      connectorId: def.id,
      contractVersion: def.contractVersion,
      idempotencyKey: input.idempotencyKey,
      mode: def.adapterMode,
      ok: false,
      simulated: true,
      recordsProcessed: 0,
      message: `Bị chặn: thiếu đồng thuận (consent) từ tổ chức cho ${def.name}.`,
      timestamp: now,
    };
  }
  if (!input.idempotencyKey || input.idempotencyKey.trim().length < 6) {
    return {
      connectorId: def.id,
      contractVersion: def.contractVersion,
      idempotencyKey: input.idempotencyKey,
      mode: def.adapterMode,
      ok: false,
      simulated: true,
      recordsProcessed: 0,
      message: 'Thiếu X-Idempotency-Key hợp lệ (tối thiểu 6 ký tự).',
      timestamp: now,
    };
  }
  if (input.seenKeys?.has(input.idempotencyKey)) {
    return {
      connectorId: def.id,
      contractVersion: def.contractVersion,
      idempotencyKey: input.idempotencyKey,
      mode: def.adapterMode,
      ok: true,
      simulated: true,
      recordsProcessed: 0,
      message: `Bỏ qua trùng lặp an toàn (idempotent replay): ${input.idempotencyKey}.`,
      timestamp: now,
    };
  }
  if (input.featureFlagEnabled) {
    return {
      connectorId: def.id,
      contractVersion: def.contractVersion,
      idempotencyKey: input.idempotencyKey,
      mode: 'disabled',
      ok: false,
      simulated: true,
      recordsProcessed: 0,
      message: `Chế độ DEMO khóa live sync: ${def.featureFlag} chưa được cấp quyền thực thi trên server.`,
      timestamp: now,
    };
  }
  input.seenKeys?.add(input.idempotencyKey);
  return createIntegrationAdapter(def).simulateSync(input.idempotencyKey);
}
