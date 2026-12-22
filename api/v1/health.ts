import type { IncomingMessage, ServerResponse } from 'http';
import { getHealthPayload } from '../_shared/platformInfo.js';

export default function handler(_req: IncomingMessage, res: ServerResponse & { status?: (c: number) => any; json?: (b: any) => any }) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 200;
  res.end(JSON.stringify(getHealthPayload()));
}
