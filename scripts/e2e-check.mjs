#!/usr/bin/env node
/**
 * BIZBOX 360 V23.0.0 — Multi-Locale / Multi-Viewport Playwright E2E Script
 * Usage:
 *   BASE_URL=http://localhost:3000 npm run e2e
 *   BROWSER=firefox BASE_URL=http://localhost:3000 npm run e2e
 *   CI=true BROWSER=webkit BASE_URL=https://bizbox-nine.vercel.app npm run e2e
 *
 * Launches real Playwright Chromium/Firefox/WebKit when browser binaries exist.
 * Captures pageerror, console errors, failed network requests, screenshots,
 * Playwright traces, and a structured JSON report under test-results/.
 * In CI (CI=true), missing browsers fail loudly.
 * Locally without browser binaries, executes HTTP check separately and reports BLOCKED honestly.
 */
import fs from 'node:fs';
import path from 'node:path';

const BASE_URL = (process.env.BASE_URL || 'http://localhost:3000').replace(/\/+$/, '');
const BROWSER_NAME = (process.env.BROWSER || 'chromium').toLowerCase();
const ALLOWED_BROWSERS = new Set(['chromium', 'firefox', 'webkit']);
const IS_CI = process.env.CI === 'true' || process.env.CI === '1';
const LOCALES = ['vi', 'en', 'zh', 'ja', 'ko'];
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'mobile', width: 390, height: 844 },
];
const KEY_ROUTES = [
  '/',
  '/login',
  '/privacy',
  '/terms',
  '/directory',
  '/shopping',
  '/services',
  '/space',
  '/commerce',
  '/orders',
  '/events',
  '/trust-v2',
  '/rewards',
  '/tools',
  '/tools/selling-price-calculator',
  '/workflows',
  '/pillars',
  '/business-360',
  '/business-360/roar-coffee-roastery',
  '/contact-spheres',
  '/vn-korea',
  '/admin-center',
  '/integration-control',
  '/readiness',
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
  if (!ALLOWED_BROWSERS.has(BROWSER_NAME)) {
    console.error(`FAIL: Unsupported BROWSER="${BROWSER_NAME}". Use chromium, firefox, or webkit.`);
    process.exit(1);
  }

  let browserType;
  try {
    const pw = await import('playwright');
    browserType = pw[BROWSER_NAME];
    if (!browserType) {
      throw new Error(`Browser launcher "${BROWSER_NAME}" missing from playwright module.`);
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (IS_CI) {
      console.error(`FAIL: Playwright package/launcher unavailable in CI: ${msg}`);
      process.exit(1);
    }
    console.log(`BLOCKED: Playwright package is NOT available — browser E2E (${BROWSER_NAME}) was NOT executed.`);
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
  const report = {
    version: '23.0.0',
    browser: BROWSER_NAME,
    baseUrl: BASE_URL,
    timestamp: new Date().toISOString(),
    consoleErrors: [],
    pageErrors: [],
    networkFailures: [],
    routesChecked: KEY_ROUTES.length,
    localesChecked: LOCALES,
    viewportsChecked: VIEWPORTS.map((v) => v.name),
    passed: 0,
    failed: 0,
  };
  const outDir = path.join(process.cwd(), 'test-results');
  // Respect the real per-IP rate limiter. The preceding smoke suite shares this
  // local server and IP; allow its bucket to expire without changing server policy.
  const targetOrigin = new URL(BASE_URL).origin;
  const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(new URL(BASE_URL).hostname);
  const apiRequestTimes = [];
  const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
  const pruneRequests = () => {
    const cutoff = Date.now() - 60_000;
    while (apiRequestTimes.length && apiRequestTimes[0] <= cutoff) apiRequestTimes.shift();
  };
  async function pacedGoto(page, route) {
    pruneRequests();
    // Reserve 40 requests of headroom below the default 120/min production limit.
    // No requests are intercepted, dropped or mocked, and 429s remain failures.
    while (apiRequestTimes.length >= 80) {
      const waitMs = Math.max(1, apiRequestTimes[0] + 60_250 - Date.now());
      console.log(`PACING: waiting ${waitMs}ms for API request budget`);
      await sleep(waitMs);
      pruneRequests();
    }
    return page.goto(`${BASE_URL}${route}`, { waitUntil: 'networkidle' });
  }


  try {
    fs.mkdirSync(outDir, { recursive: true });
    if (IS_CI && isLocal) {
      console.log('PACING: allow preceding local smoke-test API rate window to expire (61s)');
      await sleep(61_000);
    }
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
      await context.tracing.start({ screenshots: true, snapshots: true });
      const page = await context.newPage();

      page.on('pageerror', (err) => {
        report.pageErrors.push({ viewport: vp.name, message: err.message });
      });
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          const text = msg.text();
          // Ignore known disabled HMR websocket messages if running against dev server
          if (!/WebSocket|hmr/i.test(text)) {
            report.consoleErrors.push({ viewport: vp.name, text });
          }
        }
      });
      page.on('request', (req) => {
        const url = new URL(req.url());
        if (url.origin === targetOrigin && url.pathname.startsWith('/api/')) {
          pruneRequests();
          apiRequestTimes.push(Date.now());
        }
      });
      page.on('response', (res) => {
        const url = new URL(res.url());
        if (url.origin === targetOrigin && res.status() === 429) {
          report.networkFailures.push({ viewport: vp.name, url: url.origin + url.pathname, reason: 'HTTP 429 rate limit' });
        }
      });
      page.on('requestfailed', (req) => {
        const url = req.url();
        if (url.startsWith(BASE_URL)) {
          report.networkFailures.push({ viewport: vp.name, url, reason: req.failure()?.errorText || 'failed' });
        }
      });

      for (const route of KEY_ROUTES) {
        await pacedGoto(page, route);
        const checkState = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > window.innerWidth + 2,
          textLen: (document.body.innerText || '').trim().length,
        }));
        let legalOk = true;
        if (route === '/privacy' || route === '/terms') {
          const heading = (await page.locator('main h1').first().textContent() || '').trim();
          const body = await page.locator('body').innerText();
          const expected = route === '/privacy' ? /Chính sách quyền riêng tư|Privacy policy/i : /Điều khoản sử dụng|Terms of service/i;
          legalOk = expected.test(heading) && body.includes('CÔNG TY CỔ PHẦN ĐẦU TƯ AG') && body.includes('taminhnghia.com@gmail.com');
        }
        if (!checkState.overflow && checkState.textLen > 40 && legalOk) {
          passed += 1;
          console.log(`PASS: [${BROWSER_NAME}:${vp.name}] ${route}`);
        } else {
          failed += 1;
          console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] ${route} overflow=${checkState.overflow} textLen=${checkState.textLen} legalOk=${legalOk}`);
          await page.screenshot({ path: path.join(outDir, `fail-${route.replace(/[^a-z0-9]/gi, '_')}-${BROWSER_NAME}-${vp.name}.png`), fullPage: false });
        }
      }

      for (const loc of LOCALES) {
        await pacedGoto(page, `/${loc}/vn-korea`);
        const lang = await page.evaluate(() => document.documentElement.lang);
        if (lang.toLowerCase().startsWith(loc)) {
          passed += 1;
        } else {
          failed += 1;
          console.error(`FAIL: [${BROWSER_NAME}:${vp.name}] /${loc}/vn-korea lang=${lang}`);
        }
      }

      if (vp.name === 'desktop' || vp.name === 'mobile') {
        for (const shotRoute of ['/', '/shopping', '/services', '/space', '/admin-center', '/tools', '/integration-control']) {
          const slug = shotRoute === '/' ? 'home' : shotRoute.slice(1);
          await pacedGoto(page, shotRoute);
          await page.screenshot({ path: path.join(outDir, `${slug}-${BROWSER_NAME}-${vp.name}.png`), fullPage: false });
        }
      }

      const tracePath = path.join(outDir, `trace-${BROWSER_NAME}-${vp.name}.zip`);
      await context.tracing.stop({ path: tracePath });
      await context.close();
    }

    if (report.pageErrors.length > 0) {
      failed += report.pageErrors.length;
      console.error(`FAIL: [${BROWSER_NAME}] page errors:`, report.pageErrors);
    }
    if (report.consoleErrors.length > 0) {
      failed += report.consoleErrors.length;
      console.error(`FAIL: [${BROWSER_NAME}] console errors:`, report.consoleErrors);
    }
    if (report.networkFailures.length > 0) {
      failed += report.networkFailures.length;
      console.error(`FAIL: [${BROWSER_NAME}] same-origin network failures:`, report.networkFailures);
    }

    report.passed = passed;
    report.failed = failed;
    fs.writeFileSync(path.join(outDir, `e2e-report-${BROWSER_NAME}.json`), JSON.stringify(report, null, 2));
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
