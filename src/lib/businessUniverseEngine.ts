/**
 * BIZBOX 360 V10.1 — Business Data Universe Engine (Phases 121, 131, 137, 138, 140)
 * Pure deterministic analytics, honest target-vs-actual shortfall calculations,
 * downloadable formula-safe CSV templates, and bulk import validation.
 */
import { SEED_BRANDS, SEED_PRODUCTS, SEED_RENTALS, SEED_SERVICES, SEED_SPACES } from '../data/seed.js';
import { SEED_BUSINESS_CLUBS, SEED_COMPANIES, SEED_TRADE_OPPORTUNITIES } from '../data/ecosystemSeed.js';
import { SEED_UNIFIED_EVENTS } from '../data/bizbox360Seed.js';
import { INDUSTRY_SECTORS, MASTER_DATA_DOMAINS } from '../data/businessUniverseTaxonomies.js';
import {
  CONTACT_SPHERE_TEMPLATES,
  EVENT_COMMUNITY_TEMPLATES,
  POWER_TEAM_TEMPLATES_V101,
  PRODUCT_SPHERE_TEMPLATES,
  SUPPLY_CHAIN_TEMPLATES,
  TRADE_OPPORTUNITY_TEMPLATES,
} from '../data/businessUniverseTemplates.js';
import {
  BRAND_ENCYCLOPEDIA,
  DISTRIBUTION_RELATIONS,
  ENTREPRENEUR_DIRECTORY,
  FACTORY_ATLAS,
  KNOWLEDGE_ARTICLES,
  MEDIA_PROVENANCE_REGISTRY,
  VIETNAM_GEO_NODES,
} from '../data/businessUniverseEntities.js';
import type { DataClassification, MasterDomainId } from '../data/businessUniverseTypes';
import { escapeCsvCell } from './bizbox360Engine.js';

export interface ExpansionMetricRow {
  domainLabel: string;
  target: number;
  actual: number;
  shortfall: number;
  classificationBreakdown: Partial<Record<DataClassification, number>>;
  note: string;
}

export function computeUniverseInventory(): {
  totalDomains: number;
  rows: ExpansionMetricRow[];
  totalSubcategories: number;
  generatedAt: string;
} {
  const totalSubcategories = INDUSTRY_SECTORS.reduce((s, ind) => s + ind.subcategories.length, 0);

  const countBy = <T extends { classification: DataClassification }>(items: T[]) => {
    const out: Partial<Record<DataClassification, number>> = {};
    for (const item of items) {
      out[item.classification] = (out[item.classification] || 0) + 1;
    }
    return out;
  };

  const makeRow = (
    domainLabel: string,
    target: number,
    actual: number,
    classificationBreakdown: Partial<Record<DataClassification, number>>,
    note: string
  ): ExpansionMetricRow => ({
    domainLabel,
    target,
    actual,
    shortfall: Math.max(0, target - actual),
    classificationBreakdown,
    note,
  });

  const rows: ExpansionMetricRow[] = [
    makeRow('Industry Sectors (MD01)', 40, INDUSTRY_SECTORS.length, countBy(INDUSTRY_SECTORS), 'Hệ phân loại thương mại đa ngôn ngữ vi/en/zh/ja (chưa gán mã VSIC chưa kiểm chứng).'),
    makeRow('Subcategories (MD02)', 300, totalSubcategories, { PUBLIC_REFERENCE: totalSubcategories }, 'Phân ngành cấp 2 trải đều trên 40 nhóm ngành.'),
    makeRow('Companies (MD04)', 500, SEED_COMPANIES.length, { DEMO: SEED_COMPANIES.length }, 'Không bịa 500 DN thật — sẵn sàng import CSV/XLSX qua Data Studio.'),
    makeRow('Entrepreneurs (MD05)', 100, ENTREPRENEUR_DIRECTORY.length, countBy(ENTREPRENEUR_DIRECTORY), 'Hồ sơ tự nguyện có consent.'),
    makeRow('Brands (MD06)', 200, BRAND_ENCYCLOPEDIA.length, countBy(BRAND_ENCYCLOPEDIA), 'Gồm ROAR Coffee Roastery ở trạng thái PENDING_VERIFICATION.'),
    makeRow('Products (MD13)', 3000, SEED_PRODUCTS.length, { DEMO: SEED_PRODUCTS.length }, 'Catalog canonical đang chạy DEMO — hỗ trợ bulk import 3,000+ SKU.'),
    makeRow('Services (MD19)', 500, SEED_SERVICES.length, { DEMO: SEED_SERVICES.length }, 'Phân biệt rõ mẫu dịch vụ và báo giá nhà cung cấp thật.'),
    makeRow('Factories (MD08)', 100, FACTORY_ATLAS.length, countBy(FACTORY_ATLAS), 'Không bịa công suất hoặc chứng nhận nhà máy.'),
    makeRow('Offices & Spaces (MD21)', 200, SEED_SPACES.length, { DEMO: SEED_SPACES.length }, 'Kèm tọa độ khu vực xấp xỉ trên OpenStreetMap.'),
    makeRow('Rental Equipment (MD20)', 50, SEED_RENTALS.length, { DEMO: SEED_RENTALS.length }, 'Dữ liệu minh họa BIZBOX Rental.'),
    makeRow('Vietnam Geo Nodes (MD23)', 63, VIETNAM_GEO_NODES.length, countBy(VIETNAM_GEO_NODES), 'Các thành phố, KCN và cụm logistics tham khảo cấp khu vực.'),
    makeRow('Contact Sphere Templates (MD25)', 50, CONTACT_SPHERE_TEMPLATES.length, countBy(CONTACT_SPHERE_TEMPLATES), 'Đủ 50 mẫu hệ sinh thái khách hàng bổ trợ.'),
    makeRow('Product Sphere Templates (MD26)', 100, PRODUCT_SPHERE_TEMPLATES.length, countBy(PRODUCT_SPHERE_TEMPLATES), 'Đủ 100 mẫu hệ sinh thái sản phẩm mở.'),
    makeRow('Power Team Templates (MD27)', 30, POWER_TEAM_TEMPLATES_V101.length, countBy(POWER_TEAM_TEMPLATES_V101), 'Đủ 30 mẫu đội ngũ giải pháp phối hợp (chưa phải đội đã xác minh).'),
    makeRow('Supply Chain Templates (MD28)', 30, SUPPLY_CHAIN_TEMPLATES.length, countBy(SUPPLY_CHAIN_TEMPLATES), 'Đủ 30 mẫu chuỗi cung ứng 5 công đoạn.'),
    makeRow('Trade Opportunity Templates (MD31)', 100, TRADE_OPPORTUNITY_TEMPLATES.length, countBy(TRADE_OPPORTUNITY_TEMPLATES), '100 mẫu biểu tái sử dụng — tách biệt hoàn toàn khỏi nhu cầu mua thật.'),
    makeRow('Event & Community Templates (MD32/33)', 100, EVENT_COMMUNITY_TEMPLATES.length, countBy(EVENT_COMMUNITY_TEMPLATES), '30 IMP + 70 mẫu sự kiện/cộng đồng (không chứa dữ liệu y tế).'),
    makeRow('Knowledge Articles (MD39)', 100, KNOWLEDGE_ARTICLES.length, countBy(KNOWLEDGE_ARTICLES), 'Bài hướng dẫn nội bộ gốc — không bịa nguồn trích dẫn bên ngoài.'),
  ];

  return {
    totalDomains: MASTER_DATA_DOMAINS.length,
    rows,
    totalSubcategories,
    generatedAt: '2026-12-22',
  };
}

export function getIndustryMetrics(slug: string) {
  const sector = INDUSTRY_SECTORS.find((s) => s.slug === slug);
  if (!sector) return null;

  const contactSpheres = CONTACT_SPHERE_TEMPLATES.filter((cs) => sector.linkedContactSphereCodes.includes(cs.code));
  const productSpheres = PRODUCT_SPHERE_TEMPLATES.filter((ps) => ps.industrySlug === slug);
  const powerTeams = POWER_TEAM_TEMPLATES_V101.filter((pt) => pt.industrySlug === slug);
  const supplyChains = SUPPLY_CHAIN_TEMPLATES.filter((sc) => sc.industrySlug === slug);
  const brands = BRAND_ENCYCLOPEDIA.filter((b) => b.industrySlugs.includes(slug));
  const factories = FACTORY_ATLAS.filter((f) => f.industrySlug === slug);
  const opportunityTemplates = TRADE_OPPORTUNITY_TEMPLATES.filter((t) => t.industrySlug === slug);
  const articles = KNOWLEDGE_ARTICLES.filter((k) => k.industrySlug === slug);

  // Fuzzy match companies/products/services from existing seed catalogs without fabricating links
  const kw = [sector.labels.vi.toLowerCase(), sector.labels.en.toLowerCase()];
  const companies = SEED_COMPANIES.filter((c) =>
    kw.some((k) => c.dna.industries.join(' ').toLowerCase().includes(k) || c.description.toLowerCase().includes(k))
  );
  const products = SEED_PRODUCTS.filter((p) =>
    kw.some((k) => p.category.toLowerCase().includes(k) || p.name.toLowerCase().includes(k))
  );
  const services = SEED_SERVICES.filter((sv) =>
    kw.some((k) => sv.category.toLowerCase().includes(k) || sv.name.toLowerCase().includes(k))
  );

  return {
    sector,
    contactSpheres,
    productSpheres,
    powerTeams,
    supplyChains,
    brands,
    factories,
    opportunityTemplates,
    articles,
    companies,
    products,
    services,
    events: SEED_UNIFIED_EVENTS.slice(0, 3),
    geoNodes: VIETNAM_GEO_NODES.slice(0, 5),
  };
}

export function buildBusinessInsights() {
  const byGroup = [
    { group: 'Nông nghiệp & F&B', count: INDUSTRY_SECTORS.filter((s) => s.group === 'agriculture_food').length },
    { group: 'Công nghiệp & SX', count: INDUSTRY_SECTORS.filter((s) => s.group === 'industrial_mfg').length },
    { group: 'Văn phòng & CNTT', count: INDUSTRY_SECTORS.filter((s) => s.group === 'office_tech').length },
    { group: 'Dịch vụ chuyên môn', count: INDUSTRY_SECTORS.filter((s) => s.group === 'services_pro').length },
    { group: 'Thương mại & Đời sống', count: INDUSTRY_SECTORS.filter((s) => s.group === 'commerce_life').length },
  ];

  const geoByRegion = [
    { region: 'Miền Bắc', count: VIETNAM_GEO_NODES.filter((g) => g.region === 'Bắc').length },
    { region: 'Miền Trung', count: VIETNAM_GEO_NODES.filter((g) => g.region === 'Trung').length },
    { region: 'Miền Nam', count: VIETNAM_GEO_NODES.filter((g) => g.region === 'Nam').length },
  ];

  const totalRoles = POWER_TEAM_TEMPLATES_V101.reduce((s, p) => s + p.requiredRoles.length, 0);
  const filledRoles = POWER_TEAM_TEMPLATES_V101.reduce((s, p) => s + p.requiredRoles.filter((r) => r.filledDemo).length, 0);

  return {
    byGroup,
    geoByRegion,
    totals: {
      industries: INDUSTRY_SECTORS.length,
      companiesDemo: SEED_COMPANIES.length,
      brands: BRAND_ENCYCLOPEDIA.length,
      productsDemo: SEED_PRODUCTS.length,
      servicesDemo: SEED_SERVICES.length,
      clubsDemo: SEED_BUSINESS_CLUBS.length,
      opportunitiesDemo: SEED_TRADE_OPPORTUNITIES.length,
      factories: FACTORY_ATLAS.length,
      distributions: DISTRIBUTION_RELATIONS.length,
      mediaRecords: MEDIA_PROVENANCE_REGISTRY.length,
      legacyBrandsCount: SEED_BRANDS.length,
    },
    powerTeamRoleCoverage: { totalRoles, filledRoles, openGapRoles: totalRoles - filledRoles },
    reportingDate: '2026-12-22',
    disclaimer: 'Phản ánh độ phủ dữ liệu hiện có trong BIZBOX (DEMO_MODE) — không đại diện thống kê quy mô thị trường quốc gia.',
  };
}

export const DOMAIN_TEMPLATE_COLUMNS: Partial<Record<MasterDomainId, string[]>> = {
  MD01: ['code', 'slug', 'label_vi', 'label_en', 'label_zh', 'label_ja', 'group', 'classification', 'source_url'],
  MD04: ['id', 'slug', 'legal_name', 'trading_name', 'tax_code', 'city', 'industry_slug', 'classification', 'source_url'],
  MD05: ['id', 'full_name', 'title', 'public_affiliations', 'expertise', 'consent_confirmed', 'classification'],
  MD06: ['id', 'slug', 'name', 'origin_country', 'owner_name', 'industry_slug', 'mall_verified', 'classification', 'source_url'],
  MD08: ['id', 'name', 'industry_slug', 'province', 'industrial_park', 'oem_odm', 'classification', 'source_url'],
  MD13: ['sku', 'name', 'brand_slug', 'category_slug', 'unit', 'spec', 'reference_price_vnd', 'classification', 'source_url'],
  MD19: ['id', 'name', 'category', 'pricing_mode', 'service_area', 'classification', 'source_url'],
  MD22: ['id', 'name', 'kind', 'region', 'province', 'lat', 'lng', 'historical_aliases', 'classification', 'source_url'],
  MD38: ['id', 'asset_path', 'title', 'source_kind', 'owner', 'license', 'attribution', 'retrieved_date', 'classification'],
};

export function generateMasterDataTemplateCsv(domainId: MasterDomainId): string {
  const cols = DOMAIN_TEMPLATE_COLUMNS[domainId] || ['id', 'name', 'classification', 'source_url', 'notes'];
  const sampleRow = cols.map((c) => {
    if (c === 'classification') return 'PENDING_VERIFICATION';
    if (c === 'consent_confirmed') return 'true';
    if (c === 'mall_verified' || c === 'oem_odm') return 'false';
    if (c === 'source_url') return 'https://example.invalid/source-required';
    return `sample_${c}`;
  });
  return '\uFEFF' + [cols.map(escapeCsvCell).join(','), sampleRow.map(escapeCsvCell).join(',')].join('\r\n');
}

export interface BulkValidationResult {
  totalRows: number;
  validRows: Record<string, string>[];
  errors: { rowIndex: number; message: string }[];
  duplicateKeys: string[];
}

export function validateBulkImportRecords(
  domainId: MasterDomainId,
  rows: Record<string, string>[],
  existingKeys: Set<string> = new Set()
): BulkValidationResult {
  const requiredKey = domainId === 'MD13' ? 'sku' : domainId === 'MD01' ? 'code' : 'id';
  const seen = new Set<string>(Array.from(existingKeys).map((k) => k.trim().toLowerCase()));
  const validRows: Record<string, string>[] = [];
  const errors: { rowIndex: number; message: string }[] = [];
  const duplicateKeys: string[] = [];

  rows.slice(0, 500).forEach((rawRow, idx) => {
    // Strip prototype-pollution keys
    const row: Record<string, string> = {};
    for (const [k, v] of Object.entries(rawRow)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      row[k.trim()] = String(v ?? '').trim();
    }

    const pk = row[requiredKey] || row.id || row.code || row.sku || '';
    if (!pk) {
      errors.push({ rowIndex: idx + 1, message: `Thiếu khóa định danh bắt buộc (${requiredKey}).` });
      return;
    }
    const normPk = pk.toLowerCase();
    if (seen.has(normPk)) {
      duplicateKeys.push(pk);
      errors.push({ rowIndex: idx + 1, message: `Trùng khóa định danh "${pk}".` });
      return;
    }
    if (domainId === 'MD05' && row.consent_confirmed?.toLowerCase() !== 'true') {
      errors.push({ rowIndex: idx + 1, message: `Hồ sơ doanh nhân "${pk}" thiếu xác nhận đồng thuận (consent_confirmed=true).` });
      return;
    }
    if (domainId === 'MD06' && row.mall_verified?.toLowerCase() === 'true' && !row.source_url) {
      errors.push({ rowIndex: idx + 1, message: `Thương hiệu "${pk}" không thể đánh dấu mall_verified khi thiếu source_url.` });
      return;
    }
    seen.add(normPk);
    validRows.push(row);
  });

  return {
    totalRows: Math.min(rows.length, 500),
    validRows,
    errors,
    duplicateKeys,
  };
}
