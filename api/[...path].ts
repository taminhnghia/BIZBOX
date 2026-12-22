import type { IncomingMessage, ServerResponse } from 'http';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 404;
  res.end(
    JSON.stringify({
      error: 'API endpoint not found',
      path: req.url || '/api/*',
      status: 404,
    })
  );
}
