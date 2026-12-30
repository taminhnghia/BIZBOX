/**
 * BIZBOX 360 V26.1 — Shared Business Website Factory & NEXO Server Store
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

export async function getSupabaseWebsiteById(
  id: string
): Promise<{ ok: true; row: StoredBusinessWebsite | null } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  try {
    const qs = new URLSearchParams({ select: '*', id: `eq.${id}`, limit: '1' });
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_business_websites?${qs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, row: raw[0] ? mapRowToWebsite(raw[0]) : null };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

export async function updateSupabaseWebsite(
  id: string,
  patch: {
    templateId?: WebsiteTemplateId;
    publicationStatus?: WebsitePublicationStatus;
    orgApproved?: boolean;
    currentRevision?: number;
    publicProfile?: StoredBusinessWebsite['publicProfile'];
    cmsContent?: WebsiteCmsContent;
    publishedAt?: string | null;
    updatedAt?: string;
  }
): Promise<{ ok: true; row: StoredBusinessWebsite } | { ok: false; errorCode: string; status: number }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED', status: 503 };
  const payload: Record<string, unknown> = {
    updated_at: patch.updatedAt ?? new Date().toISOString(),
  };
  if (patch.templateId !== undefined) payload.template_id = patch.templateId;
  if (patch.publicationStatus !== undefined) payload.publication_status = patch.publicationStatus;
  if (patch.orgApproved !== undefined) payload.org_approved = patch.orgApproved;
  if (patch.currentRevision !== undefined) payload.current_revision = patch.currentRevision;
  if (patch.publicProfile !== undefined) payload.public_profile = patch.publicProfile;
  if (patch.cmsContent !== undefined) payload.cms_content = patch.cmsContent;
  if (patch.publishedAt !== undefined) payload.published_at = patch.publishedAt;

  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_business_websites?id=eq.${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify(payload),
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_UPDATE_${resp.status}`, status: 503 };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    if (!raw[0]) return { ok: false, errorCode: 'WEBSITE_NOT_FOUND', status: 404 };
    return { ok: true, row: mapRowToWebsite(raw[0]) };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR', status: 503 };
  }
}

export async function listSupabaseWebsiteRevisions(
  websiteId: string,
  limit = 20
): Promise<{ ok: true; rows: WebsiteRevisionEntry[] } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  const qs = new URLSearchParams({
    select: 'revision_number,template_id,cms_content,saved_by,note,created_at',
    website_id: `eq.${websiteId}`,
    order: 'revision_number.desc',
    limit: String(Math.max(1, Math.min(50, limit))),
  });
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_website_revisions?${qs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return {
      ok: true,
      rows: raw.map((r) => ({
        revisionNumber: Number(r.revision_number || 1),
        templateId: String(r.template_id || 'corporate') as WebsiteTemplateId,
        content: (r.cms_content && typeof r.cms_content === 'object' ? r.cms_content : {}) as WebsiteCmsContent,
        savedBy: String(r.saved_by || 'owner'),
        note: String(r.note || ''),
        savedAt: String(r.created_at || new Date().toISOString()),
      })),
    };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

export async function insertSupabaseWebsiteRevision(params: {
  websiteId: string;
  orgId: string;
  revisionNumber: number;
  templateId: WebsiteTemplateId;
  content: WebsiteCmsContent;
  savedBy: string;
  note: string;
}): Promise<{ ok: true } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_website_revisions`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        website_id: params.websiteId,
        org_id: params.orgId,
        revision_number: params.revisionNumber,
        template_id: params.templateId,
        cms_content: params.content,
        saved_by: params.savedBy,
        note: params.note.slice(0, 200),
      }),
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_INSERT_${resp.status}` };
    return { ok: true };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

function mapRowToDomain(r: Record<string, unknown>): StoredWebsiteDomain {
  return {
    id: String(r.id),
    websiteId: String(r.website_id),
    orgId: String(r.org_id),
    domainName: String(r.domain_name),
    verificationMethod: 'dns_txt',
    verificationToken: String(r.verification_token || ''),
    verificationStatus: String(r.verification_status || 'pending_verification') as StoredWebsiteDomain['verificationStatus'],
    liveActivationEnabled: false,
    verifiedAt: r.verified_at ? String(r.verified_at) : null,
    createdAt: String(r.created_at || new Date().toISOString()),
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

export async function listSupabaseWebsiteDomains(params: {
  orgId?: string;
  domainName?: string;
  limit?: number;
}): Promise<{ ok: true; rows: StoredWebsiteDomain[] } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  const qs = new URLSearchParams({
    select: '*',
    order: 'updated_at.desc',
    limit: String(Math.max(1, Math.min(100, params.limit ?? 50))),
  });
  if (params.orgId) qs.set('org_id', `eq.${params.orgId}`);
  if (params.domainName) qs.set('domain_name', `eq.${params.domainName.toLowerCase()}`);
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_website_domains?${qs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, rows: raw.map(mapRowToDomain) };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

export async function insertSupabaseWebsiteDomain(
  domain: StoredWebsiteDomain
): Promise<{ ok: true; row: StoredWebsiteDomain } | { ok: false; errorCode: string; status: number }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED', status: 503 };
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_website_domains`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        id: domain.id,
        website_id: domain.websiteId,
        org_id: domain.orgId,
        domain_name: domain.domainName,
        verification_method: 'dns_txt',
        verification_token: domain.verificationToken,
        verification_status: 'pending_verification',
        live_activation_enabled: false,
      }),
    });
    if (resp.status === 409) return { ok: false, errorCode: 'DOMAIN_ALREADY_CLAIMED', status: 409 };
    if (!resp.ok) return { ok: false, errorCode: `DB_INSERT_${resp.status}`, status: 503 };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, row: raw[0] ? mapRowToDomain(raw[0]) : domain };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR', status: 503 };
  }
}

export async function listSupabaseWebsiteLeads(params: {
  orgId?: string;
  limit?: number;
}): Promise<{ ok: true; rows: StoredWebsiteLead[] } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  const qs = new URLSearchParams({
    select: '*',
    order: 'created_at.desc',
    limit: String(Math.max(1, Math.min(200, params.limit ?? 50))),
  });
  if (params.orgId) qs.set('org_id', `eq.${params.orgId}`);
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_website_leads?${qs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return {
      ok: true,
      rows: raw.map((r) => ({
        id: String(r.id),
        websiteId: String(r.website_id),
        orgId: String(r.org_id),
        senderName: String(r.sender_name || ''),
        senderEmail: String(r.sender_email || ''),
        senderPhone: String(r.sender_phone || ''),
        senderCompany: String(r.sender_company || ''),
        message: String(r.message || ''),
        consentGranted: true,
        sourcePath: String(r.source_path || ''),
        leadStatus: String(r.lead_status || 'new') as StoredWebsiteLead['leadStatus'],
        isDemo: Boolean(r.is_demo),
        createdAt: String(r.created_at || new Date().toISOString()),
      })),
    };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

function mapRowToNexoConnection(r: Record<string, unknown>): StoredNexoConnection {
  return {
    id: String(r.id),
    orgId: String(r.org_id),
    connectorId: String(r.connector_id) as NexoConnectorId,
    externalId: String(r.external_id || ''),
    contractVersion: 'v26.0-draft',
    connectionState: String(r.connection_state || 'not_configured') as StoredNexoConnection['connectionState'],
    consentGranted: Boolean(r.consent_granted),
    consentScopes: Array.isArray(r.consent_scopes) ? r.consent_scopes.map(String) : [],
    hmacSecretConfigured: Boolean(r.hmac_secret_configured),
    liveSyncEnabled: false,
    crossDomainTokenSharing: false,
    lastIdempotencyKey: r.last_idempotency_key ? String(r.last_idempotency_key) : null,
    retryCount: Number(r.retry_count || 0),
    updatedBy: r.updated_by ? String(r.updated_by) : null,
    updatedAt: String(r.updated_at || new Date().toISOString()),
  };
}

export async function listSupabaseNexoConnections(params: {
  orgId?: string;
  limit?: number;
}): Promise<{ ok: true; rows: StoredNexoConnection[] } | { ok: false; errorCode: string }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED' };
  const qs = new URLSearchParams({
    select: '*',
    order: 'updated_at.desc',
    limit: String(Math.max(1, Math.min(200, params.limit ?? 50))),
  });
  if (params.orgId) qs.set('org_id', `eq.${params.orgId}`);
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_nexo_org_connections?${qs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_READ_${resp.status}` };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, rows: raw.map(mapRowToNexoConnection) };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR' };
  }
}

export async function upsertSupabaseNexoConnection(
  conn: StoredNexoConnection
): Promise<{ ok: true; row: StoredNexoConnection } | { ok: false; errorCode: string; status: number }> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { ok: false, errorCode: 'DATABASE_NOT_CONFIGURED', status: 503 };
  try {
    const resp = await getFetch()(`${cfg.url}/rest/v1/v26_nexo_org_connections?on_conflict=org_id,connector_id`, {
      method: 'POST',
      headers: {
        apikey: cfg.key,
        Authorization: `Bearer ${cfg.key}`,
        'Content-Type': 'application/json',
        Prefer: 'resolution=merge-duplicates,return=representation',
      },
      body: JSON.stringify({
        org_id: conn.orgId,
        connector_id: conn.connectorId,
        external_id: conn.externalId,
        contract_version: 'v26.0-draft',
        // Never allow connected state without live verified handshake
        connection_state: conn.connectionState === 'disabled' ? 'disabled' : 'not_configured',
        consent_granted: conn.consentGranted,
        consent_scopes: conn.consentScopes,
        hmac_secret_configured: false,
        live_sync_enabled: false,
        cross_domain_token_sharing: false,
        last_idempotency_key: conn.lastIdempotencyKey,
        retry_count: conn.retryCount,
        updated_by: conn.updatedBy,
        updated_at: conn.updatedAt,
      }),
    });
    if (!resp.ok) return { ok: false, errorCode: `DB_UPSERT_${resp.status}`, status: 503 };
    const raw = (await resp.json()) as Array<Record<string, unknown>>;
    return { ok: true, row: raw[0] ? mapRowToNexoConnection(raw[0]) : conn };
  } catch {
    return { ok: false, errorCode: 'DB_NETWORK_ERROR', status: 503 };
  }
}

export interface ServerOrgApprovalResult {
  approved: boolean;
  source: 'v14_organizations' | 'v24_onboarding_applications' | 'none' | 'error';
  displayName?: string;
  provinceName?: string;
  storefrontSlug?: string;
  verifiedBadge?: boolean;
  errorCode?: string;
}

/**
 * Authoritative server-side org approval lookup.
 * NEVER trusts client-supplied `orgApproved`.
 */
export async function resolveServerOrgApproval(params: {
  orgId: string;
  ownerUserId?: string | null;
}): Promise<ServerOrgApprovalResult> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) return { approved: false, source: 'error', errorCode: 'DATABASE_NOT_CONFIGURED' };

  try {
    // 1. Check canonical v14_organizations (public business profile fields only — NO tax/KYC)
    const orgQs = new URLSearchParams({
      select: 'id,name,slug,province,verification_status,directory_status',
      id: `eq.${params.orgId}`,
      limit: '1',
    });
    const orgResp = await getFetch()(`${cfg.url}/rest/v1/v14_organizations?${orgQs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (orgResp.ok) {
      const orgRows = (await orgResp.json()) as Array<Record<string, unknown>>;
      const org = orgRows[0];
      if (org) {
        const verStatus = String(org.verification_status || '').toUpperCase();
        const dirStatus = String(org.directory_status || '').toUpperCase();
        const isApproved =
          verStatus === 'VERIFIED' ||
          verStatus === 'APPROVED' ||
          dirStatus === 'PUBLISHED';
        if (isApproved) {
          return {
            approved: true,
            source: 'v14_organizations',
            displayName: org.name ? String(org.name) : undefined,
            provinceName: org.province ? String(org.province) : undefined,
            storefrontSlug: org.slug ? String(org.slug) : undefined,
            verifiedBadge: verStatus === 'VERIFIED',
          };
        }
      }
    }

    // 2. Fallback: check approved onboarding application owned by this user or targeting this org
    const appQs = new URLSearchParams({
      select: 'id,brand_name,legal_name,province_code,business_slug,workflow_status,owner_user_id,claim_target_org_id',
      workflow_status: 'eq.approved',
      limit: '1',
    });
    if (params.ownerUserId) {
      appQs.set('or', `(claim_target_org_id.eq.${params.orgId},owner_user_id.eq.${params.ownerUserId})`);
    } else {
      appQs.set('claim_target_org_id', `eq.${params.orgId}`);
    }
    const appResp = await getFetch()(`${cfg.url}/rest/v1/v24_onboarding_applications?${appQs.toString()}`, {
      method: 'GET',
      headers: { apikey: cfg.key, Authorization: `Bearer ${cfg.key}`, Accept: 'application/json' },
    });
    if (appResp.ok) {
      const appRows = (await appResp.json()) as Array<Record<string, unknown>>;
      const app = appRows[0];
      if (app && String(app.workflow_status) === 'approved') {
        return {
          approved: true,
          source: 'v24_onboarding_applications',
          displayName: String(app.brand_name || app.legal_name || ''),
          provinceName: String(app.province_code || ''),
          storefrontSlug: app.business_slug ? String(app.business_slug) : undefined,
          verifiedBadge: false,
        };
      }
    }

    return { approved: false, source: 'none' };
  } catch {
    return { approved: false, source: 'error', errorCode: 'DB_NETWORK_ERROR' };
  }
}

/**
 * Idempotently auto-provisions ONE free draft website after an organization is approved.
 * Never duplicates and never auto-publishes.
 */
export async function autoProvisionDraftWebsiteForApprovedOrg(params: {
  orgId: string;
  ownerUserId: string | null;
  displayName: string;
  preferredSlug: string;
  provinceName: string;
  templateId?: WebsiteTemplateId;
  isDemo: boolean;
}): Promise<{ ok: boolean; created: boolean; websiteId?: string; slug?: string; errorCode?: string }> {
  const safeBaseSlug = (params.preferredSlug || params.displayName || `biz-${params.orgId.slice(0, 8)}`)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 52);
  const slug = safeBaseSlug.length >= 3 ? safeBaseSlug : `biz-${params.orgId.slice(0, 8)}`;
  const templateId: WebsiteTemplateId = params.templateId ?? 'corporate';
  const idempotencyKey = `auto-provision-${params.orgId}`;
  const now = new Date().toISOString();

  if (params.isDemo) {
    const existing = getDemoWebsiteByOrgId(params.orgId);
    if (existing) {
      return { ok: true, created: false, websiteId: existing.id, slug: existing.slug };
    }
    const finalSlug = getDemoWebsiteBySlug(slug) ? `${slug}-${params.orgId.slice(0, 6)}` : slug;
    const cms = buildDefaultCmsContent({
      slug: finalSlug,
      displayName: params.displayName || finalSlug,
      templateId,
      provinceName: params.provinceName || '',
    });
    const site: StoredBusinessWebsite = {
      id: makeV26Uuid(),
      orgId: params.orgId,
      ownerUserId: params.ownerUserId,
      idempotencyKey,
      slug: finalSlug,
      planCode: 'free_basic_v26',
      templateId,
      publicationStatus: 'draft',
      orgApproved: true,
      autoPublished: false,
      liveBillingEnabled: false,
      currentRevision: 1,
      monthlyViews: 0,
      publicProfile: {
        displayName: params.displayName || finalSlug,
        verifiedBadge: false,
        provinceName: params.provinceName || '',
        storefrontSlug: finalSlug,
      },
      cmsContent: cms,
      revisions: [
        {
          revisionNumber: 1,
          savedAt: now,
          savedBy: 'system-auto-provision',
          note: 'Auto-provisioned draft after approval (no auto-publish)',
          templateId,
          content: JSON.parse(JSON.stringify(cms)) as WebsiteCmsContent,
        },
      ],
      isTestFixture: false,
      isDemo: true,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    saveDemoWebsite(site);
    return { ok: true, created: true, websiteId: site.id, slug: site.slug };
  }

  const existingRes = await querySupabaseWebsites({ orgId: params.orgId, limit: 1 });
  if (!existingRes.ok) {
    return { ok: false, created: false, errorCode: existingRes.errorCode };
  }
  if (existingRes.rows[0]) {
    return {
      ok: true,
      created: false,
      websiteId: existingRes.rows[0].id,
      slug: existingRes.rows[0].slug,
    };
  }

  const cms = buildDefaultCmsContent({
    slug,
    displayName: params.displayName || slug,
    templateId,
    provinceName: params.provinceName || '',
  });
  const draft: StoredBusinessWebsite = {
    id: makeV26Uuid(),
    orgId: params.orgId,
    ownerUserId: params.ownerUserId,
    idempotencyKey,
    slug,
    planCode: 'free_basic_v26',
    templateId,
    publicationStatus: 'draft',
    orgApproved: true,
    autoPublished: false,
    liveBillingEnabled: false,
    currentRevision: 1,
    monthlyViews: 0,
    publicProfile: {
      displayName: params.displayName || slug,
      verifiedBadge: false,
      provinceName: params.provinceName || '',
      storefrontSlug: slug,
    },
    cmsContent: cms,
    revisions: [],
    isTestFixture: false,
    isDemo: false,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
  let ins = await insertSupabaseWebsite(draft);
  if (!ins.ok && ins.status === 409) {
    // Either org already provisioned concurrently OR slug collided; check org again first
    const recheck = await querySupabaseWebsites({ orgId: params.orgId, limit: 1 });
    if (recheck.ok && recheck.rows[0]) {
      return { ok: true, created: false, websiteId: recheck.rows[0].id, slug: recheck.rows[0].slug };
    }
    draft.slug = `${slug}-${params.orgId.slice(0, 6)}`;
    draft.publicProfile.storefrontSlug = draft.slug;
    draft.cmsContent.seo.canonicalPath = `/site/${draft.slug}`;
    ins = await insertSupabaseWebsite(draft);
  }
  if (!ins.ok) {
    return { ok: false, created: false, errorCode: ins.errorCode };
  }
  await insertSupabaseWebsiteRevision({
    websiteId: ins.row.id,
    orgId: ins.row.orgId,
    revisionNumber: 1,
    templateId: ins.row.templateId,
    content: ins.row.cmsContent,
    savedBy: 'system-auto-provision',
    note: 'Auto-provisioned draft after approval (no auto-publish)',
  });
  return { ok: true, created: true, websiteId: ins.row.id, slug: ins.row.slug };
}

