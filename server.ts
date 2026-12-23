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
import { ECOSYSTEM_ADAPTERS_SERVER, getHealthPayload } from './api/_shared/platformInfo.ts';
import {
  authorizeAction,
  checkRateLimit,
  getAppMode,
  getClientIp,
  getServerAuditLogs,
  recordServerAudit,
  resolveRequestSession,
  sharedIdempotencyStore,
} from './api/_shared/security.ts';
import { runExplainableMatching } from './src/lib/matchingEngine.ts';
import { SEED_PRODUCTS, SEED_SELLERS, SEED_SERVICES } from './src/data/seed.ts';
import { buildCatalogIndex, queryCatalogIndex } from './src/lib/catalogScaleEngine.ts';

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

app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.json(getHealthPayload());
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
    version: '11.0.0-demo',
    note: 'All NEXO ecosystem contracts remain guarded behind disabled feature flags until verified tests and server credentials are configured.',
    contracts,
  });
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
    indexedProducts: catalogIndex.totalProducts,
    indexedServices: catalogIndex.totalServices,
    capacityNote: 'Indexed architecture validated for 3,000+ SKUs and 500+ services.',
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

app.get('/api/v1/admin/audit', (req: Request, res: Response) => {
  const mode = getAppMode();
  const session = resolveRequestSession(req);
  if (mode === 'CONNECTED_MODE') {
    const authz = authorizeAction(session, 'audit:read');
    if (!authz.allowed) {
      res.status(authz.status).json({ error: authz.reason });
      return;
    }
  }
  const isAdmin = session?.role === 'platform_admin' || session?.role === 'data_steward';
  const logs = getServerAuditLogs(session?.orgId, isAdmin);
  res.json({
    mode,
    orgId: session?.orgId || 'org-demo-default',
    note: 'DEMO audit buffer resets on restart; production uses public.audit_logs in PostgreSQL.',
    count: logs.length,
    logs,
  });
});

app.post('/api/v1/orders', async (req: Request, res: Response) => {
  const session = resolveRequestSession(req);
  if (!session) {
    res.status(401).json({ error: 'Authentication required in CONNECTED_MODE.' });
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
    outcome: 'simulated',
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
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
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
    console.log(`BIZBOX server running on http://localhost:${PORT} (${getAppMode()})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BIZBOX server:', err);
  process.exit(1);
});
