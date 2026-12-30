/**
 * BIZBOX 360 V26.2 — Business Website Factory & NEXO Ecosystem Engine
 *
 * Pure, framework-agnostic domain helpers:
 * - 19 locked commercial feature flags (13 V23 + 3 V24 + 3 V26 = all false)
 * - 12 responsive industry templates (safe metadata only, zero copyrighted assets)
 * - Free basic website plan entitlement (1 site per approved org, no card required)
 * - Strict XSS / HTML / JS / SSRF / reserved slug / custom domain validators
 * - Draft/Publish/Unpublish/Suspend guards (NEVER auto-publish unapproved orgs)
 * - Revision snapshot & rollback utilities
 * - Unified business data projection (core / public / CMS / private KYC separated)
 * - Published-only dynamic sitemap XML builder
 * - NEXO Ecosystem V26 contract wrapper preserving ECOSYSTEM_CONNECTORS.length === 9
 * - Customer Zero isolated test fixtures (CÔNG TY CỔ PHẦN ĐẦU TƯ AG & ROAR Coffee)
 */
import type { Locale } from '../data/types';
import { ECOSYSTEM_CONNECTORS, type ConnectorDefinition } from './integrationGateway';
import { getAllV24CommercialFlags } from './v24EcosystemEngine';

export const V26_NEW_COMMERCIAL_FLAGS = {
  LIVE_CUSTOM_DOMAINS: false,
  LIVE_WEBSITE_PAID_ADDONS: false,
  LIVE_NEXO_WEBSITE_SYNC: false,
} as const;

export function getAllV26CommercialFlags() {
  return {
    ...getAllV24CommercialFlags(),
    ...V26_NEW_COMMERCIAL_FLAGS,
  };
}

export type WebsiteTemplateId =
  | 'corporate'
  | 'manufacturing'
  | 'trading'
  | 'retail'
  | 'fnb'
  | 'real_estate'
  | 'travel'
  | 'education'
  | 'technology'
  | 'logistics'
  | 'agriculture'
  | 'professional_services';

export type WebsiteSectionKey =
  | 'home'
  | 'about'
  | 'products'
  | 'catalogue'
  | 'gallery'
  | 'projects'
  | 'news'
  | 'recruitment'
  | 'contact';

export type WebsitePublicationStatus = 'draft' | 'published' | 'unpublished' | 'suspended';

export type WebsiteSafeFont = 'system-sans' | 'inter' | 'be-vietnam-pro' | 'merriweather' | 'plus-jakarta';

export const ALLOWED_SAFE_FONTS: readonly WebsiteSafeFont[] = [
  'system-sans',
  'inter',
  'be-vietnam-pro',
  'merriweather',
  'plus-jakarta',
] as const;

export interface WebsiteTemplateDefinition {
  id: WebsiteTemplateId;
  category: string;
  label: Record<Locale, string>;
  description: Record<Locale, string>;
  primaryColor: string;
  accentColor: string;
  defaultFont: WebsiteSafeFont;
  layoutStyle: 'executive' | 'industrial' | 'grid' | 'editorial' | 'warm' | 'minimal';
  defaultSections: WebsiteSectionKey[];
  previewAccentClass: string;
}

export const WEBSITE_TEMPLATES_12: readonly WebsiteTemplateDefinition[] = [
  {
    id: 'corporate',
    category: 'corporate',
    label: {
      vi: 'Doanh nghiệp / Tập đoàn',
      en: 'Corporate',
      zh: '企业 / 集团',
      ja: 'コーポレート',
      ko: '기업 / 그룹',
    },
    description: {
      vi: 'Hồ sơ năng lực, quản trị, dự án và kết nối B2B.',
      en: 'Executive profile, governance, projects, and B2B inquiries.',
      zh: '企业实力、治理结构、项目与 B2B 合作。',
      ja: '企業情報、ガバナンス、実績、B2B 問い合わせ。',
      ko: '기업 역량, 거버넌스, 프로젝트 및 B2B 문의.',
    },
    primaryColor: '#0F172A',
    accentColor: '#0284C7',
    defaultFont: 'inter',
    layoutStyle: 'executive',
    defaultSections: ['home', 'about', 'projects', 'products', 'news', 'recruitment', 'contact'],
    previewAccentClass: 'from-slate-900 to-sky-700',
  },
  {
    id: 'manufacturing',
    category: 'manufacturing',
    label: {
      vi: 'Sản xuất / Nhà máy',
      en: 'Manufacturing',
      zh: '制造 / 工厂',
      ja: '製造 / 工場',
      ko: '제조 / 공장',
    },
    description: {
      vi: 'Dây chuyền sản xuất, tiêu chuẩn chất lượng, catalogue & RFQ.',
      en: 'Production lines, quality standards, catalogue, and RFQ.',
      zh: '生产线、质量标准、产品手册与询价。',
      ja: '生産ライン、品質基準、カタログ、RFQ。',
      ko: '생산 라인, 품질 기준, 카탈로그 및 RFQ.',
    },
    primaryColor: '#1E293B',
    accentColor: '#EA580C',
    defaultFont: 'be-vietnam-pro',
    layoutStyle: 'industrial',
    defaultSections: ['home', 'about', 'products', 'catalogue', 'projects', 'gallery', 'contact'],
    previewAccentClass: 'from-slate-800 to-orange-600',
  },
  {
    id: 'trading',
    category: 'trading',
    label: {
      vi: 'Thương mại / Xuất nhập khẩu',
      en: 'Trading',
      zh: '贸易 / 进出口',
      ja: '商社 / 貿易',
      ko: '무역 / 유통',
    },
    description: {
      vi: 'Danh mục nguồn hàng B2B, đối tác phân phối và báo giá sỉ.',
      en: 'B2B sourcing catalogs, distribution partners, and wholesale quotes.',
      zh: 'B2B 货源目录、分销伙伴与批发报价。',
      ja: 'B2B 仕入カタログ、流通パートナー、卸見積。',
      ko: 'B2B 소싱 카탈로그, 유통 파트너 및 도매 견적.',
    },
    primaryColor: '#0C4A6E',
    accentColor: '#0D9488',
    defaultFont: 'inter',
    layoutStyle: 'grid',
    defaultSections: ['home', 'products', 'catalogue', 'about', 'projects', 'news', 'contact'],
    previewAccentClass: 'from-sky-900 to-teal-600',
  },
  {
    id: 'retail',
    category: 'retail',
    label: {
      vi: 'Bán lẻ / Showroom',
      en: 'Retail',
      zh: '零售 / 展厅',
      ja: '小売 / ショールーム',
      ko: '소매 / 쇼룸',
    },
    description: {
      vi: 'Trưng bày sản phẩm, liên kết gian hàng BIZBOX và thư viện ảnh.',
      en: 'Product showcase linked to BIZBOX Storefront and gallery.',
      zh: '产品展示、关联 BIZBOX 店铺与图库。',
      ja: '商品紹介、BIZBOX ストア連携、ギャラリー。',
      ko: '상품 진열, BIZBOX 스토어 연동 및 갤러리.',
    },
    primaryColor: '#18181B',
    accentColor: '#E11D48',
    defaultFont: 'plus-jakarta',
    layoutStyle: 'grid',
    defaultSections: ['home', 'products', 'gallery', 'about', 'news', 'contact'],
    previewAccentClass: 'from-zinc-900 to-rose-600',
  },
  {
    id: 'fnb',
    category: 'fnb',
    label: {
      vi: 'F&B / Cà phê / Nhà hàng',
      en: 'F&B',
      zh: '餐饮 / 咖啡',
      ja: '飲食 / カフェ',
      ko: 'F&B / 카페',
    },
    description: {
      vi: 'Không gian thương hiệu, thực đơn/dòng sản phẩm và đặt hàng sỉ.',
      en: 'Brand story, menu/product lines, and wholesale orders.',
      zh: '品牌故事、菜单/产品线与批发订购。',
      ja: 'ブランド紹介、メニュー、法人向け注文。',
      ko: '브랜드 스토리, 메뉴/제품 라인 및 도매 주문.',
    },
    primaryColor: '#451A03',
    accentColor: '#D97706',
    defaultFont: 'merriweather',
    layoutStyle: 'warm',
    defaultSections: ['home', 'about', 'products', 'gallery', 'news', 'contact'],
    previewAccentClass: 'from-amber-950 to-amber-600',
  },
  {
    id: 'real_estate',
    category: 'real_estate',
    label: {
      vi: 'Bất động sản',
      en: 'Real Estate',
      zh: '房地产',
      ja: '不動産',
      ko: '부동산',
    },
    description: {
      vi: 'Giới thiệu dự án, không gian văn phòng, thư viện hình và tư vấn.',
      en: 'Property developments, commercial spaces, gallery, and inquiries.',
      zh: '项目展示、商业空间、图库与咨询预约。',
      ja: '物件紹介、商業スペース、ギャラリー、相談窓口。',
      ko: '프로젝트 소개, 상업 공간, 갤러리 및 상담.',
    },
    primaryColor: '#14532D',
    accentColor: '#B45309',
    defaultFont: 'merriweather',
    layoutStyle: 'editorial',
    defaultSections: ['home', 'projects', 'gallery', 'about', 'news', 'contact'],
    previewAccentClass: 'from-green-950 to-amber-700',
  },
  {
    id: 'travel',
    category: 'travel',
    label: {
      vi: 'Du lịch / Khách sạn',
      en: 'Travel',
      zh: '旅游 / 酒店',
      ja: '旅行 / ホテル',
      ko: '여행 / 호텔',
    },
    description: {
      vi: 'Hành trình trải nghiệm, dịch vụ lưu trú, sự kiện và đặt lịch.',
      en: 'Experiences, hospitality services, events, and booking requests.',
      zh: '行程体验、住宿服务、活动与预订咨询。',
      ja: '体験プラン、宿泊サービス、イベント、予約相談。',
      ko: '여행 경험, 숙박 서비스, 행사 및 예약 문의.',
    },
    primaryColor: '#0E7490',
    accentColor: '#F59E0B',
    defaultFont: 'plus-jakarta',
    layoutStyle: 'editorial',
    defaultSections: ['home', 'products', 'gallery', 'about', 'news', 'contact'],
    previewAccentClass: 'from-cyan-700 to-amber-500',
  },
  {
    id: 'education',
    category: 'education',
    label: {
      vi: 'Giáo dục / Đào tạo',
      en: 'Education',
      zh: '教育 / 培训',
      ja: '教育 / 研修',
      ko: '교육 / 연수',
    },
    description: {
      vi: 'Chương trình học, năng lực giảng dạy, tuyển sinh và tin tức.',
      en: 'Programs, faculty capabilities, admissions, and news.',
      zh: '课程体系、师资能力、招生与新闻。',
      ja: 'プログラム、指導体制、募集、ニュース。',
      ko: '교육 과정, 강사진 역량, 모집 및 뉴스.',
    },
    primaryColor: '#1E3A8A',
    accentColor: '#06B6D4',
    defaultFont: 'be-vietnam-pro',
    layoutStyle: 'minimal',
    defaultSections: ['home', 'about', 'products', 'news', 'recruitment', 'contact'],
    previewAccentClass: 'from-blue-900 to-cyan-500',
  },
  {
    id: 'technology',
    category: 'technology',
    label: {
      vi: 'Công nghệ / SaaS',
      en: 'Technology',
      zh: '科技 / SaaS',
      ja: 'テクノロジー / SaaS',
      ko: '기술 / SaaS',
    },
    description: {
      vi: 'Giải pháp phần mềm, tích hợp API, dự án triển khai & tuyển dụng.',
      en: 'Software solutions, API integrations, case studies, and hiring.',
      zh: '软件方案、API 集成、案例与招聘。',
      ja: 'ソフトウェア、API 連携、導入事例、採用。',
      ko: '소프트웨어 솔루션, API 연동, 구축 사례 및 채용.',
    },
    primaryColor: '#09090B',
    accentColor: '#6366F1',
    defaultFont: 'inter',
    layoutStyle: 'minimal',
    defaultSections: ['home', 'products', 'projects', 'about', 'news', 'recruitment', 'contact'],
    previewAccentClass: 'from-zinc-950 to-indigo-600',
  },
  {
    id: 'logistics',
    category: 'logistics',
    label: {
      vi: 'Logistics / Vận tải',
      en: 'Logistics',
      zh: '物流 / 运输',
      ja: '物流 / 輸送',
      ko: '물류 / 운송',
    },
    description: {
      vi: 'Mạng lưới kho vận, tuyến giao nhận, năng lực đội xe và báo giá.',
      en: 'Warehouse network, freight routes, fleet capabilities, and quotes.',
      zh: '仓储网络、运输线路、车队能力与报价。',
      ja: '倉庫網、輸送ルート、車両能力、見積依頼。',
      ko: '창고 네트워크, 운송 노선, 차량 역량 및 견적.',
    },
    primaryColor: '#0F172A',
    accentColor: '#059669',
    defaultFont: 'inter',
    layoutStyle: 'industrial',
    defaultSections: ['home', 'about', 'products', 'projects', 'catalogue', 'contact'],
    previewAccentClass: 'from-slate-900 to-emerald-600',
  },
  {
    id: 'agriculture',
    category: 'agriculture',
    label: {
      vi: 'Nông nghiệp / Thực phẩm sạch',
      en: 'Agriculture',
      zh: '农业 / 绿色食品',
      ja: '農業 / 食品',
      ko: '농업 / 친환경 식품',
    },
    description: {
      vi: 'Nguồn nguyên liệu, truy xuất cơ bản, sản phẩm mùa vụ và xuất khẩu.',
      en: 'Origin story, basic traceability, seasonal items, and exports.',
      zh: '原产地介绍、基础溯源、时令产品与出口。',
      ja: '産地紹介、トレーサビリティ、季節商品、輸出。',
      ko: '원산지 소개, 기본 이력관리, 제철 상품 및 수출.',
    },
    primaryColor: '#14532D',
    accentColor: '#65A30D',
    defaultFont: 'be-vietnam-pro',
    layoutStyle: 'warm',
    defaultSections: ['home', 'about', 'products', 'gallery', 'catalogue', 'contact'],
    previewAccentClass: 'from-green-900 to-lime-600',
  },
  {
    id: 'professional_services',
    category: 'professional_services',
    label: {
      vi: 'Dịch vụ chuyên môn / Tư vấn',
      en: 'Professional Services',
      zh: '专业服务 / 咨询',
      ja: '専門サービス / コンサル',
      ko: '전문 서비스 / 컨설팅',
    },
    description: {
      vi: 'Tư vấn doanh nghiệp, kế toán, pháp lý, marketing và đặt lịch hẹn.',
      en: 'Advisory, accounting, legal, marketing services, and booking.',
      zh: '企业咨询、财税、法务、营销服务与预约。',
      ja: '経営相談、会計、法務、マーケティング、相談予約。',
      ko: '기업 자문, 회계, 법무, 마케팅 서비스 및 예약.',
    },
    primaryColor: '#1E1B4B',
    accentColor: '#0284C7',
    defaultFont: 'merriweather',
    layoutStyle: 'executive',
    defaultSections: ['home', 'about', 'products', 'projects', 'news', 'recruitment', 'contact'],
    previewAccentClass: 'from-indigo-950 to-sky-600',
  },
];

export const FREE_WEBSITE_PLAN_ENTITLEMENT = {
  planCode: 'free_basic_v26',
  label: 'Free Basic Website Plan',
  maxWebsitesPerApprovedOrg: 1,
  priceVnd: 0,
  cardRequired: false,
  liveBillingEnabled: false,
  maxPages: 10,
  maxStorageMb: 25,
  maxMonthlyViews: 10000,
  allowsPathRouting: true,
  allowsStandardTemplates: true,
  allowsCustomDomainActivation: false, // Gated by LIVE_CUSTOM_DOMAINS=false + TXT ownership verification
  allowsPaidAddons: false, // Gated by LIVE_WEBSITE_PAID_ADDONS=false
} as const;

export const RESERVED_WEBSITE_SLUGS = new Set([
  'admin',
  'api',
  'auth',
  'login',
  'logout',
  'signup',
  'register',
  'wiki',
  'help',
  'onboarding',
  'business-hub',
  'website-factory',
  'website-builder',
  'site',
  'bizbox',
  'nexo',
  'dashboard',
  'settings',
  'billing',
  'pricing',
  'sitemap',
  'robots',
  'static',
  'assets',
  'public',
  'www',
  'mail',
]);

export function normalizeWebsiteSlug(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 63);
}

export function validateWebsiteSlug(slug: string): { ok: boolean; normalized: string; error?: string } {
  const normalized = normalizeWebsiteSlug(slug);
  if (normalized.length < 3) {
    return { ok: false, normalized, error: 'SLUG_TOO_SHORT' };
  }
  if (RESERVED_WEBSITE_SLUGS.has(normalized)) {
    return { ok: false, normalized, error: 'SLUG_RESERVED' };
  }
  if (!/^[a-z0-9][a-z0-9-]{1,61}[a-z0-9]$/.test(normalized)) {
    return { ok: false, normalized, error: 'SLUG_INVALID_FORMAT' };
  }
  return { ok: true, normalized };
}

/**
 * Strips arbitrary HTML tags, inline event handlers, script/style blocks, and
 * dangerous URI schemes from CMS plain-text fields. Output is always plain text
 * intended for safe React JSX text rendering (never dangerouslySetInnerHTML).
 */
export function sanitizePlainText(input: unknown, maxLength = 2000): string {
  const raw = String(input ?? '');
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, '')
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\bon[a-z]+\s*=/gi, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/vbscript\s*:/gi, '')
    .replace(/data\s*:\s*text\/html/gi, '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

export function detectUnsafeMarkup(input: unknown): boolean {
  const raw = String(input ?? '');
  return /<\s*(script|iframe|object|embed|svg|style)\b|javascript\s*:|vbscript\s*:|data\s*:\s*text\/html|\bon[a-z]+\s*=/i.test(
    raw
  );
}

export function isPrivateOrLoopbackHost(host: string): boolean {
  const h = host.toLowerCase().trim().replace(/^\[|\]$/g, '');
  if (!h) return true;
  if (h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal')) return true;
  if (h === '::1' || h === '0.0.0.0' || h === '169.254.169.254') return true;
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10 || a === 127 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  return false;
}

export function sanitizeSafeUrl(input: unknown, options?: { allowRelative?: boolean }): string {
  const raw = String(input ?? '').trim();
  if (!raw) return '';
  if (detectUnsafeMarkup(raw)) return '';
  if (options?.allowRelative && /^\/(?!\/)[a-zA-Z0-9/_-]*$/.test(raw)) {
    return raw.slice(0, 300);
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return '';
    if (isPrivateOrLoopbackHost(parsed.hostname)) return '';
    return parsed.toString().slice(0, 500);
  } catch {
    return '';
  }
}

export function sanitizeHexColor(input: unknown, fallback: string): string {
  const raw = String(input ?? '').trim();
  return /^#[0-9a-fA-F]{6}$/.test(raw) ? raw.toUpperCase() : fallback;
}

export function validateWebsiteDomain(rawDomain: string): {
  ok: boolean;
  normalized: string;
  error?: string;
} {
  const normalized = String(rawDomain || '')
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/\.$/, '');
  if (!normalized || normalized.length > 253) {
    return { ok: false, normalized, error: 'DOMAIN_INVALID_LENGTH' };
  }
  if (isPrivateOrLoopbackHost(normalized)) {
    return { ok: false, normalized, error: 'DOMAIN_PRIVATE_OR_SSRF_BLOCKED' };
  }
  if (
    normalized === 'bizbox-nine.vercel.app' ||
    normalized === 'bizboxvietnam.com' ||
    normalized.endsWith('.bizboxvietnam.com')
  ) {
    return { ok: false, normalized, error: 'DOMAIN_PLATFORM_RESERVED' };
  }
  const labels = normalized.split('.');
  if (labels.length < 2) {
    return { ok: false, normalized, error: 'DOMAIN_MISSING_TLD' };
  }
  for (const label of labels) {
    if (!/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(label)) {
      return { ok: false, normalized, error: 'DOMAIN_INVALID_LABEL' };
    }
  }
  return { ok: true, normalized };
}

export function canProvisionWebsite(input: {
  orgApproved: boolean;
  existingWebsiteCountForOrg: number;
  planLimit?: number;
}): { allowed: boolean; reason?: 'ORG_NOT_APPROVED' | 'FREE_PLAN_LIMIT_REACHED' } {
  if (!input.orgApproved) {
    return { allowed: false, reason: 'ORG_NOT_APPROVED' };
  }
  const limit = input.planLimit ?? FREE_WEBSITE_PLAN_ENTITLEMENT.maxWebsitesPerApprovedOrg;
  if (input.existingWebsiteCountForOrg >= limit) {
    return { allowed: false, reason: 'FREE_PLAN_LIMIT_REACHED' };
  }
  return { allowed: true };
}

export function canPublishWebsite(input: {
  orgApproved: boolean;
  actorIsOwnerOrAdmin: boolean;
  currentStatus: WebsitePublicationStatus;
  hasSafeContent: boolean;
}): { allowed: boolean; reason?: string } {
  if (!input.actorIsOwnerOrAdmin) {
    return { allowed: false, reason: 'FORBIDDEN_NOT_OWNER_OR_ADMIN' };
  }
  if (!input.orgApproved) {
    return { allowed: false, reason: 'ORG_NOT_APPROVED_NO_AUTO_PUBLISH' };
  }
  if (input.currentStatus === 'suspended') {
    return { allowed: false, reason: 'WEBSITE_SUSPENDED_BY_ADMIN' };
  }
  if (!input.hasSafeContent) {
    return { allowed: false, reason: 'UNSAFE_CONTENT_DETECTED' };
  }
  return { allowed: true };
}

export interface WebsiteCmsItem {
  id: string;
  title: string;
  summary: string;
  category?: string;
  priceLabel?: string;
  imageUrl?: string;
  dateLabel?: string;
}

export interface WebsiteCmsContent {
  siteTitle: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  aboutSummary: string;
  products: WebsiteCmsItem[];
  catalogueItems: WebsiteCmsItem[];
  galleryItems: WebsiteCmsItem[];
  projects: WebsiteCmsItem[];
  newsItems: WebsiteCmsItem[];
  recruitmentItems: WebsiteCmsItem[];
  contact: {
    phone: string;
    zalo: string;
    facebookUrl: string;
    email: string;
    address: string;
  };
  branding: {
    logoUrl: string;
    bannerUrl: string;
    primaryColor: string;
    accentColor: string;
    fontFamily: WebsiteSafeFont;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    canonicalPath: string;
  };
  enabledSections: WebsiteSectionKey[];
}

export interface WebsiteRevisionEntry {
  revisionNumber: number;
  savedAt: string;
  savedBy: string;
  note: string;
  templateId: WebsiteTemplateId;
  content: WebsiteCmsContent;
}

export interface CoreBusinessProfileInput {
  orgId: string;
  legalName: string;
  displayName: string;
  orgApproved: boolean;
  verifiedBadge: boolean;
  provinceName: string;
  storefrontSlug: string;
  // Strictly non-public fields — MUST NEVER leak into public projection
  internalTaxId?: string;
  internalKycNote?: string;
  privateVerificationDocPaths?: string[];
  adminReviewNote?: string;
}

export interface UnifiedPublicSiteProjection {
  orgId: string;
  slug: string;
  templateId: WebsiteTemplateId;
  publicationStatus: WebsitePublicationStatus;
  robotsMeta: 'index,follow' | 'noindex,nofollow';
  isTestFixture: boolean;
  publicBusinessProfile: {
    displayName: string;
    verifiedBadge: boolean;
    provinceName: string;
    storefrontPath: string;
    business360Path: string;
  };
  cmsContent: WebsiteCmsContent;
}

export function sanitizeCmsContent(input: Partial<WebsiteCmsContent>, fallback: WebsiteCmsContent): WebsiteCmsContent {
  const cleanItems = (list: unknown, max = 12): WebsiteCmsItem[] => {
    if (!Array.isArray(list)) return [];
    return list.slice(0, max).map((raw, idx) => {
      const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
      return {
        id: sanitizePlainText(obj.id || `item-${idx + 1}`, 60) || `item-${idx + 1}`,
        title: sanitizePlainText(obj.title, 120),
        summary: sanitizePlainText(obj.summary, 400),
        category: sanitizePlainText(obj.category, 60) || undefined,
        priceLabel: sanitizePlainText(obj.priceLabel, 60) || undefined,
        imageUrl: sanitizeSafeUrl(obj.imageUrl) || undefined,
        dateLabel: sanitizePlainText(obj.dateLabel, 40) || undefined,
      };
    }).filter((x) => x.title.length > 0);
  };

  const rawFont = String(input.branding?.fontFamily || fallback.branding.fontFamily) as WebsiteSafeFont;
  const safeFont: WebsiteSafeFont = ALLOWED_SAFE_FONTS.includes(rawFont) ? rawFont : 'system-sans';
  const validSections = new Set<WebsiteSectionKey>([
    'home',
    'about',
    'products',
    'catalogue',
    'gallery',
    'projects',
    'news',
    'recruitment',
    'contact',
  ]);
  const requestedSections = Array.isArray(input.enabledSections)
    ? input.enabledSections.filter((s): s is WebsiteSectionKey => validSections.has(s as WebsiteSectionKey))
    : fallback.enabledSections;

  return {
    siteTitle: sanitizePlainText(input.siteTitle ?? fallback.siteTitle, 120) || fallback.siteTitle,
    tagline: sanitizePlainText(input.tagline ?? fallback.tagline, 180),
    heroHeadline: sanitizePlainText(input.heroHeadline ?? fallback.heroHeadline, 180),
    heroSubheadline: sanitizePlainText(input.heroSubheadline ?? fallback.heroSubheadline, 400),
    aboutSummary: sanitizePlainText(input.aboutSummary ?? fallback.aboutSummary, 1800),
    products: input.products !== undefined ? cleanItems(input.products) : fallback.products,
    catalogueItems: input.catalogueItems !== undefined ? cleanItems(input.catalogueItems) : fallback.catalogueItems,
    galleryItems: input.galleryItems !== undefined ? cleanItems(input.galleryItems) : fallback.galleryItems,
    projects: input.projects !== undefined ? cleanItems(input.projects) : fallback.projects,
    newsItems: input.newsItems !== undefined ? cleanItems(input.newsItems) : fallback.newsItems,
    recruitmentItems: input.recruitmentItems !== undefined ? cleanItems(input.recruitmentItems) : fallback.recruitmentItems,
    contact: {
      phone: sanitizePlainText(input.contact?.phone ?? fallback.contact.phone, 40),
      zalo: sanitizePlainText(input.contact?.zalo ?? fallback.contact.zalo, 120),
      facebookUrl: sanitizeSafeUrl(input.contact?.facebookUrl ?? fallback.contact.facebookUrl),
      email: sanitizePlainText(input.contact?.email ?? fallback.contact.email, 160),
      address: sanitizePlainText(input.contact?.address ?? fallback.contact.address, 260),
    },
    branding: {
      logoUrl: sanitizeSafeUrl(input.branding?.logoUrl ?? fallback.branding.logoUrl),
      bannerUrl: sanitizeSafeUrl(input.branding?.bannerUrl ?? fallback.branding.bannerUrl),
      primaryColor: sanitizeHexColor(input.branding?.primaryColor, fallback.branding.primaryColor),
      accentColor: sanitizeHexColor(input.branding?.accentColor, fallback.branding.accentColor),
      fontFamily: safeFont,
    },
    seo: {
      metaTitle: sanitizePlainText(input.seo?.metaTitle ?? fallback.seo.metaTitle, 70),
      metaDescription: sanitizePlainText(input.seo?.metaDescription ?? fallback.seo.metaDescription, 180),
      canonicalPath: sanitizeSafeUrl(input.seo?.canonicalPath ?? fallback.seo.canonicalPath, { allowRelative: true }) || fallback.seo.canonicalPath,
    },
    enabledSections: requestedSections.length > 0 ? requestedSections : ['home', 'about', 'contact'],
  };
}

/**
 * Separates (a) core business profile, (b) public fields, (c) CMS content,
 * and strictly EXCLUDES (d) internal/KYC non-public verification data.
 */
export function buildUnifiedPublicSiteData(params: {
  core: CoreBusinessProfileInput;
  slug: string;
  templateId: WebsiteTemplateId;
  publicationStatus: WebsitePublicationStatus;
  cmsContent: WebsiteCmsContent;
  isTestFixture: boolean;
}): UnifiedPublicSiteProjection {
  const isPublished = params.publicationStatus === 'published' && params.core.orgApproved;
  return {
    orgId: params.core.orgId,
    slug: params.slug,
    templateId: params.templateId,
    publicationStatus: params.publicationStatus,
    robotsMeta: isPublished ? 'index,follow' : 'noindex,nofollow',
    isTestFixture: params.isTestFixture,
    publicBusinessProfile: {
      displayName: sanitizePlainText(params.core.displayName, 140),
      verifiedBadge: Boolean(params.core.verifiedBadge && params.core.orgApproved),
      provinceName: sanitizePlainText(params.core.provinceName, 100),
      storefrontPath: `/company/${normalizeWebsiteSlug(params.core.storefrontSlug || params.slug)}`,
      business360Path: '/business-360',
    },
    cmsContent: sanitizeCmsContent(params.cmsContent, params.cmsContent),
  };
}

export function createRevisionSnapshot(params: {
  existingRevisions: WebsiteRevisionEntry[];
  templateId: WebsiteTemplateId;
  content: WebsiteCmsContent;
  savedBy: string;
  note: string;
  maxRevisions?: number;
}): WebsiteRevisionEntry[] {
  const nextNumber = params.existingRevisions.reduce((m, r) => Math.max(m, r.revisionNumber), 0) + 1;
  const entry: WebsiteRevisionEntry = {
    revisionNumber: nextNumber,
    savedAt: new Date().toISOString(),
    savedBy: sanitizePlainText(params.savedBy, 80) || 'owner',
    note: sanitizePlainText(params.note, 160) || `Revision #${nextNumber}`,
    templateId: params.templateId,
    content: JSON.parse(JSON.stringify(params.content)) as WebsiteCmsContent,
  };
  const limit = params.maxRevisions ?? 20;
  return [entry, ...params.existingRevisions].slice(0, limit);
}

export function rollbackToRevision(
  revisions: WebsiteRevisionEntry[],
  revisionNumber: number
): { ok: true; templateId: WebsiteTemplateId; content: WebsiteCmsContent } | { ok: false; error: string } {
  const target = revisions.find((r) => r.revisionNumber === revisionNumber);
  if (!target) {
    return { ok: false, error: 'REVISION_NOT_FOUND' };
  }
  return {
    ok: true,
    templateId: target.templateId,
    content: JSON.parse(JSON.stringify(target.content)) as WebsiteCmsContent,
  };
}

export function escapeXml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildPublishedSitemapXml(
  baseUrl: string,
  websites: Array<{ slug: string; publicationStatus: WebsitePublicationStatus; updatedAt: string }>
): string {
  const safeBase = baseUrl.replace(/\/+$/, '');
  const published = websites.filter((w) => w.publicationStatus === 'published' && validateWebsiteSlug(w.slug).ok);
  const rows = published.map((w) => {
    const loc = escapeXml(`${safeBase}/site/${w.slug}`);
    const lastmod = escapeXml((w.updatedAt || new Date().toISOString()).slice(0, 10));
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.7</priority>\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}\n</urlset>`;
}

/**
 * NEXO Ecosystem V26 Contract Registry
 * Wraps canonical ECOSYSTEM_CONNECTORS without mutating its length (remains 9).
 */
export const V26_NEXO_TARGET_IDS = [
  'nexo-one',
  'nexo-erp',
  'vinaoffice',
  'socivi',
  'vietsource',
  'viecai',
  'ntrip',
  'nestra',
] as const;

export type NexoConnectorId = (typeof V26_NEXO_TARGET_IDS)[number];

export interface NexoV26ContractSpec {
  connectorId: NexoConnectorId;
  name: string;
  apiContractVersion: 'v26.0-draft';
  baseContractVersion: string;
  webhookHeader: 'X-Bizbox-Signature-256';
  idempotencyHeader: 'X-Idempotency-Key';
  orgMappingField: 'organization_id';
  externalIdField: 'external_id';
  defaultState: 'not_configured' | 'disabled' | 'mock_only';
  liveSyncEnabled: false;
  crossDomainTokenSharing: false;
  retryPolicy: { maxRetries: number; backoffMs: number; deadLetterQueue: true };
  consentScopes: string[];
  requiredEnvVars: string[];
}

export function getNexoEcosystemV26Contracts(): NexoV26ContractSpec[] {
  const byId = new Map<string, ConnectorDefinition>(ECOSYSTEM_CONNECTORS.map((c) => [c.id, c]));
  return V26_NEXO_TARGET_IDS.map((id) => {
    const base = byId.get(id);
    return {
      connectorId: id,
      name: base?.name ?? id.toUpperCase(),
      apiContractVersion: 'v26.0-draft',
      baseContractVersion: base?.contractVersion ?? 'v1.0.0-draft',
      webhookHeader: 'X-Bizbox-Signature-256',
      idempotencyHeader: 'X-Idempotency-Key',
      orgMappingField: 'organization_id',
      externalIdField: 'external_id',
      defaultState: base?.adapterMode === 'disabled' ? 'disabled' : 'not_configured',
      liveSyncEnabled: false,
      crossDomainTokenSharing: false,
      retryPolicy: {
        maxRetries: base?.retryPolicy.maxRetries ?? 3,
        backoffMs: base?.retryPolicy.backoffMs ?? 1500,
        deadLetterQueue: true,
      },
      consentScopes: base?.domains.slice(0, 4) ?? ['org_profile_read'],
      requiredEnvVars: base?.requiredEnvVars ?? [],
    };
  });
}

export interface CustomerZeroTestTenant {
  orgId: string;
  slug: string;
  legalName: string;
  displayName: string;
  templateId: WebsiteTemplateId;
  provinceName: string;
  orgApproved: boolean;
  verifiedBadge: boolean;
  isTestFixture: true;
  fixtureDisclaimer: string;
}

/**
 * Isolated Customer Zero test fixtures.
 * Zero fabricated revenue, legal claims, or unverified product catalogs.
 */
export const V26_CUSTOMER_ZERO_TENANTS: readonly CustomerZeroTestTenant[] = [
  {
    orgId: '00000000-0000-4000-8000-0000000000a6',
    slug: 'ag-investment-test',
    legalName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG',
    displayName: 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG (Test Fixture)',
    templateId: 'corporate',
    provinceName: 'TP. Hồ Chí Minh',
    orgApproved: true,
    verifiedBadge: false,
    isTestFixture: true,
    fixtureDisclaimer: 'Dữ liệu kiểm thử cô lập V26 cho doanh nghiệp — không chứa số liệu tài chính hay tuyên bố pháp lý chưa xác minh.',
  },
  {
    orgId: '00000000-0000-4000-8000-0000000000b1',
    slug: 'roar-coffee-test',
    legalName: 'ROAR Coffee',
    displayName: 'ROAR Coffee (Customer Zero Test Fixture)',
    templateId: 'fnb',
    provinceName: 'TP. Hồ Chí Minh',
    orgApproved: true,
    verifiedBadge: false,
    isTestFixture: true,
    fixtureDisclaimer: 'Chờ thương hiệu phê duyệt hình ảnh, bảng giá và thông tin sản phẩm chính thức (awaiting_approved_assets).',
  },
];

export function buildDefaultCmsContent(tenant: {
  slug: string;
  displayName: string;
  templateId: WebsiteTemplateId;
  provinceName: string;
}): WebsiteCmsContent {
  const tpl = WEBSITE_TEMPLATES_12.find((t) => t.id === tenant.templateId) ?? WEBSITE_TEMPLATES_12[0];
  const isAg = tenant.slug === 'ag-investment-test';
  const isRoar = tenant.slug === 'roar-coffee-test';

  return {
    siteTitle: isRoar ? 'ROAR Coffee' : isAg ? 'CÔNG TY CỔ PHẦN ĐẦU TƯ AG' : tenant.displayName,
    tagline: isRoar
      ? 'Khơi bản lĩnh. Đậm chất riêng.'
      : isAg
      ? 'Hạ tầng kết nối, đầu tư và vận hành doanh nghiệp B2B'
      : tpl.description.vi,
    heroHeadline: tenant.displayName,
    heroSubheadline: isRoar
      ? 'Igniting Courage. Defining Character. · Bản nháp BIZBOX (giữ nguyên tên miền chính thức roarcoffee.vn).'
      : isAg
      ? `Đơn vị vận hành BIZBOX 360 · Kết nối thương mại B2B (${tenant.provinceName}).`
      : `Hồ sơ doanh nghiệp & kết nối B2B trên BIZBOX 360 (${tenant.provinceName}).`,
    aboutSummary: isRoar
      ? 'Bản nháp giới thiệu thương hiệu ROAR Coffee trên BIZBOX 360. Danh mục sản phẩm, bảng giá và hình ảnh chính thức đang chờ xuất từ nguồn ROAR Coffee V3 đã phê duyệt. Website chính thức tại https://roarcoffee.vn/ được giữ nguyên.'
      : isAg
      ? 'Bản nháp hồ sơ doanh nghiệp CÔNG TY CỔ PHẦN ĐẦU TƯ AG — pháp nhân vận hành BIZBOX 360. Mã số thuế, địa chỉ trụ sở chi tiết, logo chính thức và danh mục dịch vụ đang chờ chủ sở hữu xác nhận trước khi xuất bản.'
      : 'Nội dung giới thiệu đang ở trạng thái bản nháp kiểm thử. Chủ doanh nghiệp có thể cập nhật trực tiếp thông tin đã xác minh trước khi xuất bản.',
    products: [],
    catalogueItems: [],
    galleryItems: [],
    projects: [],
    newsItems: [],
    recruitmentItems: [],
    contact: {
      phone: '',
      zalo: '',
      facebookUrl: '',
      email: isRoar ? 'hello@roarcoffee.vn' : isAg ? 'taminhnghia.com@gmail.com' : '',
      address: tenant.provinceName,
    },
    branding: {
      logoUrl: '',
      bannerUrl: '',
      primaryColor: isRoar ? '#00552B' : tpl.primaryColor,
      accentColor: isRoar ? '#B45309' : tpl.accentColor,
      fontFamily: tpl.defaultFont,
    },
    seo: {
      metaTitle: (isRoar ? 'ROAR Coffee (Draft)' : tenant.displayName).slice(0, 70),
      metaDescription: isRoar
        ? 'Bản nháp ROAR Coffee trên BIZBOX 360 — Khơi bản lĩnh. Đậm chất riêng. Website chính thức: https://roarcoffee.vn/.'
        : `Trang giới thiệu doanh nghiệp ${tenant.displayName} trên hệ sinh thái BIZBOX 360.`.slice(0, 180),
      canonicalPath: `/site/${tenant.slug}`,
    },
    enabledSections: [...tpl.defaultSections],
  };
}
