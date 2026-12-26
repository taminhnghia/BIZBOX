#!/usr/bin/env node
/**
 * BIZBOX 360 V17.0-RC — Multi-Locale / Multi-Viewport Playwright E2E Script
 * Usage:
 *   BASE_URL=http://localhost:3000 npm run i18n:e2e
 *
 * Launches real Playwright Chromium/Firefox/WebKit only when browser binaries exist.
 * Otherwise executes HTTP-level checks and honestly reports Playwright as SKIPPED / NOT_RUN.
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const BROWSER_NAME = (process.env.BROWSER || 'chromium').toLowerCase();
const LOCALES = ['vi', 'en', 'zh', 'ja', 'ko'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];
const KEY_ROUTES = [
  '/',
  '/tools',
  '/tools/selling-price-calculator',
  '/workflows',
  '/pillars',
  '/business-360',
  '/admin-center',
  '/vn-korea',
];

async function runHttpLocaleCheck() {
  let ok = 0;
  let fail = 0;
  for (const loc of LOCALES) {
    for (const p of [`/${loc}/`, `/${loc}/vn-korea`, `/${loc}/global-directory`]) {
      const res = await fetch(`${BASE_URL}${p}`);
      const body = await res.text();
      if (res.status === 200 && body.includes('BIZBOX') && body.includes('Noto+Sans+KR') && body.includes('ko-KR') && body.includes('og-thumbnail.jpg')) {
        ok += 1;
      } else {
        fail += 1;
        console.error(`FAIL HTTP check: ${p} -> status=${res.status}`);
      }
    }
  }
  console.log(`HTTP locale route checks (NOT browser E2E): ${ok} passed, ${fail} failed.`);
  return fail;
}

async function run() {
  let browserType;
  try {
    const pw = await import('playwright');
    browserType = pw[BROWSER_NAME] || pw.chromium;
  } catch {
    console.log('SKIP: Playwright/Chromium is NOT installed in this container — browser E2E was NOT executed.');
    console.log('Running HTTP-level multi-locale verification fallback only...');
    const httpFail = await runHttpLocaleCheck();
    process.exit(httpFail > 0 ? 1 : 0);
  }

  let browser;
  let passed = 0;
  let failed = 0;
  const outDir = path.join(process.cwd(), 'test-results');
  try {
    browser = await browserType.launch({ headless: true });
    fs.mkdirSync(outDir, { recursive: true });
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));

      for (const route of KEY_ROUTES) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
        if (!overflow) {
          passed += 1;
          console.log(`PASS: [${BROWSER_NAME}:${vp.name}] ${route}`);
        } else {
          failed += 1;
          console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] ${route} horizontal overflow`);
        }
      }

      for (const loc of LOCALES) {
        await page.goto(`${BASE_URL}/${loc}/vn-korea`, { waitUntil: 'networkidle' });
        const lang = await page.evaluate(() => document.documentElement.lang);
        if (lang.toLowerCase().startsWith(loc)) {
          passed += 1;
        } else {
          failed += 1;
          console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] /${loc}/vn-korea lang=${lang}`);
        }
      }

      if (vp.name === 'desktop' || vp.name === 'mobile') {
        await page.goto(`${BASE_URL}/tools`, { waitUntil: 'networkidle' });
        await page.screenshot({ path: path.join(outDir, `tools-${BROWSER_NAME}-${vp.name}.png`), fullPage: false });
      }

      if (errors.length > 0) {
        failed += errors.length;
        console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] page errors:`, errors);
      }
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
  }

  console.log(`\nPlaywright E2E (${BROWSER_NAME}) summary: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('E2E check error:', err);
  process.exit(1);
});
