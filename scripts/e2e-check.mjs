#!/usr/bin/env node
/**
 * BIZBOX 360 V13.1 — Multi-Locale / Viewport E2E Verification Script
 * Usage:
 *   BASE_URL=http://localhost:3000 npm run i18n:e2e
 *
 * Runs Playwright Chromium verification only when installed.
 * Otherwise executes HTTP-level checks and clearly reports Playwright as SKIPPED.
 */

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const LOCALES = ['vi', 'en', 'zh', 'ja', 'ko'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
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
  let chromium;
  try {
    const pw = await import('playwright');
    chromium = pw.chromium;
  } catch {
    console.log('SKIP: Playwright/Chromium is NOT installed in this container — browser E2E was NOT executed.');
    console.log('Running HTTP-level multi-locale verification fallback only...');
    const httpFail = await runHttpLocaleCheck();
    process.exit(httpFail > 0 ? 1 : 0);
  }

  let browser;
  let passed = 0;
  let failed = 0;
  try {
    browser = await chromium.launch({ headless: true });
    for (const vp of VIEWPORTS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const errors = [];
      page.on('pageerror', (err) => errors.push(err.message));

      for (const loc of LOCALES) {
        await page.goto(`${BASE_URL}/${loc}/vn-korea`, { waitUntil: 'networkidle' });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 2);
        const lang = await page.evaluate(() => document.documentElement.lang);
        if (!overflow && lang.toLowerCase().startsWith(loc)) {
          passed += 1;
          console.log(`PASS: [${vp.name}] /${loc}/vn-korea lang=${lang}`);
        } else {
          failed += 1;
          console.error(`FAIL: [${vp.name}] /${loc}/vn-korea overflow=${overflow} lang=${lang}`);
        }
      }
      if (errors.length > 0) {
        failed += errors.length;
        console.error(`FAIL: [${vp.name}] page errors:`, errors);
      }
      await page.close();
    }
  } finally {
    if (browser) await browser.close();
  }

  console.log(`\nPlaywright E2E summary: ${passed} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

run().catch((err) => {
  console.error('E2E check error:', err);
  process.exit(1);
});
