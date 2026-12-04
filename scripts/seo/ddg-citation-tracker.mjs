#!/usr/bin/env node
//! ddg-citation-tracker.mjs — the DDG-visibility tracker for wyattau.com
//! (the web-search proxy for AI-answer-engine citations — the AI engines'
//! retrieval layer correlates with the web ranking). Mirrors
//! KP/kp_ecom scripts/ai-citation-tracker.mjs.
//!
//! Measures, per tracking query, where the wyattau estate (main site +
//! notes subdomains) surfaces in the DDG top-10.
//!
//! Usage: node scripts/seo/ddg-citation-tracker.mjs
//! Writes: docs/seo/ddg-citation-history.json (estate.data v1, kind
//! wyatt.seo.ddg-citations) — one dated entry per run, appended (deduped
//! by capturedAt date).

import { loadEither, atomicWrite } from './estate-data.mjs';

const HISTORY = new URL('../../docs/seo/ddg-citation-history.json', import.meta.url).pathname;
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0 Safari/537.36';

// The tracking queries: brand+role, asset, and notes-domain educational
// intents (docs/seo/SEO_METHODS.md target-query cohort).
const QUERIES = [
  'wyatt au',
  'wyatt au backend engineer',
  'QuestHive founder',
  'AP physics study guide',
  'computer networks layers explained',
  'G1 geomagnetic storm report',
];

// The estate: main site + notes subdomains (the whole wyattau.com zone).
const ESTATE = /(^|\.)wyattau\.com$/;

async function ddgTop10(query) {
  const url = 'https://html.duckduckgo.com/html/?q=' + encodeURIComponent(query);
  const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(30000) });
  const html = await res.text();
  const links = [...html.matchAll(/class="result__a"[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const domains = [];
  for (const link of links.slice(0, 10)) {
    const m = link.match(/uddg=([^&]+)/);
    const target = m ? decodeURIComponent(m[1]) : link;
    const dm = target.match(/^https?:\/\/(?:www\.)?([^/]+)/);
    domains.push(dm ? dm[1] : '?');
  }
  return domains;
}

async function main() {
  const capturedAt = new Date().toISOString().slice(0, 10);
  const results = [];
  let estateSurfaceCount = 0;

  for (const query of QUERIES) {
    const domains = await ddgTop10(query);
    const surfaces = domains.map((dm, i) => ({ position: i + 1, domain: dm })).filter((s) => s.domain.includes('wyattau.com'));
    estateSurfaceCount += surfaces.length;
    results.push({ query, capturedAt, top10Domains: domains, estateSurfaces: surfaces });
    console.log(`${query}: ${surfaces.length} estate surface(s) in top-10`);
  }

  const prev = loadEither(HISTORY, HISTORY, 'wyatt.seo.ddg-citations');
  const history = prev ?? { fmt: 'estate.data', ver: 1, kind: 'wyatt.seo.ddg-citations', updated_at: '', data: { entries: [] } };
  if (history.data.entries.some((e) => e.capturedAt === capturedAt)) {
    console.log('already captured for', capturedAt, '— nothing to do');
    return;
  }
  history.updated_at = new Date().toISOString();
  history.data.entries.push({ capturedAt, queries: results });
  atomicWrite(HISTORY, history);
  console.log(`captured ${capturedAt}: ${estateSurfaceCount} estate surfaces across ${QUERIES.length} queries -> docs/seo/ddg-citation-history.json`);
}

main().catch((e) => { console.error('ddg-citation-tracker failed:', e.message); process.exit(1); });
