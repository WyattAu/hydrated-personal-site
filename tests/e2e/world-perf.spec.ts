import { expect, test } from '@playwright/test';

/**
 * MEAS-08 — /world performance regression gate.
 * Locks in HYD-01/02: the dashboard below the fold stays deferred
 * (client:visible), eager JS stays under budget, and the map +
 * ticker stay eager so the top of the page stays live.
 */
test.describe('World Page Performance', () => {
  test('island split: dashboard deferred, top live', async ({ page }) => {
    await page.goto('/world', { waitUntil: 'load' });
    const html = await page.content();
    const visible = (html.match(/client="visible"/g) || []).length;
    const load = (html.match(/client="load"/g) || []).length;
    // HYD-01/02 baseline: 15 eager / 122 deferred. Fail on regression
    // toward eager (the original state was 136/0).
    expect(visible).toBeGreaterThanOrEqual(100);
    expect(load).toBeLessThanOrEqual(20);
    // the live top must stay eager
    expect(load).toBeGreaterThanOrEqual(5);
  });

  test('eager JS at load stays under 400KB', async ({ page }) => {
    let jsKB = 0;
    page.on('response', async (r) => {
      if (/_astro\/.*\.js/.test(r.url()) && r.status() === 200) {
        try {
          jsKB += (await r.body()).length / 1024;
        } catch {
          /* ignore streamed */
        }
      }
    });
    await page.goto('/world', { waitUntil: 'load' });
    await page.waitForTimeout(3000);
    expect(jsKB, 'eager JS at load').toBeLessThanOrEqual(400);
  });

  test('map and ticker are eagerly hydrated', async ({ page }) => {
    await page.goto('/world', { waitUntil: 'load' });
    const map = page.locator('astro-island[component-url*="WorldMap"]');
    await expect(map).toBeVisible();
    expect(await map.getAttribute('client')).toBe('load');
    const ticker = page.locator('astro-island[component-url*="LiveTicker"]');
    await expect(ticker.first()).toBeVisible();
    expect(await ticker.first().getAttribute('client')).toBe('load');
  });

  test('deferred widgets hydrate when scrolled into view', async ({ page }) => {
    await page.goto('/world', { waitUntil: 'load' });
    const islands = page.locator('astro-island[client="visible"]');
    const count = await islands.count();
    expect(count).toBeGreaterThanOrEqual(100);
    // scroll the deepest one into view and confirm it comes alive
    await islands.nth(count - 1).scrollIntoViewIfNeeded();
    await page.waitForTimeout(3000);
    const canvases = await page.evaluate(() => document.querySelectorAll('canvas').length);
    expect(canvases, 'canvases rendered after deferred hydration').toBeGreaterThan(10);
  });
});
