# HYD — hydration & JavaScript

Survey finding: 202 `client:load` islands site-wide, 2 `client:visible`.
Every island ships its JS and runs its `onMount` fetch immediately,
even below the fold.

## HYD-01 · /world quant widget grid to client:visible · HIGH/M
Evidence: `apps/site/src/pages/world.astro` lines ~229-243 —
WalkForwardBacktester, PortfolioBacktest, VolSurface, MonteCarloFan,
VolatilityForecast, RiskMetrics, GreeksDashboard, OrderBookDepth,
TradeTape, PriceAlerts, LiquidityMetrics, RegimeDetector all hydrate
on load; most sit several viewports down. Each also fires an API
fetch in `onMount`. Convert the grid to `client:visible` (hydration
on first intersection). Est. save: ~12 component bundles + ~12 API
calls deferred until scroll.

## HYD-02 · full island audit · HIGH/M
Evidence: `grep -rho 'client:[a-z]*' src/pages src/components` →
202 load / 0 idle / 2 visible. Walk every page top-to-bottom,
marking each island above/below the fold; anything below gets
`client:visible`, anything needed after interaction gets
`client:idle`.

## HYD-03 · defer Leaflet until map visible · HIGH/S
Evidence: `dist/_astro/leaflet-src.*.js` 146 KB, loaded by WorldMap
(client:load, top of /world — this one is above the fold, but the
map itself can render its container first). Options: load Leaflet
dynamically inside WorldMap's onMount, or `client:visible` on the
map island with a fixed-height shell (map is at the top of /world on
mobile, partially below on desktop). Est. save: 146 KB deferred.

## HYD-04 · MetricCards bundle split · CLOSED (analyzed, no split)
Status 2026-11-29: forensics on the 92KB chunk show it is the whole
metric-card suite (~10 cards x their own endpoint + CountUp): a
cohesive above-fold island, not bloat. Splitting would create N
tiny chunks with worse request overhead. Revisit only if the
endpoint set grows.
(The original split proposal text below is historical.)
## HYD-04-historical · MetricCards bundle split · MED/M
Evidence: `dist/_astro/MetricCards.*.js` 90 KB — the second-largest
chunk, mounted on /world and /index. Audit what it imports
(probably shared chart utils); split so each card pulls only its
renderer.

## HYD-05 · AppErrorBoundary double-wrap · LOW/S
Evidence: world.astro wraps nearly every island in its own
`<AppErrorBoundary client:load>` — the boundary itself is hydrated
per instance (~30 instances on /world). Astro islands each ship a
tiny runtime; one boundary per grid section is enough.

## HYD-06 · EtfApp monolith split · MED/M
Evidence: `dist/_astro/EtfApp.*.js` 38 KB, single island for the
whole /etf app. The correlation network, sector radar, and overlap
matrices are separate tabs/views; lazy-render per active view.

## HYD-07 · DecryptedText on /world label · LOW/S
Evidence: world.astro line ~206: `<DecryptedText client:load>` for
a single label. A text scramble effect hydrating a full island;
static SSR with a tiny inline script or drop the effect.

## HYD-08 · command palette preloading · LOW/S
Evidence: CommandPalette on index (client:load) — only needed on
keystroke. `client:idle` keeps it warm without competing with LCP.

## HYD-09 · island fetch dedup · CLOSED (superseded)
NET-01's Cache-Control on the polled routes gives browser-level
dedup for free: repeat fetches within max-age hit the HTTP cache.
## HYD-09-historical · island fetch dedup · MED/S
Evidence: several /world components fetch overlapping endpoints
(metric cards + stale indicator + panel headers hit /api/metrics).
Add a tiny fetch cache module (30 s in-memory dedup) in
`src/lib/api-base.ts`.

## HYD-10 · Astro prefetch for internal links · MED/S
Evidence: no `prefetch` config in astro.config.mjs. Astro supports
`prefetch: { prefetchAll: true, defaultStrategy: 'hover' }` — makes
internal navigation instant at modest bandwidth cost.

## HYD-11 · sw.js precache list audit · MED/S
Evidence: `public/sw.js` `cache.addAll(STATIC_ASSETS)` — verify the
list only contains the shell, not every hashed asset (stale cache
entries = wasted storage; the pool already had a stale-WASM
incident).

## HYD-12 · production dev-toolbar check · LOW/S
Evidence: confirm `devToolbar: { enabled: false }` in astro.config
so the dev toolbar never ships.

## HYD-13 · TickerBar interval backoff · DONE 7cc8a96+later
Interval now no-ops when document.hidden and refreshes immediately
on return to the tab.
## HYD-13-historical · TickerBar interval backoff · LOW/S
Evidence: TickerBar polls on an interval regardless of visibility.
Pause polling on `document.visibilityState === 'hidden'`.

## HYD-14 · chart meta polling · LOW/S
Evidence: `usePlychartAuto` re-render loops per chart; confirm the
tick interval stops when the canvas is offscreen (IntersectionObserver
gate).

## HYD-15 · ship less Solid runtime per page · MED/L
Evidence: every island inlines a Solid render bootstrap. Fewer,
bigger islands (per section rather than per widget) reduce total
runtime copies; combine with HYD-01.
