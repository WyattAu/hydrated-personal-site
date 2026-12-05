#!/usr/bin/env node
/**
 * Visual sweep — full-page captures of the key pages, archived to
 * docs/visual/<date>/ so regressions and drift are human-reviewable.
 *
 * Usage:   bun scripts/visual-sweep.mjs [baseURL]
 * Default: https://wyattau.com
 *
 * Captures: viewport + full-page PNG at 1440 (desktop) per page, plus
 * a manifest.json (page, bytes, console errors). Deterministic-ish:
 * runs in the site's default theme; live-data tiles are accepted noise.
 */
const { chromium } = await import(new URL('../node_modules/.bun/node_modules/playwright/index.mjs', import.meta.url));
import { mkdirSync, writeFileSync } from 'node:fs';

const BASE = process.argv[2] || 'https://wyattau.com';
const date = new Date().toISOString().slice(0, 10);
const OUT = new URL(`../docs/visual/${date}/`, import.meta.url).pathname;

const PAGES = [
  { name: 'home', path: '/' },
  { name: 'world', path: '/world' },
  { name: 'explorer', path: '/explorer' },
  { name: 'uses', path: '/uses' },
  { name: 'photography', path: '/photography' },
  { name: 'dossier', path: '/dossier' },
  { name: 'docs', path: '/docs' },
  { name: 'fast', path: '/fast' },
];

mkdirSync(OUT, { recursive: true });
const b = await chromium.launch();
const manifest = [];

for (const { name, path } of PAGES) {
  const pg = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  pg.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text().slice(0, 120));
  });
  try {
    await pg.goto(BASE + path, { waitUntil: 'load', timeout: 60000 });
    await pg.waitForTimeout(2500);
    await pg.screenshot({ path: `${OUT}${name}.png`, fullPage: true });
    manifest.push({ page: path, file: `${name}.png`, consoleErrors: errors });
    console.log(`${name}: captured${errors.length ? ` (${errors.length} console errors)` : ''}`);
  } catch (e) {
    manifest.push({ page: path, error: String(e).slice(0, 120) });
    console.log(`${name}: FAILED ${String(e).slice(0, 80)}`);
  }
  await pg.close();
}
await b.close();

writeFileSync(`${OUT}manifest.json`, JSON.stringify({ date, base: BASE, pages: manifest }, null, 2));
console.log(`sweep archived -> docs/visual/${date}/ (${PAGES.length} pages)`);
