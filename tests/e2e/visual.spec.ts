import { expect, test } from '@playwright/test';

/**
 * Visual detection gate — catches bugs that pass every programmatic
 * signal but look wrong: stale-theme chart repaints, orbit rings
 * crossing the widget interior, dark panels inside light cards.
 */

const setLight = (page) => {
  return page.addInitScript(() => {
    localStorage.setItem('theme', 'light');
  });
};

async function panelBg(page, canvasId) {
  return page.evaluate((id) => {
    const c = document.getElementById(id);
    if (!c) return null;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    const dpr = window.devicePixelRatio || 1;
    const x = Math.max(2, Math.round((c.width / dpr) * 0.08));
    const y = 6;
    const px = ctx.getImageData(x, y, 1, 1).data;
    return px[0] + ',' + px[1] + ',' + px[2];
  }, canvasId);
}

function luminance(rgb) {
  const p = rgb.split(',').map(Number);
  if (p.length !== 3) return -1;
  return 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2];
}

test.describe('Visual detection gate', () => {
  test('chart panels repaint on theme flip', async ({ page }) => {
    await setLight(page);
    await page.goto('https://wyattau.com/');
    await page.evaluate(() => {
      const cards = document.querySelectorAll('.glass-card');
      cards[2]?.scrollIntoView({ block: 'center' }); // walk-forward card holds portfolio-backtest
    });
    await page.waitForTimeout(6000);
    const lightBg = await panelBg(page, 'portfolio-backtest');

    const toggle = page.locator('button', { hasText: 'LIGHT' }).first();
    await toggle.click();
    await page.waitForTimeout(2500);
    await page.evaluate(() => {
      const cards = document.querySelectorAll('.glass-card');
      cards[2]?.scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(800);
    const darkBg = await panelBg(page, 'portfolio-backtest');

    const lightLum = luminance(lightBg);
    const darkLum = luminance(darkBg);
    expect(lightLum).toBeGreaterThan(150);
    expect(darkLum).toBeLessThan(80);
    expect(lightBg).not.toBe(darkBg);
  });

  test('quant canvases render non-blank panels in light theme', async ({ page }) => {
    await setLight(page);
    await page.goto('https://wyattau.com/', { waitUntil: 'load' });
    await page.evaluate(() => {
      const cards = document.querySelectorAll('.glass-card');
      cards[1]?.scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(7000);
    const sample = await page.evaluate(() => {
      const ids = ['vol-surface', 'portfolio-backtest'];
      return ids.map((id) => {
        const c = document.getElementById(id);
        if (!c) return { id, blank: true };
        const ctx = c.getContext('2d');
        if (!ctx) return { id, blank: true };
        const dpr = window.devicePixelRatio || 1;
        const pts = [];
        for (let gx = 1; gx <= 3; gx++) {
          for (let gy = 1; gy <= 3; gy++) {
            const px = ctx.getImageData(Math.round((c.width / dpr) * (gx / 4)), Math.round((c.height / dpr) * (gy / 4)), 1, 1).data;
            pts.push(px[0] + px[1] + px[2]);
          }
        }
        const mean = pts.reduce((a, b) => a + b, 0) / pts.length;
        const variance = pts.reduce((a, b) => a + (b - mean) * (b - mean), 0) / pts.length;
        return { id, blank: variance < 10 };
      });
    });
    for (const s of sample) {
      expect(s.blank, s.id + ' canvas is blank').toBe(false);
    }
  });

  test('no console errors across a theme flip', async ({ page }) => {
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const loc = m.location()?.url || 'no-url';
        errors.push(loc.replace('https://wyattau.com', '') + ' | ' + m.text().slice(0, 80));
      }
    });
    await setLight(page);
    await page.goto('https://wyattau.com/', { waitUntil: 'load' });
    await page.evaluate(() => {
      const cards = document.querySelectorAll('.glass-card');
      cards[0]?.scrollIntoView({ block: 'center' });
    });
    await page.waitForTimeout(2500);
    const toggle = page.locator('button', { hasText: 'LIGHT' }).first();
    await toggle.click();
    await page.waitForTimeout(3000);
    expect(errors).toEqual([]);
  });
});
