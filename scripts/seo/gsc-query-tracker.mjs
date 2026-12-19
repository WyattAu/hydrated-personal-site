#!/usr/bin/env node
//! gsc-query-tracker.mjs — the Google-side visibility tracker for
//! wyattau.com: pulls the QUERY dimension from the Search Console API
//! and extracts the target queries' impressions/clicks/position (28d).
//!
//! Mirrors KP/kp_ecom scripts/gsc-query-tracker.mjs. Google is the
//! retrieval layer AI answer engines cite from most often.
//!
//! Usage: node scripts/seo/gsc-query-tracker.mjs [days=28]
//! Writes: docs/seo/gsc-query-history.json (estate.data v1, kind
//! wyatt.seo.gsc-queries) — one dated entry per run, appended (deduped
//! by capturedAt date).
import crypto from 'node:crypto';
import fs from 'node:fs';

import { atomicWrite, loadEither } from './estate-data.mjs';

// Key resolution: the wyattau-dedicated key when present, else the
// shared kp_ecom service account (works once the SA is added as a
// GSC user on the wyattau.com property — either identity suffices).
const WYATT_KEY = '/home/wyatt/.config/opencode/keys/gsc-service-account-wyatt.json';
const KEY_PATH =
  process.env.GSC_KEY_PATH ??
  (fs.existsSync(WYATT_KEY)
    ? WYATT_KEY
    : '/home/wyatt/.config/opencode/keys/gsc-service-account.json');
const HISTORY = new URL('../../docs/seo/gsc-query-history.json', import.meta.url).pathname;
const SITE = process.env.GSC_SITE ?? 'sc-domain:wyattau.com';
const DAYS = Number(process.argv[2] ?? 28);

// Target queries: refresh 2026-12-19 from the page-level GSC pull (28d, 20
// query+page rows — see the durable ledger). Measured traction: highers maths
// cluster (37 imp), ap english cluster, gcse biology, ilc physics/chemistry.
// Brand queries retained for the brand-trend read.
const TARGETS = [
  'wyatt au',
  'QuestHive founder',
  'scottish highers maths',
  'scottish highers mechanics',
  'sqa maths courses',
  'gcse biology specification',
  'gcse question bank',
  'leaving cert physics syllabus',
  'leaving cert chemistry syllabus',
  'cbse class flashcards',
  'ap english language',
  'linear algebra',
];

const tokenise = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 2);

async function gscToken() {
  const key = JSON.parse(fs.readFileSync(KEY_PATH, 'utf8'));
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const claim = Buffer.from(
    JSON.stringify({
      iss: key.client_email,
      scope: 'https://www.googleapis.com/auth/webmasters.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    }),
  ).toString('base64url');
  const sign = crypto.createSign('RSA-SHA256');
  sign.update(`${header}.${claim}`);
  const sig = sign.sign(key.private_key).toString('base64url');
  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${header}.${claim}.${sig}`,
  });
  const d = await res.json();
  if (!d.access_token) throw new Error(`no access token: ${JSON.stringify(d).slice(0, 200)}`);
  return d.access_token;
}

async function main() {
  const token = await gscToken();
  const startDate = new Date(Date.now() - DAYS * 86400000).toISOString().slice(0, 10);
  const endDate = new Date().toISOString().slice(0, 10);
  const res = await fetch(
    `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(SITE)}/searchAnalytics/query`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        startDate,
        endDate,
        dimensions: ['query'],
        rowLimit: 250,
        dataState: 'final',
      }),
    },
  );
  const d = await res.json();
  if (!d.rows) throw new Error(`no GSC rows: ${JSON.stringify(d).slice(0, 200)}`);

  // token-overlap match (GSC normalises query strings)
  const matches = [];
  for (const target of TARGETS) {
    const tt = tokenise(target);
    let best = null;
    for (const row of d.rows) {
      const rt = tokenise(row.keys?.[0] ?? '');
      const overlap = tt.filter((t) => rt.includes(t)).length;
      if (overlap > 0 && (!best || overlap > best.overlap)) {
        best = {
          query: row.keys?.[0] ?? '',
          clicks: row.clicks ?? 0,
          impressions: row.impressions ?? 0,
          position: Math.round((row.position ?? 0) * 10) / 10,
          overlap,
        };
      }
    }
    if (best) matches.push(best);
  }

  const totalImpressions = matches.reduce((a, p) => a + p.impressions, 0);
  const totalClicks = matches.reduce((a, p) => a + p.clicks, 0);
  const capturedAt = new Date().toISOString().slice(0, 10);

  const prev = loadEither(HISTORY, HISTORY, 'wyatt.seo.gsc-queries');
  const history = prev ?? {
    fmt: 'estate.data',
    ver: 1,
    kind: 'wyatt.seo.gsc-queries',
    updated_at: '',
    data: { entries: [] },
  };
  if (history.data.entries.some((e) => e.capturedAt === capturedAt)) {
    // biome-ignore lint/suspicious/noConsole: CLI tracker run output
    console.log('already captured for', capturedAt, '— nothing to do');
    return;
  }
  history.updated_at = new Date().toISOString();
  history.data.entries.push({ capturedAt, days: DAYS, totalImpressions, totalClicks, matches });
  atomicWrite(HISTORY, history);
  // biome-ignore lint/suspicious/noConsole: CLI tracker run output
  console.log(
    `captured ${capturedAt}: ${totalImpressions} impressions, ${totalClicks} clicks across ${matches.length} matched queries -> docs/seo/gsc-query-history.json`,
  );
}

main().catch((e) => {
  console.error('gsc-query-tracker failed:', e.message);
  process.exit(1);
});
