import type { Locale } from '../../data/types';

export type AdminCenterTabKey =
  | 'overview'
  | 'enterprises'
  | 'customer_zero'
  | 'onboarding'
  | 'websites'
  | 'data'
  | 'audit'
  | 'modules';

export interface AdminSidebarEntryDef {
  id: string;
  label: Record<Locale, string>;
  route?: string;
  tabId?: AdminCenterTabKey;
}

export interface AdminSidebarGroupDef {
  id: string;
  label: Record<Locale, string>;
  defaultOpen?: boolean;
  items: AdminSidebarEntryDef[];
}

const L = (
  vi: string,
  en: string,
  zh: string,
  ja: string,
  ko: string
): Record<Locale, string> => ({ vi, en, zh, ja, ko });

/**
 * 10 localized collapsible groups consolidating all 12 Phase 2 Unified Admin Center
 * destinations plus Customer Zero (AG & ROAR Coffee) using existing verified routes.
 */
export const ADMIN_SIDEBAR_GROUPS_10: AdminSidebarGroupDef[] = [
  {
    id: 'grp_overview',
    label: L('Tổng quan', 'Overview', '总览', '概要', '개요'),
    defaultOpen: true,
    items: [
      {
        id: 'overview',
        tabId: 'overview',
        label: L('Tổng quan nền tảng', 'Platform overview', '平台总览', 'プラットフォーム概要', '플랫폼 개요'),
      },
      {
        id: 'customer_zero',
        tabId: 'customer_zero',
        label: L('Customer Zero (AG & ROAR)', 'Customer Zero (AG & ROAR)', '零号客户 (AG & ROAR)', 'Customer Zero (AG & ROAR)', 'Customer Zero (AG & ROAR)'),
      },
    ],
  },
  {
    id: 'grp_enterprise',
    label: L('Doanh nghiệp', 'Enterprises', '企业', '企業', '기업'),
    defaultOpen: true,
    items: [
      {
        id: 'enterprises',
        tabId: 'enterprises',
        label: L('Quản lý doanh nghiệp', 'Enterprise management', '企业管理', '企業管理', '기업 관리'),
      },
      {
        id: 'users_orgs',
        route: '/super-id',
        label: L('Người dùng & tổ chức', 'Users & organizations', '用户与组织', 'ユーザーと組織', '사용자 및 조직'),
      },
      {
        id: 'onboarding',
        tabId: 'onboarding',
        label: L('Xác minh & phê duyệt', 'Verification & approvals', '核验与审批', '認証・承認', '검증 및 승인'),
      },
      {
        id: 'storefronts',
        route: '/mall',
        label: L('Gian hàng doanh nghiệp', 'Enterprise storefronts', '企业展厅', '企業ストア', '기업 스토어프론트'),
      },
    ],
  },
  {
    id: 'grp_commerce',
    label: L('Giao thương', 'Commerce', '商贸', '商取引', '커머스'),
    defaultOpen: false,
    items: [
      {
        id: 'products_services',
        route: '/shopping',
        label: L('Sản phẩm & dịch vụ', 'Products & services', '产品与服务', '製品・サービス', '상품 및 서비스'),
      },
      {
        id: 'rfq_trade',
        route: '/commerce',
        label: L('RFQ & báo giá B2B', 'RFQ & B2B quotes', 'RFQ 与报价', 'RFQ・見積', 'RFQ 및 견적'),
      },
      {
        id: 'orders',
        route: '/orders',
        label: L('Đơn hàng', 'Orders', '订单管理', '注文管理', '주문 관리'),
      },
    ],
  },
  {
    id: 'grp_customers',
    label: L('Khách hàng', 'Customers & CRM', '客户与商机', '顧客・CRM', '고객 및 CRM'),
    defaultOpen: false,
    items: [
      {
        id: 'crm_opps',
        route: '/business-center',
        label: L('CRM & cơ hội kinh doanh', 'CRM & opportunities', 'CRM 与商机', 'CRM・商談', 'CRM 및 영업 기회'),
      },
      {
        id: 'directory_claims',
        route: '/directory',
        label: L('Danh bạ doanh nghiệp', 'Business directory', '企业名录', '企業ディレクトリ', '기업 디렉터리'),
      },
    ],
  },
  {
    id: 'grp_websites',
    label: L('Website doanh nghiệp', 'Enterprise websites', '企业网站', '企業Webサイト', '기업 웹사이트'),
    defaultOpen: true,
    items: [
      {
        id: 'websites',
        tabId: 'websites',
        label: L('Tổng quan Website Factory', 'Website Factory overview', '建站工厂总览', 'Website Factory 概要', 'Website Factory 개요'),
      },
      {
        id: 'website_builder',
        route: '/websites',
        label: L('Trình tạo website', 'Website builder', '网站编辑器', 'サイトビルダー', '웹사이트 빌더'),
      },
    ],
  },
  {
    id: 'grp_nexo',
    label: L('Hệ sinh thái NEXO', 'NEXO ecosystem', 'NEXO 生态', 'NEXO エコシステム', 'NEXO 생태계'),
    defaultOpen: true,
    items: [
      {
        id: 'nexo_integrations',
        route: '/integration-control',
        label: L('Tích hợp NEXO', 'NEXO integrations', 'NEXO 集成', 'NEXO 連携', 'NEXO 연동'),
      },
      {
        id: 'ecosystem_hub',
        route: '/ecosystem',
        label: L('Bản đồ ứng dụng', 'Ecosystem apps', '生态应用', 'エコシステム', '생태계 앱'),
      },
    ],
  },
  {
    id: 'grp_master_data',
    label: L('Dữ liệu chuẩn', 'Master data', '主数据', 'マスタデータ', '마스터 데이터'),
    defaultOpen: false,
    items: [
      {
        id: 'data',
        tabId: 'data',
        label: L('Xưởng Dữ liệu Chuẩn', 'Master Data Studio', '主数据工坊', 'マスタデータ工房', '마스터 데이터 스튜디오'),
      },
      {
        id: 'data_import',
        route: '/admin/data/import',
        label: L('Nhập dữ liệu an toàn', 'Safe data import', '安全导入', '安全インポート', '안전 가져오기'),
      },
      {
        id: 'data_acquisition',
        route: '/data-acquisition',
        label: L('Thu thập & nguồn dữ liệu', 'Data acquisition', '数据采集', 'データ収集', '데이터 수집'),
      },
    ],
  },
  {
    id: 'grp_finance',
    label: L('Tài chính và Quỹ', 'Finance & fund', '财务与基金', '財務・基金', '재무 및 기금'),
    defaultOpen: false,
    items: [
      {
        id: 'revenue_fund',
        route: '/revenue-fund',
        label: L('Doanh thu & quỹ (Khóa live)', 'Revenue & fund (Locked)', '收入与基金（锁定）', '収益・基金（ロック）', '수익 및 기금(잠금)'),
      },
      {
        id: 'entitlements',
        route: '/entitlements',
        label: L('Gói & quyền lợi', 'Plans & entitlements', '套餐与权益', 'プラン・権限', '플랜 및 권한'),
      },
    ],
  },
  {
    id: 'grp_governance',
    label: L('Quản trị và Bảo mật', 'Governance & security', '治理与安全', 'ガバナンス・保安', '거버넌스 및 보안'),
    defaultOpen: true,
    items: [
      {
        id: 'governance',
        route: '/governance',
        label: L('Quản trị, bảo mật & MFA', 'Governance, security & MFA', '治理、安全与MFA', 'ガバナンス・MFA', '거버넌스·보안·MFA'),
      },
      {
        id: 'audit',
        tabId: 'audit',
        label: L('Nhật ký kiểm toán', 'Audit logs', '审计日志', '監査ログ', '감사 로그'),
      },
      {
        id: 'modules',
        tabId: 'modules',
        label: L('Danh mục 30 mô-đun', '30 admin modules', '30个管理模块', '30管理モジュール', '30개 관리 모듈'),
      },
    ],
  },
  {
    id: 'grp_readiness',
    label: L('Sẵn sàng vận hành', 'Operational readiness', '上线就绪', '稼働準備', '운영 준비'),
    defaultOpen: true,
    items: [
      {
        id: 'readiness',
        route: '/readiness',
        label: L('Sẵn sàng Vận hành', 'Operational readiness', '运行就绪度', '運用準備状況', '운영 준비 상태'),
      },
    ],
  },
];
