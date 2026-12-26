#!/usr/bin/env node
/**
 * BIZBOX 360 V19.0.0-RC.1 — Multi-Locale / Multi-Viewport Playwright E2E Script
 * Usage:
 *   BASE_URL=http://localhost:3000 npm run e2e
 *   BROWSER=firefox BASE_URL=http://localhost:3000 npm run e2e
 *
 * Launches real Playwright Chromium/Firefox/WebKit when browser binaries exist.
 * In CI (CI=true), missing browsers fail loudly.
 * Locally without browser binaries, executes HTTP fallback and reports BLOCKED honestly.
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const BROWSER_NAME = (process.env.BROWSER || 'chromium').toLowerCase();
const IS_CI = process.env.CI === 'true' || process.env.CI === '1';
const LOCALES = ['vi', 'en', 'zh', 'ja', 'ko'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];
const KEY_ROUTES = [
  '/',
  '/shopping',
  '/services',
  '/space',
  '/commerce',
  '/orders',
  '/admin-center',
  '/tools',
  '/tools/selling-price-calculator',
  '/workflows',
  '/pillars',
  '/business-360',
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
    if (IS_CI) {
      console.error('FAIL: Playwright package is missing in CI.');
      process.exit(1);
    }
    console.log('BLOCKED: Playwright package is NOT installed — browser E2E was NOT executed.');
    const httpFail = await runHttpLocaleCheck();
    process.exit(httpFail > 0 ? 1 : 0);
  }

  let browser;
  try {
    browser = await browserType.launch({ headless: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (IS_CI) {
      console.error(`FAIL: Could not launch Playwright ${BROWSER_NAME} in CI: ${msg}`);
      process.exit(1);
    }
    console.log(`BLOCKED: Playwright ${BROWSER_NAME} binary is NOT available in this environment (CHROMIUM_ABSENT) — browser E2E was NOT executed.`);
    const httpFail = await runHttpLocaleCheck();
    process.exit(httpFail > 0 ? 1 : 0);
  }

  let passed = 0;
  let failed = 0;
  const outDir = path.join(process.cwd(), 'test-results');
  try {
    fs.mkdirSync(outDir, { recursive: true });
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));

      for (const route of KEY_ROUTES) {
        await page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
        const checkState = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
          textLen: (document.body.innerText || '').trim().length,
        }));
        if (!checkState.overflow && checkState.textLen > 40) {
          passed += 1;
          console.log(`PASS: [${BROWSER_NAME}:${vp.name}] ${route}`);
        } else {
          failed += 1;
          console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] ${route} overflow=${checkState.overflow} textLen=${checkState.textLen}`);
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
        for (const shotRoute of ['/', '/shopping', '/services', '/space', '/admin-center', '/tools']) {
          const slug = shotRoute === '/' ? 'home' : shotRoute.slice(1);
          await page.goto(`${BASE_URL}${shotRoute}`, { waitUntil: 'networkidle' });
          await page.screenshot({ path: path.join(outDir, `${slug}-${BROWSER_NAME}-${vp.name}.png`), fullPage: false });
        }
      }

      if (errors.length > 0) {
        failed += errors.length;
        console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] page errors:`, errors);
      }
      await page.close();
    }
  } finally {
    await browser.close();
  }

  console.log(`\nPlaywright E2E (${BROWSER_NAME}) summary: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('E2E check error:', err);
  process.exit(1);
});
