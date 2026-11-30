/**
 * perf-audit — measured per-page budgets, run on demand:
 *   bun run perf:audit [baseURL]
 *
 * Measures, per page: JS transferred at load, image transferred at
 * load, island counts (load/visible), and asserts the budgets below.
 * Exit 1 on any violation. This is MEAS-01/02/05/06 from
 * docs/optimizations/ — the numbers, not feelings.
 */
import { chromium } from '../node_modules/.bun/node_modules/playwright/index.mjs';

const args = process.argv.slice(2);
const reportIdx = args.indexOf('--report');
const reportPath = reportIdx >= 0 ? args[reportIdx + 1] : undefined;
const BASE = args.find((a) => a.startsWith('http')) || 'https://wyattau.com';

// budgets: KB of JS at load, KB of images at load
const BUDGETS = {
  '/': { js: 400, img: 800 },
  '/world': { js: 400, img: 700 },
  '/etf': { js: 250, img: 400 },
  '/ml': { js: 250, img: 400 },
  '/seo': { js: 250, img: 300 },
  '/explorer': { js: 250, img: 400 },
  '/uses': { js: 150, img: 300 },
  '/dossier': { js: 150, img: 300 },
  '/photography': { js: 120, img: 600 },
  '/data': { js: 120, img: 300 },
  '/docs': { js: 120, img: 300 },
  '/insights': { js: 150, img: 400 },
};

const b = await chromium.launch();
let violations = 0;
const rows = [];

for (const [path, budget] of Object.entries(BUDGETS)) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  let js = 0, img = 0, jsN = 0, imgN = 0, avifN = 0;
  pg.on('response', async (r) => {
    const t = r.headers()['content-type'] || '';
    try {
      const body = await r.body();
      if (t.startsWith('image/') && r.status() === 200) {
        img += body.length; imgN++;
        if (t.includes('avif')) avifN++;
      } else (/_astro\/.*\.js/.test(r.url()) && r.status() === 200) && (js += body.length, jsN++);
    } catch { /* streamed responses can throw; ignore */ }
  });
  await pg.goto(BASE + path, { waitUntil: 'load', timeout: 60000 });
  await pg.waitForTimeout(3500);
  const html = await pg.content();
  const load = (html.match(/client="load"/g) || []).length;
  const visible = (html.match(/client="visible"/g) || []).length;
  const jsKB = Math.round(js / 1024), imgKB = Math.round(img / 1024);
  const bad = jsKB > budget.js || imgKB > budget.img;
  if (bad) violations++;
  rows.push({ path, jsKB, imgKB, jsN, imgN, avifN, load, visible, budget: `${jsKB}/${budget.js} js, ${imgKB}/${budget.img} img`, bad });
  await pg.close();
}
await b.close();

console.table(rows.map((r) => ({
  page: r.path, jsKB: r.jsKB, imgKB: r.imgKB,
  islands: `${r.load} load / ${r.visible} visible`,
  images: `${r.imgN} (${r.avifN} avif)`,
  budget: r.budget, status: r.bad ? 'VIOLATION' : 'ok',
})));
console.log(violations ? `${violations} violation(s)` : 'all budgets pass');
if (reportPath) {
  const { writeFileSync, mkdirSync } = await import('node:fs');
  const dir = reportPath.split('/').slice(0, -1).join('/');
  mkdirSync(dir, { recursive: true });
  writeFileSync(reportPath, JSON.stringify({ generatedAt: new Date().toISOString(), base: BASE, violations, pages: rows }, null, 2));
  console.log('report written:', reportPath);
}
process.exit(violations ? 1 : 0);
