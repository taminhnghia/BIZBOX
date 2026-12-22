/**
 * BIZBOX 360 V10.0 — Integration Gateway & Ecosystem Connector Matrix (Phases 111–115)
 * Prepared MockAdapter / DisabledAdapter / ConnectedAdapter contracts.
 * Zero unverified live connections — all live sync flags remain strictly false.
 */

export type AdapterMode = 'mock' | 'disabled' | 'connected';

export interface ConnectorDefinition {
  id: string;
  name: string;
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
  readonly mode: AdapterMode;
  testConnection(): { ok: boolean; verifiedConnected: boolean; message: string };
  simulateSync(idempotencyKey: string): IntegrationSyncResult;
}

export const ECOSYSTEM_CONNECTORS: ConnectorDefinition[] = [
  {
    id: 'nexo-erp',
    name: 'NEXO ERP',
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
      mode: 'disabled',
      testConnection: () => ({
        ok: false,
        verifiedConnected: false,
        message: `${def.name} đang ở chế độ DisabledAdapter — cần cấu hình ${def.requiredEnvVars.join(', ')}.`,
      }),
      simulateSync: (idempotencyKey) => ({
        connectorId: def.id,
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
    mode: 'mock',
    testConnection: () => ({
      ok: true,
      verifiedConnected: false,
      message: `${def.name} phản hồi qua MockAdapter (chưa phải kết nối production đã xác minh).`,
    }),
    simulateSync: (idempotencyKey) => ({
      connectorId: def.id,
      idempotencyKey,
      mode: 'mock',
      ok: true,
      simulated: true,
      recordsProcessed: def.domains.length,
      message: `Mô phỏng kiểm tra hợp đồng ${def.domains.length} miền dữ liệu (${def.syncDirection}) thành công.`,
      timestamp: new Date().toISOString(),
    }),
  };
}
