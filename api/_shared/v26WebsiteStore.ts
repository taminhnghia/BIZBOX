/**
 * BIZBOX 360 V26.0 — Shared Business Website Factory & NEXO Server Store
 *
 * - Strictly isolates DEMO_MODE in-memory sandbox from Production Supabase.
 * - Pre-seeds isolated Customer Zero test fixtures (AG Investment & ROAR Coffee)
 *   as draft sites only — zero fabricated products, revenue, or legal claims.
 * - Fails closed outside DEMO_MODE when Supabase credentials are absent.
 */
import crypto from 'node:crypto';
import {
  FREE_WEBSITE_PLAN_ENTITLEMENT,
  V26_CUSTOMER_ZERO_TENANTS,
  buildDefaultCmsContent,
  getNexoEcosystemV26Contracts,
  type NexoConnectorId,
  type WebsiteCmsContent,
  type WebsitePublicationStatus,
  type WebsiteRevisionEntry,
  type WebsiteTemplateId,
} from '../../src/lib/v26WebsiteFactoryEngine.ts';

export interface StoredBusinessWebsite {
  id: string;
  orgId: string;
  ownerUserId: string | null;
  idempotencyKey: string;
  slug: string;
  planCode: 'free_basic_v26';
  templateId: WebsiteTemplateId;
  publicationStatus: WebsitePublicationStatus;
  orgApproved: boolean;
  autoPublished: false;
  liveBillingEnabled: false;
  currentRevision: number;
  monthlyViews: number;
  publicProfile: {
    displayName: string;
    verifiedBadge: boolean;
    provinceName: string;
    storefrontSlug: string;
  };
  cmsContent: WebsiteCmsContent;
  revisions: WebsiteRevisionEntry[];
  isTestFixture: boolean;
  isDemo: boolean;
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredWebsiteDomain {
  id: string;
  websiteId: string;
  orgId: string;
  domainName: string;
  verificationMethod: 'dns_txt';
  verificationToken: string;
  verificationStatus: 'pending_verification' | 'verified' | 'failed' | 'revoked';
  liveActivationEnabled: false;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StoredWebsiteLead {
  id: string;
  websiteId: string;
  orgId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  senderCompany: string;
  message: string;
  consentGranted: true;
  sourcePath: string;
  leadStatus: 'new' | 'contacted' | 'qualified' | 'closed' | 'spam';
  isDemo: boolean;
  createdAt: string;
}

export interface StoredNexoConnection {
  id: string;
  orgId: string;
  connectorId: NexoConnectorId;
  externalId: string;
  contractVersion: 'v26.0-draft';
  connectionState: 'not_configured' | 'pending_verification' | 'mock_only' | 'connected' | 'disabled';
  consentGranted: boolean;
  consentScopes: string[];
  hmacSecretConfigured: boolean;
  liveSyncEnabled: false;
  crossDomainTokenSharing: false;
  lastIdempotencyKey: string | null;
  retryCount: number;
  updatedBy: string | null;
  updatedAt: string;
}

type FetchFn = typeof fetch;
let testFetchOverride: FetchFn | null = null;
export function setV26FetchForTests(fn: FetchFn | null) {
  testFetchOverride = fn;
}
function getFetch(): FetchFn {
  return testFetchOverride ?? fetch;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function isValidV26Uuid(val: unknown): boolean {
  return UUID_REGEX.test(String(val ?? '').trim());
}
export function makeV26Uuid(): string {
  return crypto.randomUUID();
}
export function makeDomainVerificationToken(): string {
  return `bizbox-site-verification=${crypto.randomBytes(16).toString('hex')}`;
}

export function getSupabaseRestConfig(): { url: string; key: string } | null {
  const url = String(process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const key = String(process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url.startsWith('https://') || !key) return null;
  return { url, key };
}

// Strictly DEMO_MODE-only in-memory collections
const demoWebsites = new Map<string, StoredBusinessWebsite>();
const demoDomains = new Map<string, StoredWebsiteDomain>();
const demoLeads: StoredWebsiteLead[] = [];
const demoNexoConnections = new Map<string, StoredNexoConnection>();

let seededDemo = false;

function seedDemoFixturesInternal() {
  const now = new Date().toISOString();
  for (const tenant of V26_CUSTOMER_ZERO_TENANTS) {
    const websiteId = tenant.slug === 'ag-investment-test'
      ? '00000000-0000-4000-8000-0000000026a1'
      : '00000000-0000-4000-8000-0000000026b1';
    const cms = buildDefaultCmsContent({
      slug: tenant.slug,
      displayName: tenant.displayName,
      templateId: tenant.templateId,
      provinceName: tenant.provinceName,
    });
    const site: StoredBusinessWebsite = {
      id: websiteId,
      orgId: tenant.orgId,
      ownerUserId: tenant.orgId,
      idempotencyKey: `demo-seed-${tenant.slug}`,
      slug: tenant.slug,
      planCode: 'free_basic_v26',
      templateId: tenant.templateId,
      publicationStatus: 'draft',
      orgApproved: tenant.orgApproved,
      autoPublished: false,
      liveBillingEnabled: false,
      currentRevision: 1,
      monthlyViews: 0,
      publicProfile: {
        displayName: tenant.displayName,
        verifiedBadge: tenant.verifiedBadge,
        provinceName: tenant.provinceName,
        storefrontSlug: tenant.slug,
      },
      cmsContent: cms,
      revisions: [
        {
          revisionNumber: 1,
          savedAt: now,
          savedBy: 'system-seed',
          note: 'Initial draft fixture (no auto-publish)',
          templateId: tenant.templateId,
          content: JSON.parse(JSON.stringify(cms)) as WebsiteCmsContent,
        },
      ],
      isTestFixture: true,
      isDemo: true,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    demoWebsites.set(site.id, site);

    for (const contract of getNexoEcosystemV26Contracts()) {
      const key = `${tenant.orgId}:${contract.connectorId}`;
      demoNexoConnections.set(key, {
        id: makeV26Uuid(),
        orgId: tenant.orgId,
        connectorId: contract.connectorId,
        externalId: '',
        contractVersion: 'v26.0-draft',
        connectionState: contract.defaultState,
        consentGranted: false,
        consentScopes: [],
        hmacSecretConfigured: false,
        liveSyncEnabled: false,
        crossDomainTokenSharing: false,
        lastIdempotencyKey: null,
        retryCount: 0,
        updatedBy: null,
        updatedAt: now,
      });
    }
  }
  seededDemo = true;
}

export function ensureDemoSeeded() {
  if (!seededDemo) {
    seedDemoFixturesInternal();
  }
}

export function resetDemoWebsiteStoreForTests() {
  demoWebsites.clear();
  demoDomains.clear();
  demoLeads.length = 0;
  demoNexoConnections.clear();
  seededDemo = false;
  seedDemoFixturesInternal();
}

export function listDemoWebsites(): StoredBusinessWebsite[] {
  ensureDemoSeeded();
  return [...demoWebsites.values()].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getDemoWebsiteById(id: string): StoredBusinessWebsite | undefined {
  ensureDemoSeeded();
  return demoWebsites.get(id);
}

export function getDemoWebsiteBySlug(slug: string): StoredBusinessWebsite | undefined {
  ensureDemoSeeded();
  const target = slug.trim().toLowerCase();
  return [...demoWebsites.values()].find((w) => w.slug === target);
}

export function getDemoWebsiteByOrgId(orgId: string): StoredBusinessWebsite | undefined {
  ensureDemoSeeded();
  return [...demoWebsites.values()].find((w) => w.orgId === orgId);
}

export function saveDemoWebsite(site: StoredBusinessWebsite): StoredBusinessWebsite {
  ensureDemoSeeded();
  demoWebsites.set(site.id, site);
  return site;
}

export function listDemoDomains(orgId?: string): StoredWebsiteDomain[] {
  ensureDemoSeeded();
  const all = [...demoDomains.values()];
  return (orgId ? all.filter((d) => d.orgId === orgId) : all).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getDemoDomainByName(domainName: string): StoredWebsiteDomain | undefined {
  ensureDemoSeeded();
  const target = domainName.trim().toLowerCase();
  return [...demoDomains.values()].find((d) => d.domainName === target);
}

export function saveDemoDomain(domain: StoredWebsiteDomain): StoredWebsiteDomain {
  ensureDemoSeeded();
  demoDomains.set(domain.id, domain);
  return domain;
}

export function listDemoLeads(orgId?: string): StoredWebsiteLead[] {
  ensureDemoSeeded();
  return (orgId ? demoLeads.filter((l) => l.orgId === orgId) : [...demoLeads]).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
}

export function saveDemoLead(lead: StoredWebsiteLead): StoredWebsiteLead {
  ensureDemoSeeded();
  demoLeads.unshift(lead);
  return lead;
}

export function listDemoNexoConnections(orgId?: string): StoredNexoConnection[] {
  ensureDemoSeeded();
  const all = [...demoNexoConnections.values()];
  return orgId ? all.filter((c) => c.orgId === orgId) : all;
}

export function saveDemoNexoConnection(conn: StoredNexoConnection): StoredNexoConnection {
  ensureDemoSeeded();
  demoNexoConnections.set(`${conn.orgId}:${conn.connectorId}`, conn);
  return conn;
}

export function buildWebsiteAdminSummary(params: {
  websites: StoredBusinessWebsite[];
  domains: StoredWebsiteDomain[];
  leads: StoredWebsiteLead[];
  nexoConnections: StoredNexoConnection[];
}) {
  return {
    totalWebsites: params.websites.length,
    draftCount: params.websites.filter((w) => w.publicationStatus === 'draft').length,
    publishedCount: params.websites.filter((w) => w.publicationStatus === 'published').length,
    unpublishedCount: params.websites.filter((w) => w.publicationStatus === 'unpublished').length,
    suspendedCount: params.websites.filter((w) => w.publicationStatus === 'suspended').length,
    templatesCount: 12,
    domainsTotal: params.domains.length,
    domainsVerified: params.domains.filter((d) => d.verificationStatus === 'verified').length,
    leadsCount: params.leads.length,
    totalMonthlyViews: params.websites.reduce((sum, w) => sum + (w.monthlyViews || 0), 0),
    freePlanQuotas: {
      planCode: FREE_WEBSITE_PLAN_ENTITLEMENT.planCode,
      maxWebsitesPerApprovedOrg: FREE_WEBSITE_PLAN_ENTITLEMENT.maxWebsitesPerApprovedOrg,
      maxPages: FREE_WEBSITE_PLAN_ENTITLEMENT.maxPages,
      maxStorageMb: FREE_WEBSITE_PLAN_ENTITLEMENT.maxStorageMb,
      maxMonthlyViews: FREE_WEBSITE_PLAN_ENTITLEMENT.maxMonthlyViews,
      cardRequired: false,
      liveBillingEnabled: false,
    },
    nexoStates: {
      totalContracts: params.nexoConnections.length,
      notConfigured: params.nexoConnections.filter((c) => c.connectionState === 'not_configured').length,
      disabled: params.nexoConnections.filter((c) => c.connectionState === 'disabled').length,
      mockOnly: params.nexoConnections.filter((c) => c.connectionState === 'mock_only').length,
      connected: params.nexoConnections.filter((c) => c.connectionState === 'connected').length,
      liveSyncEnabled: false,
    },
  };
}

// ============================================================================
// Supabase REST Helpers (Used outside DEMO_MODE — fail-closed if unconfigured)
// ============================================================================
function mapRowToWebsite(r: Record<string, unknown>): StoredBusinessWebsite {
  const pubProfile = (r.public_profile && typeof r.public_profile === 'object' ? r.public_profile : {}) as Record<
    string,
    unknown
  >;
  const slug = String(r.slug || '');
  const fallbackCms = buildDefaultCmsContent({
    slug,
    displayName: String(pubProfile.displayName || slug),
    templateId: (String(r.template_id || 'corporate') as WebsiteTemplateId),
    provinceName: String(pubProfile.provinceName || ''),
  });
  return {
    id: String(r.id),
    orgId: String(r.org_id),
    ownerUserId: r.owner_user_id ? String(r.owner_user_id) : null,
    idempotencyKey: String(r.idempotency_key || ''),
    slug,
    planCode: 'free_basic_v26',
    templateId: String(r.template_id || 'corporate') as WebsiteTemplateId,
    publicationStatus: String(r.publication_status || 'draft') as WebsitePublicationStatus,
    orgApproved: Boolean(r.org_approved),
    autoPublished: false,
    liveBillingEnabled: false,
    currentRevision: Number(r.current_revision || 1),
    monthlyViews: Number(r.monthly_views || 0),
    publicProfile: {
      displayName: String(pubProfile.displayName || slug),
      verifiedBadge: Boolean(pubProfile.verifiedBadge),
      provinceName: String(pubProfile.provinceName || ''),
      storefrontSlug: String(pubProfile.storefrontSlug || slug),
    },
    cmsContent: (r.cms_content && typeof r.cms_content === 'object'
      ? (r.cms_content as WebsiteCmsContent)
      : fallbackCms),
    revisions: [],
    isTestFixture: Boolean(r.is_test_fixture),
    isDemo: Boolean(r.is_demo),
    publishedAt: r.published_at ? String(r.published_at) : null,
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

export async function querySupabaseWebsites(params: {
  orgId?: string;
  slug?: string;
  publishedOnly?: boolean;
  limit?: number;
}): Promise<{ ok: true; rows: StoredBusinessWebsite[] } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  const qs = new URLSearchParams();
  qs.set('select', '*');
  qs.set('order', 'updated_at.desc');
  qs.set('limit', String(Math.max(1, Math.min(200, params.limit ?? 50))));
  if (params.orgId) qs.set('org_id', `eq.${params.orgId}`);
  if (params.slug) qs.set('slug', `eq.${params.slug}`);
  if (params.publishedOnly) qs.set('publication_status', 'eq.published');

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_business_websites?${qs.toString()}`, {
      method: 'GET',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        Accept: 'application/json',
      },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, rows: raw.map(mapRowToWebsite) };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

export async function insertSupabaseWebsite(
  site: StoredBusinessWebsite
): Promise<{ ok: true; row: StoredBusinessWebsite } | { ok: false; errorCode: string; status: number }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED', status: 503 };
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_business_websites`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        id: site.id,
        org_id: site.orgId,
        owner_user_id: site.ownerUserId,
        idempotency_key: site.idempotencyKey,
        slug: site.slug,
        plan_code: 'free_basic_v26',
        template_id: site.templateId,
        publication_status: 'draft',
        org_approved: site.orgApproved,
        auto_published: false,
        live_billing_enabled: false,
        current_revision: site.currentRevision,
        public_profile: site.publicProfile,
        cms_content: site.cmsContent,
        is_test_fixture: site.isTestFixture,
        is_demo: false,
      }),
    });
    if (resp.status === 409) return { ok: false, errorCode: 'DUPLICATE_WEBSITE_OR_SLUG', status: 409 };
    if (!resp.ok) return { ok: false, errorCode: `DB_INSERT_${resp.status}`, status: 503 };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, row: raw[0] ? mapRowToWebsite(raw[0]) : site };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR', status: 503 };
  }
}

export async function appendV26AuditLog(entry: {
  orgId: string | null;
  websiteId: string | null;
  actorId: string;
  actorRole: string;
  action: string;
  outcome: 'allowed' | 'denied' | 'simulated' | 'error';
  detail: string;
}): Promise<void> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return;
  try {
    await getFetch()(`${cfg.url}/rest/v1/v26_website_audit_logs`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        org_id: entry.orgId,
        website_id: entry.websiteId,
        actor_id: entry.actorId,
        actor_role: entry.actorRole,
        action: entry.action,
        outcome: entry.outcome,
        detail: entry.detail.slice(0, 240),
      }),
    });
  } catch {
    // Non-blocking audit persistence
  }
}

export async function insertSupabaseWebsiteLead(
  lead: StoredWebsiteLead
): Promise<{ ok: true } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_website_leads`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id: lead.id,
        website_id: lead.websiteId,
        org_id: lead.orgId,
        sender_name: lead.senderName,
        sender_email: lead.senderEmail,
        sender_phone: lead.senderPhone,
        sender_company: lead.senderCompany,
        message: lead.message,
        consent_granted: true,
        source_path: lead.sourcePath,
        lead_status: 'new',
        is_demo: false,
      }),
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_INSERT_${resp.status}` };
    return { ok: true };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}
