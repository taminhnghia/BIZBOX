#!/usr/bin/env node
/**
 * BIZBOX 360 V13.1 — Pure Language Leakage Gate Scanner
 * Usage: npm run i18n:leakage
 *
 * Strictly enforces zero prohibited mixed-language/system-token leaks across the
 * V13.1 pure-language core UI/i18n surface, and reports remaining legacy hits
 * inside specialized modules honestly (without failing on allowlisted tokens).
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const CORE_FILES = [
  'src/components/NavigationShell.tsx',
  'src/components/CartCheckoutDrawer.tsx',
  'src/components/ActivityDrawer.tsx',
  'src/components/SmartBasketPanel.tsx',
  'src/components/ErrorBoundary.tsx',
  'src/components/SiteFooter.tsx',
  'src/lib/i18n.ts',
  'src/lib/i18nEngine.ts',
  'src/lib/navI18n.ts',
  'src/lib/statusLabels.ts',
  'src/lib/demoDataI18n.ts',
  'src/lib/router.ts',
  'src/lib/workflowEngine.ts',
  'src/context/AppContext.tsx',
];

const CORE_RULES = [
  { id: 'RAW_DEMO_MODE_IN_COPY', regex: /['"`][^'"`]*\bDEMO_MODE\b[^'"`]*['"`]/g },
  { id: 'BILINGUAL_RFQ_PAREN', regex: /\(RFQ\)/g },
  { id: 'MIXED_SELLER_STUDIO_VI', regex: /['"`][^'"`]*Seller Studio[^'"`]*['"`]/g },
  { id: 'MIXED_BUYER_STUDIO_VI', regex: /['"`][^'"`]*Buyer Studio[^'"`]*['"`]/g },
  { id: 'MIXED_BRAND_CENTER_VI', regex: /['"`][^'"`]*Brand Center[^'"`]*['"`]/g },
  { id: 'MIXED_PROJECT_ROOM_VI', regex: /['"`][^'"`]*Project Room[^'"`]*['"`]/g },
  { id: 'MIXED_ADMIN_TOWER_VI', regex: /['"`][^'"`]*Admin Control Tower[^'"`]*['"`]/g },
  { id: 'STALE_V13_0_BANNER', regex: /['"`][^'"`]*BIZBOX 360 V13\.0[^'"`]*['"`]/g },
  { id: 'JA_MIXED_RFQ_BUTTON', regex: /RFQを送信/g },
];

const coreViolations = [];
const lineIsComment = (line) => {
  const t = line.trim();
  return t.startsWith('//') || t.startsWith('*') || t.startsWith('/*');
};

for (const rel of CORE_FILES) {
  const full = path.join(ROOT, rel);
  if (!fs.existsSync(full)) continue;
  const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
  let currentLocaleBlock = null;
  let braceDepth = 0;
  let localeStartDepth = -1;
  lines.forEach((line, idx) => {
    if (rel === 'src/components/SiteFooter.tsx' || rel === 'src/lib/navI18n.ts') {
      const locMatch = line.match(/^\s{2}(vi|en|zh|ja|ko)\s*:\s*\{/);
      if (locMatch) {
        currentLocaleBlock = locMatch[1];
        localeStartDepth = braceDepth;
      }
      braceDepth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      if (currentLocaleBlock && braceDepth <= localeStartDepth) {
        currentLocaleBlock = null;
        localeStartDepth = -1;
      }
    }
    if (lineIsComment(line)) return;
    if (rel === 'src/lib/statusLabels.ts' || rel === 'src/lib/i18nEngine.ts') {
      if (/^\s*(DEMO_MODE|CONNECTED_STAGING|PRODUCTION_MODE)\s*:/.test(line)) return;
    }
    if (rel === 'src/context/AppContext.tsx' && /===?\s*'DEMO_MODE'|!==?\s*'DEMO_MODE'|:\s*'DEMO_MODE'/.test(line)) return;
    for (const rule of CORE_RULES) {
      if (rule.id === 'RAW_DEMO_MODE_IN_COPY' && (/===?\s*'DEMO_MODE'|!==?\s*'DEMO_MODE'|\|\s*'DEMO_MODE'|mode:\s*'DEMO_MODE'/.test(line))) {
        continue;
      }
      const isEnglishPhraseRule = rule.id.endsWith('_VI');
      if (isEnglishPhraseRule && currentLocaleBlock === 'en') {
        continue;
      }
      if (rule.regex.test(line)) {
        rule.regex.lastIndex = 0;
        coreViolations.push({ file: rel, line: idx + 1, rule: rule.id, snippet: line.trim().slice(0, 140) });
      }
      rule.regex.lastIndex = 0;
    }
  });
}

// Residual advisory scan across src/modules/
const modulesDir = path.join(ROOT, 'src/modules');
const advisoryHits = [];
if (fs.existsSync(modulesDir)) {
  for (const name of fs.readdirSync(modulesDir)) {
    if (!name.endsWith('.tsx') && !name.endsWith('.ts')) continue;
    const full = path.join(modulesDir, name);
    const lines = fs.readFileSync(full, 'utf8').split(/\r?\n/);
    let count = 0;
    for (const line of lines) {
      if (lineIsComment(line)) continue;
      if (/\(RFQ\)|DEMO_MODE|Seller Studio|Buyer Studio|Brand Center|Project Room|Admin Control Tower/.test(line)) {
        if (/===?\s*'DEMO_MODE'|!==?\s*'DEMO_MODE'/.test(line)) continue;
        count += 1;
      }
    }
    if (count > 0) advisoryHits.push({ file: `src/modules/${name}`, hits: count });
  }
}

console.log('=== BIZBOX 360 V13.1 LANGUAGE LEAKAGE SCAN ===');
console.log(`Core surface checked: ${CORE_FILES.length} files`);
console.log(`Core violations: ${coreViolations.length}`);
if (coreViolations.length > 0) {
  for (const v of coreViolations) {
    console.error(`FAIL [${v.rule}] ${v.file}:${v.line} -> ${v.snippet}`);
  }
}

const totalAdvisory = advisoryHits.reduce((s, h) => s + h.hits, 0);
console.log(`Advisory module-level legacy hits (outside core surface): ${totalAdvisory} across ${advisoryHits.length} file(s)`);
for (const h of advisoryHits.sort((a, b) => b.hits - a.hits).slice(0, 20)) {
  console.log(`  - ${h.file}: ${h.hits}`);
}

process.exit(coreViolations.length > 0 ? 1 : 0);
