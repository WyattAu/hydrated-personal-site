/**
 * BUILD-07 — dist size budget gate.
 * Fails if the built site exceeds total or single-file budgets.
 * Run: bun run perf:dist   (after `bun run build`)
 */
import { readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const DIST = new URL('../apps/site/dist', import.meta.url).pathname;

const TOTAL_BUDGET_MB = 20;
const FILE_BUDGET_KB = 700; // wasm artifacts are the expected ceiling

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(p));
    else out.push(p);
  }
  return out;
}

let total = 0;
let worst = { kb: 0, path: '' };
const violations = [];
const files = walk(DIST);
for (const f of files) {
  const kb = Math.round(statSync(f).size / 1024);
  total += kb;
  if (kb > worst.kb) worst = { kb, path: relative(DIST, f) };
  if (kb > FILE_BUDGET_KB) violations.push(`${relative(DIST, f)}: ${kb}KB > ${FILE_BUDGET_KB}KB`);
}
const totalMB = +(total / 1024).toFixed(1);
if (totalMB > TOTAL_BUDGET_MB) {
  violations.push(`total dist ${totalMB}MB > ${TOTAL_BUDGET_MB}MB`);
}

console.log(`dist: ${files.length} files, ${totalMB}MB total, largest: ${worst.path} (${worst.kb}KB)`);
if (violations.length) {
  console.error('DIST BUDGET VIOLATIONS:\n' + violations.join('\n'));
  process.exit(1);
}
console.log('all dist budgets pass');
