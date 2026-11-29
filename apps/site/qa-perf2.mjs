import { chromium } from './node_modules/.bun/node_modules/playwright/index.mjs';
const b = await chromium.launch();
for (const page of [['world', '/world'], ['index', '/'], ['etf', '/etf']]) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  let jsBytes = 0, jsCount = 0;
  pg.on('response', async (r) => {
    if (/_astro\/.*\.js/.test(r.url()) && r.status() === 200) {
      try { const body = await r.body(); jsBytes += body.length; jsCount++; } catch {}
    }
  });
  await pg.goto('https://wyattau.com' + page[1], { waitUntil: 'load', timeout: 60000 });
  await pg.waitForTimeout(4500);
  console.log(page[0], 'at load:', jsCount, 'JS files,', (jsBytes / 1024).toFixed(0), 'KB');
  await pg.close();
}
await b.close();
