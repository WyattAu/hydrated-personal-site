# MEAS — measurement & budgets

Nothing here optimizes directly; everything here makes the other 89
items measurable. Without these, "optimized" is a feeling.

## MEAS-01 · Lighthouse CI on the 14 hero pages · HIGH/M
Evidence: the perf budget gate enforces home only (LCP < 1.8s, page
< 1.2MB). Add lighthouse-ci for all content pages with per-page
budgets; run weekly (the monthly full-gate exists — this fits it).

## MEAS-02 · per-page weight budget gate · MED/S
Evidence: (= BUILD-07) assert every page's transferred weight stays
under budget; fails the build on regression.

## MEAS-03 · RUM via the beacon · MED/M — RESOLVED-BY-FIX (2026-12-19)

- Collection bug found and fixed: the worker's /api/beacon handler dropped
  lcp/cls from vitals beacons (logged only kind/message/path, then re-read
  the consumed body). Fix deployed + verified live; historical beacons
  unrecoverable. First real RUM review mid-Jan 2026 once ~2-3 weeks of
  valued samples exist. Query: POST /accounts/{acct}/workers/observability/
  telemetry/query, view=events, filter $metadata.message includes
  client-vitals.

Evidence: the error beacon exists; extend it with optional
web-vitals (LCP/CLS/INP) posted once per page view — real-user data
from willing visitors, no third party. Careful: rate-limit + sample.

## MEAS-04 · API latency instrumentation · MED/S
Evidence: the structured request log line exists (route/status/
duration/trace-id); add p50/p95 aggregation to /api/metrics so the
worker can report its own latency profile.

## MEAS-05 · island count budget · LOW/S
Evidence: 202 client:load today; add a build-gate that fails if any
page exceeds an island budget (e.g. > 20) — prevents HYD-01's
regression forever.

## MEAS-06 · image budget per page · LOW/S
Evidence: total image bytes per page asserted in the build (hero +
embedded); ties to IMG items.

## MEAS-07 · before/after evidence format · LOW/S
Evidence: each optimization commit must state measured before/after
(KB / ms / island count); add the format to CONTRIBUTING or the
optimizations README (done there).

## MEAS-08 · Playwright perf trace for /world · MED/S
Evidence: /world is the heaviest page (136 islands, Leaflet,
maps); a dedicated E2E perf trace (CPU throttle 4x) catches the
widget-grid regressions HYD-01 fixes.

## MEAS-09 · bundle analysis on demand · LOW/S
Evidence: add `bunx vite-bundle-visualizer`-style script for the
site build; run before/after JS-related items (HYD-04, HYD-06).

## MEAS-10 · uptime probe coverage of new endpoints · LOW/S
Evidence: the 6-hour probe exists; add /api/kp-1m and
/api/arxiv-papers to its route list so dead endpoints page instead
of waiting for a visitor.

## MEAS-11 · quarterly perf snapshot · LOW/S
Evidence: the quarterly rollover (Jan 1) runs snapshots; add a perf
section (page weights, Lighthouse scores, island counts) to the
snapshot so trends are visible across quarters.
