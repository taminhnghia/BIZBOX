import type { IncomingMessage, ServerResponse } from 'http';
import { ALL_TOOLS, TOOL_CATEGORIES, TOOL_CATEGORY_LABELS } from '../../../src/lib/toolsEngine.js';

export default function handler(_req: IncomingMessage, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.statusCode = 200;
  res.end(
    JSON.stringify({
      version: '19.0.0-RC.2',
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
    })
  );
}
