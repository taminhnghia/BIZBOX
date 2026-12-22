import express, { type Request, type Response, type NextFunction } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const APP_MODE = process.env.APP_MODE === 'CONNECTED_MODE' ? 'CONNECTED_MODE' : 'DEMO_MODE';
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

app.use(express.json({ limit: '1mb' }));

// Security headers (baseline hardening)
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Simple sliding-window rate limiter per IP for API endpoints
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

// Versioned API v1
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'BIZBOX API v1',
    mode: APP_MODE,
    timezone: 'Asia/Ho_Chi_Minh',
    currency: 'VND',
    aiLiveConfigured: Boolean(GEMINI_API_KEY),
    paymentsEnabled: false,
  });
});

app.get('/api/v1/integrations/status', (_req: Request, res: Response) => {
  res.json({
    mode: APP_MODE,
    adapters: [
      { id: 'nexo-erp', name: 'NEXO ERP', status: 'mock_adapter' },
      { id: 'vinaoffice', name: 'VinaOffice', status: 'mock_adapter' },
      { id: 'nexo-one', name: 'NEXO One', status: 'mock_adapter' },
      { id: 'nestra', name: 'NESTRA', status: 'mock_adapter' },
      { id: 'ntrip', name: 'NTrip', status: 'mock_adapter' },
      { id: 'socivi', name: 'SOCIVI', status: 'mock_adapter' },
      { id: 'roar-coffee', name: 'ROAR Coffee', status: 'mock_adapter' },
      { id: 'vietsource', name: 'VietSource', status: 'mock_adapter' },
      { id: 'viecai', name: 'ViecAI', status: 'mock_adapter' },
    ],
  });
});

// Idempotency store for demo orders
const processedOrderKeys = new Map<string, { orderId: string; createdAt: string }>();

app.post('/api/v1/orders', (req: Request, res: Response) => {
  const { idempotencyKey, totalGmvVnd, subOrderCount } = req.body ?? {};
  if (!idempotencyKey || typeof idempotencyKey !== 'string') {
    res.status(400).json({ error: 'idempotencyKey is required.' });
    return;
  }
  const existing = processedOrderKeys.get(idempotencyKey);
  if (existing) {
    res.json({ ...existing, duplicate: true, demoOnly: true });
    return;
  }
  const record = {
    orderId: `BBX-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
  };
  processedOrderKeys.set(idempotencyKey, record);
  res.status(201).json({
    ...record,
    duplicate: false,
    demoOnly: true,
    totalGmvVnd: Number(totalGmvVnd) || 0,
    subOrderCount: Number(subOrderCount) || 1,
    paymentStatus: 'not_processed_demo_mode',
  });
});

// Optional server-side Gemini AI via Interactions API (never exposes key to browser)
app.post('/api/v1/ai/assist', async (req: Request, res: Response) => {
  const { task, prompt, context } = req.body ?? {};
  if (!prompt || typeof prompt !== 'string') {
    res.status(400).json({ error: 'Prompt string is required.' });
    return;
  }

  if (!GEMINI_API_KEY) {
    // Explicit deterministic fallback flag so frontend transparently labels demo intelligence
    res.status(200).json({
      source: 'demo_deterministic',
      disclaimer:
        'Chế độ DEMO không cấu hình GEMINI_API_KEY. Sử dụng bộ xử lý xác định (deterministic) — không tự bịa giá, tồn kho hoặc nhà cung cấp.',
      summary: `Đã nhận yêu cầu "${task || 'search'}": ${prompt.slice(0, 120)}`,
      recommendations: [
        'Rà soát kết quả từ danh mục chuẩn (canonical catalog) và so sánh ít nhất 3 đề xuất nhà bán.',
        'Xác nhận thông tin VAT, MOQ và bảo hành trước khi phê duyệt đơn hàng hoặc gửi RFQ.',
      ],
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are the BIZBOX Enterprise Procurement Assistant for Vietnam. Respond concisely in Vietnamese. Never fabricate live product prices, stock counts, or verified supplier claims. Clearly distinguish advisory suggestions from confirmed transaction data.',
      input: `Task: ${task || 'search'}\nContext: ${JSON.stringify(context || {})}\nUser Request: ${prompt}`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            summary: { type: 'string' },
            recommendations: {
              type: 'array',
              items: { type: 'string' },
            },
          },
          required: ['summary', 'recommendations'],
        },
      },
      store: false,
    });

    const parsed = JSON.parse(interaction.output_text?.trim() || '{}');
    res.json({
      source: 'gemini_server',
      disclaimer:
        'Gợi ý AI cần được người dùng phê duyệt trước khi đặt hàng, đặt dịch vụ hoặc gửi RFQ. Không tự động xác nhận giá hoặc tồn kho.',
      summary: parsed.summary || 'Đã phân tích yêu cầu.',
      recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
    });
  } catch (err) {
    console.error('Gemini API error:', err);
    res.status(502).json({
      error: 'AI service temporarily unavailable. Using local deterministic fallback on client.',
    });
  }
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
