/**
 * MEAS-09 — bundle report: largest built assets, grouped by type.
 * Run after `bun run build`:   bun run perf:bundle
 */
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const DIST = new URL('../apps/site/dist', import.meta.url).pathname;

function walk(dir) {
  const out = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

const files = walk(DIST);
const groups = { js: [], css: [], wasm: [], img: [], font: [], other: [] };
let total = 0;
for (const f of files) {
  const kb = statSync(f).size / 1024;
  total += kb;
  const rel = f.replace(DIST, '');
  if (/\.m?js$/.test(f)) groups.js.push({ rel, kb });
  else if (/\.css$/.test(f)) groups.css.push({ rel, kb });
  else if (/\.wasm$/.test(f)) groups.wasm.push({ rel, kb });
  else if (/\.(webp|avif|jpe?g|png|svg)$/.test(f)) groups.img.push({ rel, kb });
  else if (/\.(woff2?|ttf)$/.test(f)) groups.font.push({ rel, kb });
  else groups.other.push({ rel, kb });
}

const top = (label, arr, n = 6) => {
  arr.sort((a, b) => b.kb - a.kb);
  const sum = arr.reduce((a, x) => a + x.kb, 0);
  console.log(`\n${label} — ${arr.length} files, ${sum.toFixed(0)}KB total`);
  for (const x of arr.slice(0, n)) console.log(`  ${x.kb.toFixed(0).padStart(6)}KB  ${x.rel}`);
};

console.log(`dist total: ${(total / 1024).toFixed(1)}MB across ${files.length} files`);
top('JS', groups.js);
top('CSS', groups.css);
top('WASM', groups.wasm);
top('Images', groups.img);
