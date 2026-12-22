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

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const APP_MODE = process.env.APP_MODE === 'CONNECTED_MODE' ? 'CONNECTED_MODE' : 'DEMO_MODE';

app.use(express.json({ limit: '1mb' }));

// Baseline security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple sliding-window rate limiter per IP (demonstration-only in-memory)
const rateBuckets = new Map<string, { count: number; resetAt: number }>();
function apiRateLimiter(req: Request, res: Response, next: NextFunction) {
  const key = req.ip || 'local';
  const now = Date.now();
  const bucket = rateBuckets.get(key);
  if (!bucket || now > bucket.resetAt) {
    rateBuckets.set(key, { count: 1, resetAt: now + 60_000 });
    next();
    return;
  }
  bucket.count += 1;
  if (bucket.count > 120) {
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
    mode: APP_MODE,
    note: 'All ecosystem adapters operate in mock mode until verified API contracts and credentials are configured server-side.',
    adapters: ECOSYSTEM_ADAPTERS_SERVER,
  });
});

// In-memory demo idempotency map bound to SHA-256 payload fingerprint (NOT durable across serverless instances)
const processedOrderKeys = new Map<string, { fingerprint: string; payload: Record<string, unknown> }>();

app.post('/api/v1/orders', (req: Request, res: Response) => {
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

  const existing = processedOrderKeys.get(idempotencyKey);
  if (existing) {
    if (existing.fingerprint !== fingerprint) {
      res.status(409).json({
        error: 'Conflicting payload for an existing idempotencyKey.',
        code: 'IDEMPOTENCY_CONFLICT',
      });
      return;
    }
    res.json({ ...existing.payload, duplicate: true });
    return;
  }

  const record = {
    orderId: createStrongId('BBX'),
    idempotencyKey,
    requestFingerprint: fingerprint.slice(0, 16),
    catalogVersion: CATALOG_VERSION,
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
  processedOrderKeys.set(idempotencyKey, { fingerprint, payload: record });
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
    console.log(`BIZBOX server running on http://localhost:${PORT} (${APP_MODE})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BIZBOX server:', err);
  process.exit(1);
});
