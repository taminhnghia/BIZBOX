import type { IncomingMessage, ServerResponse } from 'http';
import { runServerAiAssist } from '../../_shared/aiService.js';

async function readJsonBody(req: IncomingMessage & { body?: unknown }): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: IncomingMessage & { body?: unknown }, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ error: 'Method Not Allowed. Use POST.' }));
    return;
  }

  let body: Record<string, unknown>;
  try {
    body = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
    return;
  }

  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : '';
  if (!prompt) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: 'prompt string is required.' }));
    return;
  }

  const result = await runServerAiAssist({
    task: typeof body.task === 'string' ? body.task : 'search',
    prompt,
    locale: typeof body.locale === 'string' ? body.locale : 'vi',
    context: typeof body.context === 'object' && body.context ? (body.context as Record<string, unknown>) : undefined,
  });

  res.statusCode = result.status;
  res.end(JSON.stringify(result.payload));
}
