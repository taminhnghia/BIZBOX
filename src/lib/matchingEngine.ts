/**
 * BIZBOX 360 V11.0 — Explainable Business Matching & AI Discovery Guard (Phases 156–160)
 *
 * Pure deterministic matching across:
 * - Industries (IND01..IND40)
 * - Products & Services
 * - Contact Spheres (CS001..CS050)
 * - Product Spheres (PS001..PS100)
 * - Power Teams (PT01..PT30)
 * - Supply Chains (SC01..SC30)
 *
 * Every recommendation includes weighted score breakdown, explicit plain-language reasons,
 * and provenance disclosure. AI discovery guard prevents fabricated verification or pricing facts.
 */
import { INDUSTRY_SECTORS } from '../data/businessUniverseTaxonomies.js';
import {
  CONTACT_SPHERE_TEMPLATES,
  POWER_TEAM_TEMPLATES_V101,
  PRODUCT_SPHERE_TEMPLATES,
  SUPPLY_CHAIN_TEMPLATES,
  TRADE_OPPORTUNITY_TEMPLATES,
} from '../data/businessUniverseTemplates.js';
import { SEED_COMPANIES } from '../data/ecosystemSeed.js';
import { SEED_PRODUCTS, SEED_SELLERS, SEED_SERVICES } from '../data/seed.js';
import { classifySupplierRole, getSupplierRoleLabelVi, type SupplierRoleClass } from './catalogScaleEngine.js';
import { normalizeVietnamese } from './search.js';
import { slugify } from './router.js';

export interface MatchExplanation {
  factor: 'industry' | 'contact_sphere' | 'product_sphere' | 'supply_chain' | 'location' | 'keyword' | 'role';
  weight: number;
  detail: string;
}

export interface ExplainableMatchItem {
  id: string;
  entityType: 'company' | 'supplier' | 'product' | 'service' | 'power_team' | 'supply_chain' | 'trade_template';
  title: string;
  subtitle: string;
  score: number; // 0..100 deterministic weighted score
  provenance: 'demo' | 'owner_managed' | 'suggested_template';
  supplierRole?: SupplierRoleClass;
  supplierRoleLabel?: string;
  reasons: MatchExplanation[];
  routePath: string;
}

export interface MatchingQueryInput {
  query?: string;
  industrySlug?: string;
  city?: string;
  preferredRole?: SupplierRoleClass | 'all';
  limit?: number;
}

export function runExplainableMatching(input: MatchingQueryInput): {
  querySummary: string;
  generatedAt: string;
  disclaimer: string;
  matchedIndustries: { code: string; slug: string; labelVi: string }[];
  matchedContactSpheres: { code: string; name: string }[];
  matchedProductSpheres: { code: string; name: string }[];
  recommendations: ExplainableMatchItem[];
} {
  const qNorm = normalizeVietnamese(input.query || '').trim();
  const qTokens = qNorm ? qNorm.split(/\s+/).filter((t) => t.length >= 2) : [];
  const cityNorm = normalizeVietnamese(input.city || '').trim();
  const limit = Math.max(1, Math.min(50, input.limit || 20));

  const matchedIndustries = INDUSTRY_SECTORS.filter((s) => {
    if (input.industrySlug && s.slug === input.industrySlug) return true;
    if (!qTokens.length) return false;
    const blob = normalizeVietnamese(`${s.labels.vi} ${s.labels.en} ${s.subcategories.join(' ')}`);
    return qTokens.some((tok) => blob.includes(tok));
  }).slice(0, 6);

  const industrySlugs = new Set(matchedIndustries.map((s) => s.slug));
  if (input.industrySlug) industrySlugs.add(input.industrySlug);

  const matchedContactSpheres = CONTACT_SPHERE_TEMPLATES.filter((cs) => {
    if (matchedIndustries.some((s) => s.linkedContactSphereCodes.includes(cs.code))) return true;
    if (!qTokens.length) return false;
    const blob = normalizeVietnamese(`${cs.name} ${cs.nameVi} ${cs.complementaryCategories.join(' ')}`);
    return qTokens.some((tok) => blob.includes(tok));
  }).slice(0, 6);

  const matchedProductSpheres = PRODUCT_SPHERE_TEMPLATES.filter((ps) => {
    if (industrySlugs.has(ps.industrySlug)) return true;
    if (!qTokens.length) return false;
    const blob = normalizeVietnamese(`${ps.name} ${ps.nameVi} ${ps.rolesSupported.join(' ')}`);
    return qTokens.some((tok) => blob.includes(tok));
  }).slice(0, 6);

  const items: ExplainableMatchItem[] = [];

  // 1. Companies (DEMO)
  for (const co of SEED_COMPANIES) {
    const reasons: MatchExplanation[] = [];
    let score = 0;
    const blob = normalizeVietnamese(`${co.tradingName} ${co.description} ${co.dna.industries.join(' ')} ${co.dna.productsServices.join(' ')}`);

    if (qTokens.length > 0) {
      const hits = qTokens.filter((t) => blob.includes(t));
      if (hits.length > 0) {
        const w = Math.min(45, hits.length * 18);
        score += w;
        reasons.push({ factor: 'keyword', weight: w, detail: `Khớp từ khóa: ${hits.join(', ')}` });
      }
    }
    if (matchedIndustries.some((s) => blob.includes(normalizeVietnamese(s.labels.vi)) || blob.includes(normalizeVietnamese(s.labels.en)))) {
      score += 30;
      reasons.push({ factor: 'industry', weight: 30, detail: 'Khớp lĩnh vực hoạt động trong Business DNA' });
    }
    if (co.contactSphereIds.some((id) => matchedContactSpheres.some((cs) => cs.code === id || cs.name.toLowerCase().includes(id.toLowerCase())))) {
      score += 15;
      reasons.push({ factor: 'contact_sphere', weight: 15, detail: 'Thuộc Contact Sphere bổ trợ liên quan' });
    }
    if (cityNorm && normalizeVietnamese(co.city).includes(cityNorm)) {
      score += 15;
      reasons.push({ factor: 'location', weight: 15, detail: `Cùng khu vực: ${co.city}` });
    }
    if (score > 0 || (!qTokens.length && !input.industrySlug)) {
      items.push({
        id: co.id,
        entityType: 'company',
        title: co.tradingName,
        subtitle: `${co.city} · ${co.dna.industries.slice(0, 2).join(', ')}`,
        score: Math.min(100, score || 35),
        provenance: 'demo',
        reasons: reasons.length > 0 ? reasons : [{ factor: 'industry', weight: 35, detail: 'Hồ sơ doanh nghiệp mẫu trong danh bạ' }],
        routePath: `/company/${co.slug}`,
      });
    }
  }

  // 2. Suppliers / Products (with explicit manufacturer vs authorized distributor vs trader role)
  for (const prod of SEED_PRODUCTS) {
    const prodBlob = normalizeVietnamese(`${prod.name} ${prod.category} ${prod.shortSpec}`);
    const hits = qTokens.filter((t) => prodBlob.includes(t));
    for (const offer of prod.offers) {
      const seller = SEED_SELLERS.find((s) => s.id === offer.sellerId);
      const role = classifySupplierRole(seller);
      if (input.preferredRole && input.preferredRole !== 'all' && role !== input.preferredRole) continue;

      const reasons: MatchExplanation[] = [];
      let score = 0;
      if (hits.length > 0) {
        const w = Math.min(50, hits.length * 20);
        score += w;
        reasons.push({ factor: 'keyword', weight: w, detail: `Sản phẩm khớp: ${hits.join(', ')}` });
      }
      if (input.preferredRole && input.preferredRole !== 'all' && role === input.preferredRole) {
        score += 25;
        reasons.push({ factor: 'role', weight: 25, detail: `Đúng vai trò nguồn cung: ${getSupplierRoleLabelVi(role)}` });
      }
      if (offer.channel === 'mall' || offer.channel === 'factory') {
        score += 10;
        reasons.push({ factor: 'supply_chain', weight: 10, detail: `Kênh cung ứng: ${offer.channel.toUpperCase()} (MOQ ${offer.moq})` });
      }
      if (score > 0) {
        items.push({
          id: `${prod.id}:${offer.id}`,
          entityType: 'supplier',
          title: `${prod.name} — ${seller?.name || offer.sellerId}`,
          subtitle: `${getSupplierRoleLabelVi(role)} · SKU ${offer.sku} · MOQ ${offer.moq}`,
          score: Math.min(100, score),
          provenance: 'demo',
          supplierRole: role,
          supplierRoleLabel: getSupplierRoleLabelVi(role),
          reasons,
          routePath: `/product/${prod.slug}`,
        });
      }
    }
  }

  // 3. Services
  for (const sv of SEED_SERVICES) {
    const blob = normalizeVietnamese(`${sv.name} ${sv.category} ${sv.slaNote}`);
    const hits = qTokens.filter((t) => blob.includes(t));
    if (hits.length > 0) {
      const score = Math.min(90, 25 + hits.length * 20);
      items.push({
        id: sv.id,
        entityType: 'service',
        title: sv.name,
        subtitle: `${sv.category} · ${sv.pricingMode}`,
        score,
        provenance: 'demo',
        reasons: [{ factor: 'keyword', weight: score, detail: `Dịch vụ khớp từ khóa: ${hits.join(', ')}` }],
        routePath: `/services/${slugify(sv.name)}`,
      });
    }
  }

  // 4. Power Teams & Supply Chains
  for (const pt of POWER_TEAM_TEMPLATES_V101) {
    if (industrySlugs.has(pt.industrySlug) || (qTokens.length > 0 && qTokens.some((t) => normalizeVietnamese(pt.name).includes(t)))) {
      items.push({
        id: pt.id,
        entityType: 'power_team',
        title: `[Mẫu] ${pt.name}`,
        subtitle: `${pt.requiredRoles.length} vai trò phối hợp (${pt.industrySlug})`,
        score: 72,
        provenance: 'suggested_template',
        reasons: [{ factor: 'contact_sphere', weight: 72, detail: 'Đội ngũ giải pháp mẫu gắn với ngành phù hợp' }],
        routePath: '/templates',
      });
    }
  }
  for (const sc of SUPPLY_CHAIN_TEMPLATES) {
    if (industrySlugs.has(sc.industrySlug) || (qTokens.length > 0 && qTokens.some((t) => normalizeVietnamese(sc.nameVi || sc.name).includes(t)))) {
      items.push({
        id: sc.id,
        entityType: 'supply_chain',
        title: `[Mẫu] ${sc.nameVi || sc.name}`,
        subtitle: `${sc.stages.length} công đoạn chuỗi cung ứng`,
        score: 68,
        provenance: 'suggested_template',
        reasons: [{ factor: 'supply_chain', weight: 68, detail: 'Chuỗi cung ứng tham khảo theo ngành' }],
        routePath: `/industry/${sc.industrySlug}/supply-chain`,
      });
    }
  }
  for (const tr of TRADE_OPPORTUNITY_TEMPLATES.slice(0, 40)) {
    if (industrySlugs.has(tr.industrySlug)) {
      items.push({
        id: tr.id,
        entityType: 'trade_template',
        title: tr.title,
        subtitle: `Biểu mẫu RFQ/Cơ hội (${tr.category}) — không phải nhu cầu mua thật`,
        score: 55,
        provenance: 'suggested_template',
        reasons: [{ factor: 'product_sphere', weight: 55, detail: 'Mẫu cơ hội giao thương tái sử dụng' }],
        routePath: '/templates',
      });
      break;
    }
  }

  items.sort((a, b) => b.score - a.score);

  return {
    querySummary: input.query?.trim() || input.industrySlug || 'Khám phá toàn hệ sinh thái (DEMO)',
    generatedAt: new Date().toISOString(),
    disclaimer:
      'Gợi ý kết nối được tính toán minh bạch từ quy tắc dữ liệu (DEMO/Template). Không tự động tạo xác minh doanh nghiệp, giá thương mại hoặc quan hệ đối tác thật.',
    matchedIndustries: matchedIndustries.map((s) => ({ code: s.code, slug: s.slug, labelVi: s.labels.vi })),
    matchedContactSpheres: matchedContactSpheres.map((cs) => ({ code: cs.code, name: cs.name })),
    matchedProductSpheres: matchedProductSpheres.map((ps) => ({ code: ps.code, name: ps.name })),
    recommendations: items.slice(0, limit),
  };
}

/**
 * Guard against AI-assisted discovery fabricating verification badges or commercial claims.
 */
export function sanitizeAiDiscoveryOutput(rawText: string): {
  safeText: string;
  flaggedClaims: string[];
  disclaimer: string;
} {
  const flagged: string[] = [];
  const patterns: { re: RegExp; reason: string }[] = [
    { re: /đã được chứng nhận iso thật|cam kết chính hãng 100%|xác thực mall hoàn toàn/i, reason: 'Tuyên bố xác minh chưa có bằng chứng kiểm duyệt.' },
    { re: /roar coffee.{0,40}(đã xác thực|mall verified|chính hãng)/i, reason: 'ROAR Coffee Roastery đang ở trạng thái PENDING_VERIFICATION.' },
    { re: /lợi nhuận đảm bảo|hoa hồng đa cấp|chiết khấu mlm/i, reason: 'Hệ thống nghiêm cấm nội dung cam kết lợi nhuận/MLM.' },
  ];

  let safeText = rawText.trim();
  for (const p of patterns) {
    if (p.re.test(safeText)) {
      flagged.push(p.reason);
      safeText = safeText.replace(p.re, '[Đã ẩn tuyên bố chưa kiểm chứng]');
    }
  }

  return {
    safeText,
    flaggedClaims: flagged,
    disclaimer:
      'AI chỉ hỗ trợ tổng hợp và gợi ý có kiểm soát. Mọi thông tin xác minh, giá sỉ và chứng nhận phải được kiểm tra từ hồ sơ gốc có bằng chứng.',
  };
}
