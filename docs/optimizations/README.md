# Optimization Backlog

100 candidate optimizations for the site, surveyed 2026-11-29 against
the live codebase and prod. Each item carries an ID, impact, effort,
and evidence pointer. Impact: HIGH / MED / LOW. Effort: S (<1h) /
M (half day) / L (>1 day). Status starts `proposed`; move to `done`
with the commit hash when shipped.

## Measured baseline (2026-11-29)

| Metric | Value | Note |
|---|---|---|
| client:load islands (site) | **202** | only 2 client:visible |
| client:load islands (/world) | **136** | ~30 dashboard widgets hydrate eagerly |
| Largest JS chunk | 146 KB | leaflet-src (WorldMap) |
| Second | 90 KB | MetricCards |
| Home hero image | **917 KB** | hong_kong_twilight.webp (no AVIF served to all) |
| Home hero image 2 | 429 KB | london_night.webp |
| Hero bands (new pages) | 14-258 KB | eager + fetchpriority=high |
| /api/crypto-ticker cache header | **none** | no browser/CDN caching |
| /api/kp-1m, /api/kp-index cache header | **none** | same |
| /api/stock-chart cache header | **none** | same |
| /api/arxiv-papers cache header | `private, no-store` | worst case |
| dist total | 14 MB | |
| Fonts | none self-hosted | Fraunces falls back to Georgia until/if loaded |

## Priority order (top 10)

1. HYD-01 convert /world quant widget grid to client:visible
2. NET-01 add Cache-Control to the four uncached API routes
3. IMG-01 recompress home hero pair (917 KB + 429 KB)
4. HYD-02 audit remaining 200 client:load islands (fold position)
5. NET-02 fix /api/arxiv-papers no-store
6. IMG-02 AVIF variants for photo heroes
7. MEM-01 canvas DPR cap on the starfield + world canvases
8. NET-03 Cloudflare edge caching for GET /api/* with s-maxage
9. HYD-03 defer Leaflet (146 KB) until map scrolled into view
10. API-01 server-side cache for /api/stock-chart upstream

## Files

- [hydration-and-js.md](hydration-and-js.md) — HYD-01..15
- [images-and-media.md](images-and-media.md) — IMG-01..15
- [network-latency-and-caching.md](network-latency-and-caching.md) — NET-01..15
- [memory-footprint.md](memory-footprint.md) — MEM-01..12
- [api-and-worker.md](api-and-worker.md) — API-01..12
- [build-and-toolchain.md](build-and-toolchain.md) — BUILD-01..10
- [fonts-css-rendering.md](fonts-css-rendering.md) — FCR-01..10
- [measurement-and-budgets.md](measurement-and-budgets.md) — MEAS-01..11

## Rules of engagement

- One optimization per commit, with before/after measurement in the
  message (KB, ms, or island count).
- The perf budget gates stay authoritative: home LCP < 1.8 s and
  page weight < 1.2 MB are enforced by E2E; any optimization that
  trades against them loses.
- Nothing here may regress the integrity gate (css link on every
  page) or the WASM ceiling.
