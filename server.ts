import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import {
  CATALOG_VERSION,
  computeOrderFingerprint,
  createStrongId,
  validateAndPriceOrder,
} from './api/_shared/catalogPricing.ts';
import { runServerAiAssist } from './api/_shared/aiService.ts';
import {
  APP_RELEASE_LABEL,
  APP_VERSION_CORE,
  ECOSYSTEM_ADAPTERS_SERVER,
  getHealthPayloadAsync,
  getReadinessPayloadAsync,
  getVersionPayload,
  resolveReleaseVersionString,
} from './api/_shared/platformInfo.ts';
import {
  authorizeAction,
  authorizeAdminWithMfa,
  checkRateLimit,
  getAppMode,
  getClientIp,
  getServerAuditLogs,
  recordServerAudit,
  resolveRequestSessionAsync,
  sharedIdempotencyStore,
} from './api/_shared/security.ts';
import { runExplainableMatching } from './src/lib/matchingEngine.ts';
import v22DirectoryHandler from './api/v1/directory/index.ts';
import v22DirectoryImportHandler from './api/v1/admin/directory-import.ts';
import v22DirectoryClaimsHandler from './api/v1/directory/claims.ts';
import adminAuditHandler from './api/v1/admin/audit.ts';
import adminOverviewHandler from './api/v1/admin/overview.ts';
import adminMasterDataHandler from './api/v1/admin/master-data.ts';
import authMeHandler from './api/v1/auth/me.ts';
import ecosystemAppsHandler from './api/v1/ecosystem/apps.ts';
import ecosystemMembershipHandler from './api/v1/ecosystem/membership.ts';
import ecosystemWebhookHandler from './api/v1/ecosystem/webhook.ts';
import ecosystemInterestHandler from './api/v1/ecosystem/interest.ts';
import v24OnboardingHandler from './api/v1/onboarding/index.ts';
import v24OnboardingDocumentsHandler from './api/v1/onboarding/documents.ts';
import v24EcosystemConnectHandler from './api/v1/ecosystem/connect.ts';
import v26WebsitesHandler from './api/v1/websites/index.ts';
import v26WebsiteDomainsHandler from './api/v1/websites/domains.ts';
import v26WebsiteLeadsHandler from './api/v1/websites/leads.ts';
import v26WebsiteSitemapHandler from './api/v1/websites/sitemap.ts';
import v26NexoConnectionsHandler from './api/v1/nexo/connections.ts';
import { SEED_PRODUCTS, SEED_SELLERS, SEED_SERVICES } from './src/data/seed.ts';
import { buildCatalogIndex, queryCatalogIndex } from './src/lib/catalogScaleEngine.ts';
import { assertStartupEnvironment, validateEnvironment } from './api/_shared/env.ts';
import { buildIntegrationRegistry, testIntegrationConnection } from './api/_shared/integrationRegistry.ts';
import {
  createPayosPaymentLink,
  getPayosConfig,
  recordOrRejectDuplicatePayosEvent,
  verifyPayosWebhookSignature,
  type PayosWebhookPayload,
} from './api/_shared/payosAdapter.ts';
import { SUPABASE_STORAGE_BUCKETS, getSupabasePublicConfig, validateStorageUploadPolicy } from './api/_shared/supabaseAdapter.ts';
import { getEmailConfig, renderEmailTemplate, type EmailTemplateCode } from './api/_shared/emailAdapter.ts';
import { verifyTurnstileToken } from './api/_shared/turnstileAdapter.ts';
import { auditCatalogPricingParity } from './api/_shared/canonicalPricing.ts';
import { getDurablePersistenceBundle } from './api/_shared/durableStores.ts';
import {
  B2B_WORKFLOW_STAGES,
  SUPPLIER_CLASSIFICATIONS,
  buildInitialDemoCommerceState,
  compareQuotationsByLandedCost,
} from './src/lib/b2bCommerceEngine.ts';
import {
  INITIAL_ACQUISITION_QUEUE,
  INITIAL_CHANGE_HISTORY,
  buildDataUniverseV2Snapshot,
  detectQueueDuplicates,
  validateRealWorldRecord,
} from './src/lib/dataUniverseV2Engine.ts';
import {
  NETWORK_GROUP_DIMENSIONS,
  REFERRAL_LIFECYCLE_STAGES,
  buildNetworkDashboardsSnapshot,
  recommendNetworkPartners,
} from './src/lib/networkGrowthEngine.ts';
import {
  DEMO_OFFICE_SPACES,
  INITIAL_DEMO_BOOKINGS,
  OFFICE_SPACE_CATEGORIES,
  RENTAL_WORKFLOW_STAGES,
} from './src/lib/officeSpaceEngine.ts';
import {
  DEMO_TRUST_V2_PROFILES,
  INITIAL_DEMO_APPEALS,
  INITIAL_DEMO_REVIEWS,
  TRUST_V2_CALC_VERSION,
  TRUST_V2_DIMENSIONS,
} from './src/lib/trustV2Engine.ts';
import {
  COMMUNITY_EVENT_TYPES,
  DEMO_COMMUNITY_EVENTS_V2,
  EVENT_LIFECYCLE_V2_STAGES,
} from './src/lib/communityEventsV2Engine.ts';
import {
  computeSimulatedAllocationAmounts,
  DEFAULT_ILLUSTRATIVE_ALLOCATION,
  DEMO_REVENUE_ENTRIES_V2,
  FUND_LEDGER_IDS,
  INITIAL_DEMO_FUND_LEDGERS,
  REVENUE_STREAM_CODES,
  summarizeSimulatedRevenue,
  validateAllocationScenario,
} from './src/lib/revenueFundV2Engine.ts';
import {
  ALL_ECOSYSTEM_CONNECTOR_CONTRACTS,
  OPTIONAL_PRO_CONNECTOR_EXTENSIONS,
} from './src/lib/integrationGateway.ts';
import {
  LOCALE_METADATA,
  SUPPORTED_LOCALES,
  validateTranslationParity,
} from './src/lib/i18nEngine.ts';
import {
  CORRIDOR_META,
  DEMO_BILATERAL_EVENTS,
  DEMO_GLOBAL_COMPANIES,
  filterGlobalCompanies,
} from './src/lib/vnKoreaConnectEngine.ts';
import { ALL_TOOLS, TOOL_CATEGORIES, TOOL_CATEGORY_LABELS } from './src/lib/toolsEngine.ts';
import { ADMIN_MODULE_GROUPS_30, BUSINESS_PILLARS_18 } from './src/data/v15EcosystemMeta.ts';
import { V15_MASTER_DATA_TARGETS } from './src/data/v15MasterData.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const catalogIndex = buildCatalogIndex(SEED_PRODUCTS, SEED_SERVICES, SEED_SELLERS);

app.use(express.json({ limit: '1mb' }));

// Baseline security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Shared sliding-window rate limiter per IP
function apiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const rl = checkRateLimit(getClientIp(req));
  if (!rl.allowed) {
    res.status(429).json({ error: 'Rate limit exceeded. Please try again shortly.' });
    return;
  }
  next();
}

app.use('/api', apiRateLimiter);

app.get('/api/v1/health', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const bypassCache = req.query.fresh === '1';
  const { httpStatus, payload } = await getHealthPayloadAsync({ bypassCache });
  res.status(httpStatus).json(payload);
});

app.get('/api/v1/version', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  res.json(getVersionPayload());
});

app.get('/api/v1/integrations/status', (_req: Request, res: Response) => {
  res.json({
    mode: getAppMode(),
    note: 'All ecosystem adapters operate in mock mode until verified API contracts and credentials are configured server-side.',
    adapters: ECOSYSTEM_ADAPTERS_SERVER,
  });
});

app.get('/api/v1/integrations/contracts', (_req: Request, res: Response) => {
  const contracts = ECOSYSTEM_ADAPTERS_SERVER.map((a) => ({
    ...a,
    contractVersion: 'v1.0.0-draft',
    featureFlag: `ENABLE_CONNECTOR_${a.id.replace(/[^a-zA-Z0-9]/g, '_').toUpperCase()}`,
    consentRequired: true,
    idempotencyHeader: 'X-Idempotency-Key',
    retryPolicy: { maxRetries: 3, backoffMs: 1500 },
    credentialsConfigured: Boolean(process.env[a.requiredEnv]),
    liveVerified: false,
  }));
  res.json({
    mode: getAppMode(),
    version: resolveReleaseVersionString(getAppMode()),
    note: 'All NEXO ecosystem contracts remain guarded behind disabled feature flags until verified tests and server credentials are configured.',
    contracts,
    extendedConnectorsCount: OPTIONAL_PRO_CONNECTOR_EXTENSIONS.length,
    totalConnectorsCount: ALL_ECOSYSTEM_CONNECTOR_CONTRACTS.length,
  });
});

app.get('/api/v1/integrations/control', (_req: Request, res: Response) => {
  const mode = getAppMode();
  const services = buildIntegrationRegistry();
  res.json({
    version: APP_VERSION_CORE,
    mode,
    secretsExposed: false,
    count: services.length,
    services,
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/v1/tools/catalog', (_req: Request, res: Response) => {
  res.json({
    version: APP_VERSION_CORE,
    count: ALL_TOOLS.length,
    categories: TOOL_CATEGORIES.map((id) => ({ id, label: TOOL_CATEGORY_LABELS[id] })),
    tools: ALL_TOOLS.map((t) => ({
      id: t.id,
      slug: t.slug,
      category: t.category,
      title: t.title,
      shortDesc: t.shortDesc,
      formula: t.formula,
      relatedIds: t.relatedIds,
    })),
  });
});

app.get('/api/v1/v15/ecosystem-summary', (_req: Request, res: Response) => {
  res.json({
    version: APP_VERSION_CORE,
    mode: getAppMode(),
    pillarsCount: BUSINESS_PILLARS_18.length,
    adminModulesCount: ADMIN_MODULE_GROUPS_30.length,
    toolsCount: ALL_TOOLS.length,
    masterDataTargets: V15_MASTER_DATA_TARGETS,
    pillars: BUSINESS_PILLARS_18.map((p) => ({
      id: p.id,
      code: p.code,
      primaryRoute: p.primaryRoute,
      status: p.status,
    })),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/v1/integrations/test', async (req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    const session = await resolveRequestSessionAsync(req);
    const authz = authorizeAction(session, 'audit:read');
    if (!authz.allowed) {
      res.status(authz.status).json({ error: authz.reason });
      return;
    }
  }
  const serviceKey = typeof req.body?.serviceKey === 'string' ? req.body.serviceKey.trim() : '';
  if (!serviceKey) {
    res.status(400).json({ error: 'serviceKey is required.' });
    return;
  }
  const result = await testIntegrationConnection(serviceKey);
  res.json(result);
});

app.get('/api/v1/auth/config', (_req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
  res.setHeader('Pragma', 'no-cache');
  const mode = getAppMode();
  const supabase = getSupabasePublicConfig();
  const turnstileSiteKey = (process.env.TURNSTILE_SITE_KEY || '').trim() || null;
  res.json({
    version: APP_VERSION_CORE,
    releaseLabel: APP_RELEASE_LABEL,
    mode,
    supabaseConfigured: supabase.configured,
    supabaseUrl: supabase.url,
    googleOAuthEnabled: supabase.googleOAuthEnabled,
    googleOAuthConfigStatus: supabase.googleOAuthConfigStatus,
    mfaRequiredForAdmin: true,
    turnstileEnabled: Boolean(turnstileSiteKey && (process.env.TURNSTILE_SECRET_KEY || '').trim()),
    turnstileSiteKey,
    demoRoleSwitchAllowed:
      mode === 'DEMO_MODE' && (process.env.FEATURE_DEMO_ROLE_SWITCH || 'true').toLowerCase() === 'true',
    allowDemoFallback: mode === 'DEMO_MODE',
    livePaymentsEnabled: false,
  });
});

app.get('/api/v1/auth/me', (req: Request, res: Response) => {
  void authMeHandler(req, res);
});

app.get('/api/v1/storage/upload-policy', (_req: Request, res: Response) => {
  res.json({ buckets: SUPABASE_STORAGE_BUCKETS });
});

app.post('/api/v1/storage/upload-policy', (req: Request, res: Response) => {
  const result = validateStorageUploadPolicy({
    bucket: String(req.body?.bucket || ''),
    mimeType: String(req.body?.mimeType || ''),
    sizeBytes: Number(req.body?.sizeBytes || 0),
    filename: String(req.body?.filename || ''),
  });
  res.status(result.status).json(result);
});

app.get('/api/v1/payments/payos-link', (_req: Request, res: Response) => {
  const cfg = getPayosConfig();
  res.json({
    configured: cfg.configured,
    liveEnabled: cfg.liveEnabled,
    webhookPath: cfg.webhookPath,
    demoPaymentBlocked: true,
  });
});

app.post('/api/v1/payments/payos-link', async (req: Request, res: Response) => {
  const session = await resolveRequestSessionAsync(req);
  const authz = authorizeAction(session, 'order:create');
  if (!authz.allowed && session?.mode !== 'DEMO_MODE') {
    res.status(authz.status).json({ error: authz.reason });
    return;
  }
  if (
    req.body?.isDemo === true ||
    req.body?.demoOnly === true ||
    (typeof req.body?.seedSource === 'string' && req.body.seedSource.trim().length > 0)
  ) {
    res.status(400).json({
      ok: false,
      code: 'DEMO_ITEM_PAYMENT_BLOCKED',
      error: 'Demo/sample items cannot be used to create real PayOS payment transactions.',
    });
    return;
  }
  const result = await createPayosPaymentLink({
    orderCode: Number(req.body?.orderCode),
    amountVnd: Number(req.body?.amountVnd),
    description: String(req.body?.description || 'BIZBOX'),
    buyerName: typeof req.body?.buyerName === 'string' ? req.body.buyerName : undefined,
    buyerEmail: typeof req.body?.buyerEmail === 'string' ? req.body.buyerEmail : undefined,
  });
  res.status(result.status).json(result);
});

app.post('/api/webhooks/payos', (req: Request, res: Response) => {
  const payload = (req.body || {}) as Partial<PayosWebhookPayload>;
  const check = verifyPayosWebhookSignature(payload);
  if (!check.ok) {
    recordServerAudit({
      orgId: 'system',
      actorId: 'payos-webhook',
      actorRole: 'viewer',
      action: 'payment:webhook',
      resourceType: 'payos',
      outcome: 'denied',
      detail: check.reason,
    });
    res.status(check.reason === 'PAYOS_CHECKSUM_KEY_NOT_CONFIGURED' ? 503 : 401).json({
      error: 'Webhook verification failed.',
      code: check.reason,
    });
    return;
  }
  const dataObj = (payload.data || {}) as Record<string, unknown>;
  const eventId = `${String(dataObj.orderCode ?? 'unknown')}:${String(dataObj.reference ?? payload.signature?.slice(0, 12))}`;
  const dedup = recordOrRejectDuplicatePayosEvent(eventId);
  res.json({
    ok: true,
    duplicate: dedup.duplicate,
    eventId,
    verifiedServerSide: true,
  });
});

app.post('/api/v1/notifications/preview', (req: Request, res: Response) => {
  const template = String(req.body?.template || 'welcome') as EmailTemplateCode;
  const emailCfg = getEmailConfig();
  const rendered = renderEmailTemplate({
    template,
    locale: typeof req.body?.locale === 'string' ? req.body.locale : 'vi',
    recipientName: typeof req.body?.recipientName === 'string' ? req.body.recipientName : undefined,
    referenceCode: typeof req.body?.referenceCode === 'string' ? req.body.referenceCode : undefined,
  });
  res.json({ providerConfigured: emailCfg.configured, provider: emailCfg.provider, ...rendered });
});

app.post('/api/v1/security/verify-turnstile', async (req: Request, res: Response) => {
  const result = await verifyTurnstileToken({
    token: typeof req.body?.token === 'string' ? req.body.token : undefined,
    remoteIp: getClientIp(req),
  });
  res.status(result.ok ? 200 : result.status === 'not_configured' ? 503 : 403).json(result);
});

app.get('/api/v1/readiness', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store');
  const bypassCache = req.query.fresh === '1';
  const { httpStatus, payload } = await getReadinessPayloadAsync({ bypassCache });
  res.status(httpStatus).json(payload);
});

app.get('/api/v1/pricing/parity', (_req: Request, res: Response) => {
  res.json(auditCatalogPricingParity());
});

app.get('/api/v1/i18n/parity', (_req: Request, res: Response) => {
  const report = validateTranslationParity();
  res.json({
    version: APP_VERSION_CORE,
    defaultLocale: 'vi',
    supportedLocales: SUPPORTED_LOCALES.map((code) => ({
      code,
      bcp47: LOCALE_METADATA[code].bcp47,
      nativeLabel: LOCALE_METADATA[code].nativeLabel,
      defaultCountry: LOCALE_METADATA[code].defaultCountry,
      defaultTimeZone: LOCALE_METADATA[code].defaultTimeZone,
    })),
    parity: report,
  });
});

app.get('/api/v1/international/vn-korea', (req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.status(503).json({
      error: 'DATABASE_UNAVAILABLE: International directory records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      mode,
      allowDemoFallback: false,
    });
    return;
  }
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const countryCode = typeof req.query.countryCode === 'string' ? req.query.countryCode : undefined;
  const businessType = typeof req.query.businessType === 'string' ? req.query.businessType : undefined;
  const verificationStatus = typeof req.query.verificationStatus === 'string' ? req.query.verificationStatus : undefined;
  const companies = filterGlobalCompanies(DEMO_GLOBAL_COMPANIES, {
    query: q,
    countryCode,
    businessType,
    verificationStatus,
  });
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    isDemo: true,
    exchangeRatesFabricated: false,
    paymentEnabled: false,
    corridors: CORRIDOR_META,
    totalCompanies: DEMO_GLOBAL_COMPANIES.length,
    filteredCount: companies.length,
    companies,
    events: DEMO_BILATERAL_EVENTS,
  });
});

app.get('/api/v1/account/export', async (req: Request, res: Response) => {
  const session = await resolveRequestSessionAsync(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  try {
    const bundle = getDurablePersistenceBundle(session.mode);
    const [transactions, deletionRequests] = await Promise.all([
      bundle.transactionStore.listByOrg(session.orgId),
      bundle.deletionStore.listByActor(session.actorId, session.orgId),
    ]);
    const auditLogs = getServerAuditLogs(session.orgId, false);
    res.json({
      exportedAt: new Date().toISOString(),
      schemaVersion: '12.0',
      mode: session.mode,
      simulatedOnly: session.mode === 'DEMO_MODE',
      actorId: session.actorId,
      orgId: session.orgId,
      role: session.role,
      transactions,
      deletionRequests,
      auditLogs,
    });
  } catch (err) {
    res.status(503).json({ error: err instanceof Error ? err.message : 'Database unavailable.' });
  }
});

app.post('/api/v1/account/deletion-request', async (req: Request, res: Response) => {
  const session = await resolveRequestSessionAsync(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const confirmText = typeof req.body?.confirmation === 'string' ? req.body.confirmation.trim().toUpperCase() : '';
  if (confirmText !== 'DELETE MY ACCOUNT') {
    res.status(400).json({ error: 'Explicit confirmation "DELETE MY ACCOUNT" is required.' });
    return;
  }
  const reason =
    typeof req.body?.reason === 'string' && req.body.reason.trim().length >= 5
      ? req.body.reason.trim()
      : 'User requested account deletion';
  try {
    const bundle = getDurablePersistenceBundle(session.mode);
    const slaDays = Number(process.env.GDPR_DELETION_SLA_DAYS) || 30;
    const record = await bundle.deletionStore.create({
      actorId: session.actorId,
      orgId: session.orgId,
      reason,
      slaDays,
    });
    recordServerAudit({
      orgId: session.orgId,
      actorId: session.actorId,
      actorRole: session.role,
      action: 'account:deletion_request',
      resourceType: 'account',
      resourceId: record.requestId,
      outcome: session.mode === 'DEMO_MODE' ? 'simulated' : 'allowed',
    });
    res.status(201).json(record);
  } catch (err) {
    res.status(503).json({ error: err instanceof Error ? err.message : 'Database unavailable.' });
  }
});

app.get('/api/v1/catalog/search', (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const kind = (req.query.kind === 'product' || req.query.kind === 'service' ? req.query.kind : 'all') as 'all' | 'product' | 'service';
  const category = typeof req.query.category === 'string' ? req.query.category : 'All';
  const page = Number(req.query.page || '1');
  const pageSize = Number(req.query.pageSize || '24');

  const result = queryCatalogIndex(catalogIndex, {
    query: q,
    kind,
    category,
    page: Number.isFinite(page) ? page : 1,
    pageSize: Number.isFinite(pageSize) ? pageSize : 24,
  });

  res.json({
    mode: getAppMode(),
    dataSource: 'seed_demo_catalog',
    isDemoSample: true,
    privateDraftsExcluded: true,
    indexedProducts: catalogIndex.totalProducts,
    indexedServices: catalogIndex.totalServices,
    capacityNote: 'Indexed architecture validated for 3,000+ SKUs and 500+ services. Private SOURCE_CHECKED_PRIVATE records are excluded.',
    ...result,
  });
});

app.get('/api/v1/matching', (req: Request, res: Response) => {
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const industry = typeof req.query.industry === 'string' ? req.query.industry : undefined;
  const city = typeof req.query.city === 'string' ? req.query.city : undefined;
  const limit = Number(req.query.limit || '15');

  res.json(
    runExplainableMatching({
      query: q,
      industrySlug: industry,
      city,
      limit: Number.isFinite(limit) ? limit : 15,
    })
  );
});

app.get('/api/v1/commerce/overview', (_req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.status(503).json({
      error: 'DATABASE_UNAVAILABLE: B2B commerce records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      mode,
      allowDemoFallback: false,
    });
    return;
  }
  const state = buildInitialDemoCommerceState('org-demo-default');
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    isDemo: true,
    note: 'DEMO_MODE: Sample RFQ & quotation records derive strictly from canonical seed offers. No live commercial transactions.',
    workflowStages: B2B_WORKFLOW_STAGES,
    supplierClassifications: SUPPLIER_CLASSIFICATIONS,
    rfqCount: state.rfqs.length,
    quotationCount: state.quotations.length,
    rfqs: state.rfqs,
    quotations: state.quotations,
    landedCostComparison: compareQuotationsByLandedCost(state.quotations),
  });
});

app.get('/api/v1/data/acquisition', (_req: Request, res: Response) => {
  const mode = getAppMode();
  const snapshot = buildDataUniverseV2Snapshot();
  const queueValidations = INITIAL_ACQUISITION_QUEUE.map((rec) => ({
    id: rec.id,
    name: rec.name,
    domainId: rec.domainId,
    verificationStatus: rec.verificationStatus,
    validation: validateRealWorldRecord(rec),
  }));
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    note: 'Honest target vs actual inventory across MD01–MD40. Real-world coverage is never fabricated; ROAR Coffee Roastery remains PENDING_VERIFICATION.',
    snapshot,
    queueCount: INITIAL_ACQUISITION_QUEUE.length,
    queueValidations,
    queueDuplicates: detectQueueDuplicates(INITIAL_ACQUISITION_QUEUE),
    recentHistory: INITIAL_CHANGE_HISTORY,
  });
});

app.get('/api/v1/network/recommendations', (req: Request, res: Response) => {
  const mode = getAppMode();
  const q = typeof req.query.q === 'string' ? req.query.q : '';
  const city = typeof req.query.city === 'string' ? req.query.city : undefined;
  const industry = typeof req.query.industry === 'string' ? req.query.industry : undefined;
  const limit = Number(req.query.limit || '10');
  const verifiedOnly = req.query.verifiedOnly === 'true';

  const recommendations = recommendNetworkPartners({
    query: q,
    preferredCity: city,
    preferredIndustry: industry,
    requireVerifiedEvidence: verifiedOnly,
    limit: Number.isFinite(limit) ? limit : 10,
  });
  const dashboard = buildNetworkDashboardsSnapshot('org-demo-default');
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    nonMlmEnforced: true,
    trustScoresFabricated: false,
    groupDimensions: NETWORK_GROUP_DIMENSIONS,
    referralLifecycleStages: REFERRAL_LIFECYCLE_STAGES,
    recommendationsCount: recommendations.length,
    recommendations,
    summary: {
      myNetworkCount: dashboard.myNetworkCount,
      contactSpheresCount: dashboard.contactSpheres.length,
      powerTeamsCount: dashboard.powerTeams.length,
      clubsCount: dashboard.clubs.length,
      supplyChainCount: dashboard.supplyChainCount,
    },
  });
});

app.get('/api/v1/office/overview', (_req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.status(503).json({
      error: 'DATABASE_UNAVAILABLE: Office & Space records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      mode,
      allowDemoFallback: false,
    });
    return;
  }
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    isDemo: true,
    paymentEnabled: false,
    payoutEnabled: false,
    externalConnectors: {
      nestra: { verifiedConnected: false },
      nestraPro: { verifiedConnected: false },
      ntrip: { verifiedConnected: false },
      ntripPro: { verifiedConnected: false },
    },
    categoriesCount: OFFICE_SPACE_CATEGORIES.length,
    categories: OFFICE_SPACE_CATEGORIES,
    workflowStagesCount: RENTAL_WORKFLOW_STAGES.length,
    workflowStages: RENTAL_WORKFLOW_STAGES,
    spacesCount: DEMO_OFFICE_SPACES.length,
    spaces: DEMO_OFFICE_SPACES,
    bookingsCount: INITIAL_DEMO_BOOKINGS.length,
    bookings: INITIAL_DEMO_BOOKINGS,
  });
});

app.get('/api/v1/trust/overview', (_req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.status(503).json({
      error: 'DATABASE_UNAVAILABLE: Trust 2.0 records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      mode,
      allowDemoFallback: false,
    });
    return;
  }
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    isDemo: true,
    calculationVersion: TRUST_V2_CALC_VERSION,
    paidBoostAllowed: false,
    dimensionsCount: TRUST_V2_DIMENSIONS.length,
    dimensions: TRUST_V2_DIMENSIONS,
    profilesCount: DEMO_TRUST_V2_PROFILES.length,
    profiles: DEMO_TRUST_V2_PROFILES,
    reviewsCount: INITIAL_DEMO_REVIEWS.length,
    reviews: INITIAL_DEMO_REVIEWS,
    appealsCount: INITIAL_DEMO_APPEALS.length,
    appeals: INITIAL_DEMO_APPEALS,
  });
});

app.get('/api/v1/events/overview', (_req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.status(503).json({
      error: 'DATABASE_UNAVAILABLE: Community & Events records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      mode,
      allowDemoFallback: false,
    });
    return;
  }
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    isDemo: true,
    medicalRecordsAllowed: false,
    autoCashRewardEnabled: false,
    eventTypesCount: COMMUNITY_EVENT_TYPES.length,
    eventTypes: COMMUNITY_EVENT_TYPES,
    lifecycleStagesCount: EVENT_LIFECYCLE_V2_STAGES.length,
    lifecycleStages: EVENT_LIFECYCLE_V2_STAGES,
    eventsCount: DEMO_COMMUNITY_EVENTS_V2.length,
    events: DEMO_COMMUNITY_EVENTS_V2.map(({ qrCheckinSecretTag: _secret, ...safe }) => safe),
  });
});

app.get('/api/v1/finance/simulation', (_req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode !== 'DEMO_MODE') {
    res.status(503).json({
      error: 'DATABASE_UNAVAILABLE: Revenue & Fund records require PostgreSQL in CONNECTED_STAGING / PRODUCTION_MODE.',
      mode,
      allowDemoFallback: false,
    });
    return;
  }
  const summary = summarizeSimulatedRevenue(DEMO_REVENUE_ENTRIES_V2);
  const allocationCheck = validateAllocationScenario(DEFAULT_ILLUSTRATIVE_ALLOCATION);
  const allocationAmounts = allocationCheck.valid
    ? computeSimulatedAllocationAmounts(summary.netRevenueVnd, DEFAULT_ILLUSTRATIVE_ALLOCATION)
    : null;
  res.json({
    version: resolveReleaseVersionString(mode),
    mode,
    isDemo: true,
    simulatedOnly: true,
    mlmForbidden: true,
    realPayoutEnabled: false,
    streamsCount: REVENUE_STREAM_CODES.length,
    streams: REVENUE_STREAM_CODES,
    summary,
    defaultAllocationScenario: DEFAULT_ILLUSTRATIVE_ALLOCATION,
    allocationValidation: allocationCheck,
    allocationAmounts,
    ledgerIds: FUND_LEDGER_IDS,
    ledgers: INITIAL_DEMO_FUND_LEDGERS,
  });
});

app.get('/api/v1/admin/audit', (req: Request, res: Response) => {
  void adminAuditHandler(req, res);
});
app.get('/api/v1/admin/overview', (req: Request, res: Response) => {
  void adminOverviewHandler(req, res);
});
app.all('/api/v1/admin/master-data', (req: Request, res: Response) => {
  void adminMasterDataHandler(req, res);
});

const RESET_DEMO_CODE = 'RESET_DEMO_ONCE_TIM_LAUNCH';
app.get('/api/v1/admin/demo-reset', async (req: Request, res: Response) => {
  const mode = getAppMode();
  res.setHeader('Cache-Control', 'no-store');
  if (mode === 'PRODUCTION_MODE') {
    res.status(403).json({
      ok: false,
      code: 'DEMO_DISABLED_IN_PRODUCTION',
      error: 'DEMO reset endpoints are disabled in PRODUCTION_MODE.',
    });
    return;
  }
  const session = await resolveRequestSessionAsync(req);
  if (mode !== 'DEMO_MODE') {
    const authz = authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true });
    if (!authz.allowed) {
      res.status(authz.status).json({ error: authz.reason, code: authz.code });
      return;
    }
  }
  res.json({
    mode,
    seedSource: 'bizbox_v21_1_pilot_seed',
    confirmationCodeRequired: RESET_DEMO_CODE,
    alreadyReset: false,
    masterDataPreserved: true,
    realDataPreserved: true,
    livePaymentsProtected: true,
    scope: {
      willDeleteIfFlaggedIsDemo: [
        'v14_products (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_service_listings (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_office_listings (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_suppliers (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_business_profiles (is_demo = true AND seed_source LIKE bizbox_v21%)',
        'v14_organizations (is_demo = true AND seed_source LIKE bizbox_v21%)',
      ],
      strictlyPreserved: [
        'v14_user_profiles',
        'v14_organization_memberships',
        'v14_roles (master data)',
        'v14_categories (master data)',
        'v14_orders & v14_payments (all real rows)',
        'All records with data_classification = SOURCE_CHECKED_PRIVATE (Mr. Dot pilot import)',
        'All records with data_classification = OWNER_APPROVED_REAL',
        'v22_import_batches, v22_import_rows, v22_org_source_provenance, v22_proposed_business_contacts, v22_business_claim_requests',
        'All records with is_demo = false',
      ],
    },
    sourceCheckedPrivateProtected: true,
    sqlRpcPreview: 'public.bizbox_preview_demo_reset()',
    sqlRpcExecute: 'public.bizbox_execute_demo_reset(p_confirmation_code, p_backup_manifest)',
    requiresDatabaseRpc: mode !== 'DEMO_MODE',
  });
});

// BIZBOX V22.0 Directory, Taxonomy, Import & Claim API routes
app.all('/api/v1/directory', (req: Request, res: Response) => {
  void v22DirectoryHandler(req, res);
});
app.all('/api/v1/admin/directory-import', (req: Request, res: Response) => {
  void v22DirectoryImportHandler(req, res);
});
app.all('/api/v1/directory/claims', (req: Request, res: Response) => {
  void v22DirectoryClaimsHandler(req, res);
});

// BIZBOX V23.0 Commercial Landing Interest & TIM Ecosystem Connect API routes
app.all('/api/v1/ecosystem/apps', (req: Request, res: Response) => {
  void ecosystemAppsHandler(req, res);
});
app.all('/api/v1/ecosystem/membership', (req: Request, res: Response) => {
  void ecosystemMembershipHandler(req, res);
});
app.all('/api/v1/ecosystem/webhook', (req: Request, res: Response) => {
  void ecosystemWebhookHandler(req, res);
});
app.all('/api/v1/ecosystem/interest', (req: Request, res: Response) => {
  void ecosystemInterestHandler(req, res);
});

// BIZBOX V24.0 Universal Onboarding, Private Document Metadata & TIM Connect API routes
app.all('/api/v1/onboarding', (req: Request, res: Response) => {
  void v24OnboardingHandler(req, res);
});
app.all('/api/v1/onboarding/documents', (req: Request, res: Response) => {
  void v24OnboardingDocumentsHandler(req, res);
});
app.all('/api/v1/ecosystem/connect', (req: Request, res: Response) => {
  v24EcosystemConnectHandler(req, res);
});

// BIZBOX V26.0 Business Website Factory & NEXO Ecosystem API routes
app.all('/api/v1/websites', (req: Request, res: Response) => {
  void v26WebsitesHandler(req, res);
});
app.all('/api/v1/websites/domains', (req: Request, res: Response) => {
  void v26WebsiteDomainsHandler(req, res);
});
app.all('/api/v1/websites/leads', (req: Request, res: Response) => {
  void v26WebsiteLeadsHandler(req, res);
});
app.all('/api/v1/websites/sitemap', (req: Request, res: Response) => {
  void v26WebsiteSitemapHandler(req, res);
});
app.all('/api/v1/nexo/connections', (req: Request, res: Response) => {
  void v26NexoConnectionsHandler(req, res);
});

app.post('/api/v1/admin/demo-reset', async (req: Request, res: Response) => {
  const mode = getAppMode();
  if (mode === 'PRODUCTION_MODE') {
    res.status(403).json({
      ok: false,
      code: 'DEMO_DISABLED_IN_PRODUCTION',
      error: 'DEMO reset mutations are hard-blocked in PRODUCTION_MODE.',
    });
    return;
  }
  const session = await resolveRequestSessionAsync(req);
  if (mode !== 'DEMO_MODE') {
    const authz = authorizeAdminWithMfa(session, 'admin:manage', { requireAal2: true });
    if (!authz.allowed) {
      res.status(authz.status).json({ error: authz.reason, code: authz.code });
      return;
    }
  }
  if (req.body?.confirmation !== RESET_DEMO_CODE) {
    res.status(400).json({ ok: false, code: 'INVALID_CONFIRMATION_CODE', error: `confirmation must equal ${RESET_DEMO_CODE}.` });
    return;
  }
  if (req.body?.backupAcknowledged !== true) {
    res.status(400).json({ ok: false, code: 'BACKUP_ACKNOWLEDGEMENT_REQUIRED', error: 'Export and acknowledge backup before reset.' });
    return;
  }
  recordServerAudit({
    orgId: session?.orgId || 'platform',
    actorId: session?.actorId || 'demo-admin',
    actorRole: session?.role || 'platform_admin',
    action: 'admin:demo_reset_request',
    resourceType: 'pilot_seed',
    resourceId: 'bizbox_v21_1_pilot_seed',
    outcome: 'allowed',
    detail: `mode=${mode} backupAcknowledged=true`,
  });
  res.status(mode === 'DEMO_MODE' ? 200 : 202).json({
    ok: true,
    mode,
    status: mode === 'DEMO_MODE' ? 'SANDBOX_CONFIRMED' : 'SQL_RPC_REQUIRED',
    rpc: 'public.bizbox_execute_demo_reset',
    masterDataPreserved: true,
    realDataPreserved: true,
  });
});

app.post('/api/v1/orders', async (req: Request, res: Response) => {
  const session = await resolveRequestSessionAsync(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required in CONNECTED_STAGING / PRODUCTION_MODE.' });
    return;
  }

  const idempotencyKey = typeof req.body?.idempotencyKey === 'string' ? req.body.idempotencyKey.trim() : '';
  if (!idempotencyKey || idempotencyKey.length < 6 || idempotencyKey.length > 120) {
    res.status(400).json({ error: 'Valid idempotencyKey (6–120 chars) is required.' });
    return;
  }

  const priced = validateAndPriceOrder({
    items: req.body?.items,
    currency: req.body?.currency,
  });

  if (!priced.ok) {
    recordServerAudit({
      orgId: session.orgId,
      actorId: session.actorId,
      actorRole: session.role,
      action: 'order:create',
      resourceType: 'order',
      outcome: 'error',
      detail: priced.code,
    });
    res.status(priced.status).json({ error: priced.error, code: priced.code });
    return;
  }

  const fingerprint = computeOrderFingerprint(
    priced.currency || 'VND',
    (req.body.items as { offerId: string; qty: number }[]).map((x) => ({
      offerId: String(x.offerId),
      qty: Number(x.qty),
    }))
  );

  const existing = await sharedIdempotencyStore.get(idempotencyKey, session.orgId);
  if (existing) {
    if (existing.fingerprint !== fingerprint) {
      recordServerAudit({
        orgId: session.orgId,
        actorId: session.actorId,
        actorRole: session.role,
        action: 'order:create',
        resourceType: 'order',
        resourceId: idempotencyKey,
        outcome: 'denied',
        detail: 'IDEMPOTENCY_CONFLICT',
      });
      res.status(409).json({
        error: 'Conflicting payload for an existing idempotencyKey.',
        code: 'IDEMPOTENCY_CONFLICT',
      });
      return;
    }
    res.json({ ...existing.payload, duplicate: true });
    return;
  }

  const orderId = createStrongId('BBX');
  const record = {
    orderId,
    orgId: session.orgId,
    idempotencyKey,
    requestFingerprint: fingerprint.slice(0, 16),
    catalogVersion: CATALOG_VERSION,
    idempotencyStorage: sharedIdempotencyStore.durability,
    idempotencyNote: 'in_memory_demo_only_not_durable_across_serverless_instances',
    createdAt: new Date().toISOString(),
    demoOnly: true,
    paymentStatus: 'not_processed_demo_mode',
    currency: priced.currency,
    totalGmvVnd: priced.totalGmvVnd,
    totalVatVnd: priced.totalVatVnd,
    totalDeliveryVnd: priced.totalDeliveryVnd,
    totalCommissionVnd: priced.totalCommissionVnd,
    grandTotalVnd: priced.grandTotalVnd,
    requiresApproval: priced.requiresApproval,
    subOrders: priced.subOrders,
  };

  try {
    const bundle = getDurablePersistenceBundle(session.mode);
    await bundle.transactionStore.save({
      orderId,
      orgId: session.orgId,
      actorId: session.actorId,
      catalogVersion: CATALOG_VERSION,
      currency: priced.currency || 'VND',
      totalGmvVnd: priced.totalGmvVnd || 0,
      grandTotalVnd: priced.grandTotalVnd || 0,
      requiresApproval: Boolean(priced.requiresApproval),
      demoOnly: session.mode === 'DEMO_MODE',
      payload: record,
    });
  } catch (err) {
    res.status(503).json({ error: err instanceof Error ? err.message : 'Database unavailable.' });
    return;
  }

  await sharedIdempotencyStore.set(idempotencyKey, {
    orgId: session.orgId,
    fingerprint,
    status: 201,
    payload: record,
    createdAt: record.createdAt,
  });

  recordServerAudit({
    orgId: session.orgId,
    actorId: session.actorId,
    actorRole: session.role,
    action: 'order:create',
    resourceType: 'order',
    resourceId: orderId,
    outcome: session.mode === 'DEMO_MODE' ? 'simulated' : 'allowed',
    detail: `gmv=${priced.totalGmvVnd}`,
  });

  res.status(201).json({ ...record, duplicate: false });
});

app.post('/api/v1/ai/assist', async (req: Request, res: Response) => {
  const prompt = typeof req.body?.prompt === 'string' ? req.body.prompt.trim() : '';
  if (!prompt) {
    res.status(400).json({ error: 'prompt string is required.' });
    return;
  }
  const result = await runServerAiAssist({
    task: typeof req.body?.task === 'string' ? req.body.task : 'search',
    prompt,
    locale: typeof req.body?.locale === 'string' ? req.body.locale : 'vi',
    context: typeof req.body?.context === 'object' && req.body?.context ? req.body.context : undefined,
  });
  res.status(result.status).json(result.payload);
});

// Explicit JSON 404 for unknown API paths — never fall back to index.html
app.all('/api/*', (req: Request, res: Response) => {
  res.status(404).json({
    error: 'API endpoint not found',
    path: req.originalUrl,
    status: 404,
  });
});

async function startServer() {
  // Fail-fast in PRODUCTION_MODE when mandatory configuration is missing
  const envCheck = assertStartupEnvironment();
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    app.get('/favicon.ico', (_req: Request, res: Response) => {
      res.type('image/x-icon').sendFile(path.resolve(process.cwd(), 'public/favicon.ico'));
    });
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BIZBOX ${APP_RELEASE_LABEL} (${APP_VERSION_CORE}) server running on http://localhost:${PORT} (${envCheck.mode})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BIZBOX server:', err);
  process.exit(1);
});
