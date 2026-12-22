import type {
  CompanyOnboardingDraft,
  CompanyRecord,
  ContactSphere,
  DataProvenance,
  NetworkMember,
  PowerTeamTemplate,
  ProductSphere,
  ReferralCompensationTerms,
  ReferralRecord,
} from '../data/ecosystemTypes';

export interface DnaMatchResult {
  company: CompanyRecord;
  reasons: string[];
  matchKind: 'complementary' | 'shared_sphere' | 'supply_chain' | 'same_region';
}

/**
 * Deterministic Business DNA Matching Engine (zero API keys, zero fabricated percentages).
 * Explicitly explains why two companies are recommended for human review before any outreach.
 */
export function matchCompaniesByDna(
  source: CompanyRecord,
  candidates: CompanyRecord[],
  spheres: ContactSphere[],
  productSpheres: ProductSphere[]
): DnaMatchResult[] {
  const results: DnaMatchResult[] = [];
  const srcContactSet = new Set(source.contactSphereIds);
  const srcProdSet = new Set(source.productSphereIds);
  const srcNeedText = source.dna.currentNeeds.join(' ').toLowerCase();

  for (const cand of candidates) {
    if (cand.id === source.id) continue;
    const reasons: string[] = [];
    let matchKind: DnaMatchResult['matchKind'] = 'same_region';

    const sharedContact = cand.contactSphereIds.filter((id) => srcContactSet.has(id));
    if (sharedContact.length > 0 && cand.templateType !== source.templateType) {
      const names = sharedContact
        .map((id) => spheres.find((s) => s.id === id)?.code || id)
        .join(', ');
      reasons.push(`Đối tác bổ trợ cùng phục vụ khách hàng trong Contact Sphere: ${names}`);
      matchKind = 'complementary';
    } else if (sharedContact.length > 0) {
      const names = sharedContact
        .map((id) => spheres.find((s) => s.id === id)?.code || id)
        .join(', ');
      reasons.push(`Cùng thuộc Contact Sphere: ${names}`);
      matchKind = 'shared_sphere';
    }

    const sharedProd = cand.productSphereIds.filter((id) => srcProdSet.has(id));
    if (sharedProd.length > 0) {
      const names = sharedProd
        .map((id) => productSpheres.find((p) => p.id === id)?.nameVi || id)
        .join(', ');
      reasons.push(`Liên quan cùng nhóm sản phẩm (Product Sphere): ${names}`);
    }

    const matchedNeed = cand.dna.productsServices.find((ps) =>
      srcNeedText.includes(ps.toLowerCase().split(' ')[0])
    );
    if (matchedNeed) {
      reasons.push(`Có năng lực đáp ứng nhu cầu đang tìm: "${matchedNeed}"`);
      matchKind = 'supply_chain';
    }

    if (cand.region === source.region) {
      reasons.push(`Cùng khu vực hoạt động (${cand.region})`);
    }

    if (reasons.length > 0) {
      results.push({ company: cand, reasons, matchKind });
    }
  }

  return results.sort((a, b) => b.reasons.length - a.reasons.length);
}

/**
 * Duplicate Referral Attribution Check (protects against accidental double payouts/claims).
 */
export function detectDuplicateReferral(
  existing: ReferralRecord[],
  candidate: Pick<ReferralRecord, 'fromMemberId' | 'toCompanyId' | 'prospectLabel'>
): ReferralRecord | undefined {
  const normProspect = candidate.prospectLabel.trim().toLowerCase();
  return existing.find(
    (r) =>
      r.status !== 'lost' &&
      r.status !== 'closed' &&
      r.toCompanyId === candidate.toCompanyId &&
      r.prospectLabel.trim().toLowerCase() === normProspect
  );
}

export interface SettlementBreakdown {
  confirmedValueVnd: number;
  grossReferrerFeeVnd: number;
  cappedReferrerFeeVnd: number;
  platformServiceFeeVnd: number;
  refundAdjustmentVnd: number;
  netReferrerSettlementVnd: number;
  supplierNetRevenueVnd: number;
  isMlmAllowed: false;
}

/**
 * Single-tier commercial referral calculation (no multi-level recruitment compensation).
 */
export function calculateReferralSettlement(
  confirmedValueVnd: number,
  terms: ReferralCompensationTerms
): SettlementBreakdown {
  const safeValue = Math.max(0, Math.round(confirmedValueVnd || 0));
  const safeRefund = Math.max(0, Math.min(safeValue, Math.round(terms.refundAdjustmentVnd || 0)));
  const effectiveBase = Math.max(0, safeValue - safeRefund);

  let grossReferrerFeeVnd = 0;
  if (terms.model === 'fixed_fee' || terms.model === 'qualified_lead') {
    grossReferrerFeeVnd = Math.max(0, Math.round(terms.fixedFeeVnd || 0));
  } else {
    grossReferrerFeeVnd = Math.round((effectiveBase * Math.max(0, Math.min(25, terms.ratePercent))) / 100);
  }

  const cappedReferrerFeeVnd =
    terms.capVnd > 0 ? Math.min(grossReferrerFeeVnd, Math.round(terms.capVnd)) : grossReferrerFeeVnd;
  const platformServiceFeeVnd = Math.round(
    (cappedReferrerFeeVnd * Math.max(0, Math.min(30, terms.platformFeePercent))) / 100
  );
  const netReferrerSettlementVnd = Math.max(0, cappedReferrerFeeVnd - platformServiceFeeVnd);
  const supplierNetRevenueVnd = Math.max(0, effectiveBase - cappedReferrerFeeVnd);

  return {
    confirmedValueVnd: safeValue,
    grossReferrerFeeVnd,
    cappedReferrerFeeVnd,
    platformServiceFeeVnd,
    refundAdjustmentVnd: safeRefund,
    netReferrerSettlementVnd,
    supplierNetRevenueVnd,
    isMlmAllowed: false,
  };
}

/**
 * Generates RFC 6350 compatible vCard content for Digital Business Card downloads.
 */
export function generateVCard(member: NetworkMember, company?: CompanyRecord): string {
  const esc = (s: string) => s.replace(/[\r\n]+/g, ' ').replace(/;/g, '\\;').replace(/,/g, '\\,');
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `FN:${esc(member.fullName)}`,
    `TITLE:${esc(member.title)}`,
    company ? `ORG:${esc(company.tradingName)}` : '',
    `NOTE:${esc(member.bio)}`,
    `ADR;TYPE=WORK:;;${esc(member.city)};;;Vietnam`,
    member.sharePhonePublic ? `TEL;TYPE=WORK:${esc(member.phoneMasked)}` : '',
    `X-BIZBOX-REFERRAL:${esc(member.referralCode)}`,
    'END:VCARD',
  ].filter(Boolean);
  return lines.join('\r\n');
}

export interface GraphNode {
  id: string;
  label: string;
  kind: 'company' | 'contact_sphere' | 'power_team';
  color: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  from: string;
  to: string;
  relation: string;
  provenance: DataProvenance;
}

/**
 * Unified Business Knowledge Graph builder (zero paid graph DB required).
 */
export function buildBusinessGraph(
  companies: CompanyRecord[],
  spheres: ContactSphere[],
  powerTeams: PowerTeamTemplate[]
): { nodes: GraphNode[]; edges: GraphEdge[] } {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];

  const activeSpheres = spheres.slice(0, 6);
  const activeTeams = powerTeams.slice(0, 3);

  companies.forEach((c, i) => {
    const angle = (i / Math.max(1, companies.length)) * Math.PI * 2;
    nodes.push({
      id: c.id,
      label: c.tradingName,
      kind: 'company',
      color: c.logoColor,
      x: 50 + Math.cos(angle) * 28,
      y: 50 + Math.sin(angle) * 30,
    });
  });

  activeSpheres.forEach((s, i) => {
    nodes.push({
      id: s.id,
      label: `${s.code} ${s.name}`,
      kind: 'contact_sphere',
      color: '#155EEF',
      x: 16 + (i % 2) * 68,
      y: 16 + Math.floor(i / 2) * 32,
    });
  });

  activeTeams.forEach((pt, i) => {
    nodes.push({
      id: pt.id,
      label: pt.name,
      kind: 'power_team',
      color: '#FF7500',
      x: 28 + i * 22,
      y: 88,
    });
  });

  const nodeIds = new Set(nodes.map((n) => n.id));
  companies.forEach((c) => {
    c.contactSphereIds.forEach((sid) => {
      if (nodeIds.has(sid)) {
        edges.push({
          id: `${c.id}-${sid}`,
          from: c.id,
          to: sid,
          relation: 'Member Of',
          provenance: c.provenance,
        });
      }
    });
    c.powerTeamIds.forEach((tid) => {
      if (nodeIds.has(tid)) {
        edges.push({
          id: `${c.id}-${tid}`,
          from: c.id,
          to: tid,
          relation: 'Collaborates In',
          provenance: c.isDemo ? 'demo' : 'company_declared',
        });
      }
    });
  });

  // Connect complementary company pairs sharing a sphere
  for (let i = 0; i < companies.length; i += 1) {
    for (let j = i + 1; j < companies.length; j += 1) {
      const a = companies[i];
      const b = companies[j];
      const sharesSphere = a.contactSphereIds.some((id) => b.contactSphereIds.includes(id));
      if (sharesSphere && a.templateType !== b.templateType) {
        edges.push({
          id: `comp-${a.id}-${b.id}`,
          from: a.id,
          to: b.id,
          relation: 'Complements (Suggested)',
          provenance: 'suggested',
        });
      }
    }
  }

  return { nodes, edges };
}

export function computeCompanyCompleteness(draft: Partial<CompanyOnboardingDraft>): number {
  const checks = [
    Boolean(draft.legalName?.trim()),
    Boolean(draft.tradingName?.trim()),
    Boolean(draft.city?.trim()),
    Boolean(draft.industry?.trim()),
    Boolean(draft.description?.trim()),
    Boolean(draft.productsServices?.trim()),
    Boolean(draft.idealCustomerProfile?.trim()),
    Boolean((draft.contactSphereIds?.length ?? 0) > 0),
    Boolean(draft.verificationDocRef?.trim()),
  ];
  return Math.round((checks.filter(Boolean).length / checks.length) * 100);
}
