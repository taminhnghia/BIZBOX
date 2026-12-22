import type { IncomingMessage, ServerResponse } from 'http';
import { ECOSYSTEM_ADAPTERS_SERVER } from '../../_shared/platformInfo.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      mode: process.env.APP_MODE === 'CONNECTED_MODE' ? 'CONNECTED_MODE' : 'DEMO_MODE',
      note: 'All ecosystem adapters operate in mock mode until verified API contracts and credentials are configured server-side.',
      adapters: ECOSYSTEM_ADAPTERS_SERVER,
    })
  );
}
