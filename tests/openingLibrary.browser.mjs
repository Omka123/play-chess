// Run against an isolated production server: OPENING_TEST_URL=http://localhost:3100
import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { OPENING_STUDIES } from '../data/openingStudies.js';
const base = process.env.OPENING_TEST_URL || 'http://localhost:3100';
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(base)) throw new Error('Use an isolated local server.');
const browser = await chromium.launch({ channel: 'msedge', headless: true });
try {
  const context = await browser.newContext();
  await context.route('**/*', route => {
    const url = new URL(route.request().url());
    return url.origin === base || ['data:', 'blob:'].includes(url.protocol) ? route.continue() : route.abort();
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const sitemap = await (await context.request.get(`${base}/sitemap.xml`)).text();
  assert.equal((sitemap.match(/<loc>/g) || []).length, 170);
  assert.ok(sitemap.includes('https://www.chessnexa.in/openings'));
  const study = OPENING_STUDIES[0];
  await page.goto(`${base}/openings/${study.slug}`);
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), `https://www.chessnexa.in/openings/${study.slug}`);
  assert.equal(await page.locator('[role="gridcell"]').count(), 64);
  await page.getByRole('button', { name: 'Practise this line' }).click();
  // A legal alternative must not mutate the displayed reference position.
  await page.locator('[data-sq="d2"]').click(); await page.locator('[data-sq="d4"]').click();
  await page.getByRole('status').filter({ hasText: 'is legal' }).waitFor();
  assert.ok((await page.locator('.opening-controls textarea').inputValue()).includes(' w KQkq '));
  await page.locator('[data-sq="e2"]').click(); await page.locator('[data-sq="e4"]').click();
  await page.getByRole('status').filter({ hasText: 'Reference move recalled' }).waitFor();
  await page.getByRole('button', { name: 'Hint', exact: true }).click();
  await page.getByRole('status').filter({ hasText: 'Reference move:' }).waitFor();
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download PGN' }).click();
  assert.equal((await downloadEvent).suggestedFilename(), `${study.slug}.pgn`);
  for (const width of [375, 768, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow at ${width}`);
    assert.ok((await page.locator('.opening-board').boundingBox()).width > 250);
  }
  await page.goto(`${base}/openings/families/${study.familyId}`);
  assert.equal(await page.getByRole('link', { name: /Replay and practise/ }).count(), 5);
  await page.goto(`${base}/openings`);
  assert.equal(await page.locator('.lesson-card').count(), 24);
  const notFound = await context.request.get(`${base}/openings/not-a-real-study`);
  assert.equal(notFound.status(), 404);
  assert.deepEqual(errors, []);
  console.log('Opening browser checks: sitemap, canonical, replay/recall, legal alternatives, hint, download, 375/768/1280 layouts, navigation and 404.');
} finally { await browser.close(); }
