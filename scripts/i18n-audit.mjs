#!/usr/bin/env node
/**
 * BIZBOX 360 V13.1 — Pure Language & Localization Repository Audit
 * Usage: npm run i18n:audit
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SRC = path.join(ROOT, 'src');

function walk(dir, exts = ['.ts', '.tsx', '.js', '.jsx', '.json']) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (['node_modules', 'dist', '.git'].includes(entry.name)) continue;
      results.push(...walk(full, exts));
    } else if (exts.includes(path.extname(entry.name))) {
      results.push(full);
    }
  }
  return results;
}

const files = walk(SRC);
const apiFiles = walk(path.join(ROOT, 'api'));
const allFiles = [...files, ...apiFiles];

const routeFile = fs.readFileSync(path.join(SRC, 'lib/router.ts'), 'utf8');
const routeTypeBlock = routeFile.match(/export type RouteName =([\s\S]*?);/);
const routeNames = routeTypeBlock
  ? [...routeTypeBlock[1].matchAll(/'([^']+)'/g)].map((m) => m[1])
  : [];

const patterns = [
  { name: 'DEMO_MODE_literal', regex: /\bDEMO_MODE\b/g },
  { name: 'bilingual_rfq_paren', regex: /\(RFQ\)/g },
  { name: 'seller_studio_literal', regex: /Seller Studio/g },
  { name: 'buyer_studio_literal', regex: /Buyer Studio/g },
  { name: 'brand_center_literal', regex: /Brand Center/g },
  { name: 'project_room_literal', regex: /Project Room/g },
  { name: 'admin_control_tower_literal', regex: /Admin Control Tower/g },
  { name: 'bizbox_mall_literal', regex: /BIZBOX Mall/g },
  { name: 'raw_v13_0_ref', regex: /V13\.0|13\.0\.0/g },
];

const patternCounts = {};
for (const p of patterns) patternCounts[p.name] = { total: 0, files: new Set() };

const moduleStats = {
  components: { files: 0, hits: 0 },
  modules: { files: 0, hits: 0 },
  lib: { files: 0, hits: 0 },
  data: { files: 0, hits: 0 },
  context: { files: 0, hits: 0 },
  api: { files: 0, hits: 0 },
};

const vietnameseRegex = /[ăâđêôơưĂÂĐÊÔƠƯáàảãạấầẩẫậắằẳẵặéèẻẽẹếềểễệíìỉĩịóòỏõọốồổỗộớờởỡợúùủũụứừửữựýỳỷỹỵ]/;
let filesWithVietnameseCopy = 0;

for (const file of allFiles) {
  const rel = path.relative(ROOT, file).replace(/\\/g, '/');
  const content = fs.readFileSync(file, 'utf8');
  if (vietnameseRegex.test(content)) filesWithVietnameseCopy += 1;

  const bucket = rel.startsWith('src/components/')
    ? 'components'
    : rel.startsWith('src/modules/')
      ? 'modules'
      : rel.startsWith('src/lib/')
        ? 'lib'
        : rel.startsWith('src/data/')
          ? 'data'
          : rel.startsWith('src/context/')
            ? 'context'
            : rel.startsWith('api/')
              ? 'api'
              : null;

  if (bucket) moduleStats[bucket].files += 1;

  // Exclude code comments and pure-locale English/allowlist files for string-leak counts
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('//') || trimmed.startsWith('*') || trimmed.startsWith('/*')) continue;
    for (const p of patterns) {
      const m = line.match(p.regex);
      if (m) {
        patternCounts[p.name].total += m.length;
        patternCounts[p.name].files.add(rel);
        if (bucket) moduleStats[bucket].hits += m.length;
      }
    }
  }
}

const report = {
  version: '13.1.0',
  generatedAt: new Date().toISOString(),
  inventory: {
    srcFiles: files.length,
    apiFiles: apiFiles.length,
    totalScannedFiles: allFiles.length,
    filesWithVietnameseCopy,
    routeCount: routeNames.length,
  },
  byDirectory: moduleStats,
  patterns: Object.fromEntries(
    Object.entries(patternCounts).map(([k, v]) => [k, { total: v.total, fileCount: v.files.size }])
  ),
};

console.log('=== BIZBOX 360 V13.1 I18N AUDIT ===');
console.log(JSON.stringify(report, null, 2));
