import { chromium } from '../node_modules/.bun/node_modules/playwright/index.mjs';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 384, height: 851 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const client = await ctx.newCDPSession(await ctx.newPage());
// A53-class CPU
const pages = [
  ['home', 'https://wyattau.com/'],
  ['world', 'https://wyattau.com/world'],
  ['photography', 'https://wyattau.com/photography'],
  ['uses', 'https://wyattau.com/uses'],
];
for (const [name, url] of pages) {
  const pg = await ctx.newPage();
  let imgKB = 0;
  pg.on('response', async (r) => {
    const t = r.headers()['content-type'] || '';
    if (t.startsWith('image/')) { try { imgKB += (await r.body()).length / 1024; } catch {} }
  });
  await pg.goto(url, { waitUntil: 'load', timeout: 90000 });
  await pg.waitForTimeout(2500);
  const heroPicked = await pg.evaluate(() => {
    const hero = document.querySelector('.hero-img');
    return hero?.currentSrc?.split('/').pop() || 'none';
  }).catch(() => 'n/a');
  await pg.screenshot({ path: `/tmp/opencode/qa12-${name}-a53.png` });
  console.log(`${name}: images ${imgKB.toFixed(0)}KB | hero picked: ${heroPicked}`);
  await pg.close();
}
await b.close();
