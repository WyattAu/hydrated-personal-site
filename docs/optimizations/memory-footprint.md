# MEM — memory footprint

Client-side memory: canvases, chart re-render loops, WASM instances,
and polling all retain allocations. The discipline: everything
offscreen either does not exist or is paused.

## MEM-01 · canvas DPR cap · HIGH/S
Evidence: SolarWindPanel, StarFieldCanvas, and the plychart renders
scale canvases by `window.devicePixelRatio || 1` — on 3x phones a
1000px canvas allocates a 3000px backing store (9x pixels). Cap DPR
at 2 (`Math.min(devicePixelRatio, 2)`); visually identical, 56%
fewer pixels on 3x devices.

## MEM-02 · offscreen canvas teardown · MED/S
Evidence: chart canvases keep their last frame and all listeners
while scrolled away. Gate `renderPlychart` re-renders on
IntersectionObserver; when offscreen, skip (don't resize, don't
draw).

## MEM-03 · StarFieldCanvas particle budget by area · MED/S
Evidence: the starfield sizes its particle count by viewport area
(presumed); cap absolute count (e.g. ≤ 220 particles) and pause the
rAF loop when `document.hidden` or the canvas is offscreen.

## MEM-04 · rAF loop audit · HIGH/S
Evidence: any `requestAnimationFrame` loop that never stops leaks
CPU/battery even when idle. Grep `requestAnimationFrame` across
solid components; every loop needs a stop condition (offscreen,
hidden, unmounted).

## MEM-05 · setInterval cleanup · MED/S
Evidence: polling components (TickerBar, PriceAlerts, metric
refreshers) set intervals in onMount; verify every one has an
`onCleanup` — an unclean interval on a destroyed island is a leak.

## MEM-06 · AbortController on in-flight fetches · MED/S
Evidence: PortfolioBacktest guards with runIds but the underlying
fetches aren't aborted; on rapid window-dragging (BacktestExplorer),
superseded WASM runs are dropped but network calls complete. Add
AbortController per run and abort on supersede.

## MEM-07 · WASM instance reuse · MED/S
Evidence: `getWasmMod()` is a singleton (good). The backtest engine
allocates a fresh Float64Array per recompute (BacktestExplorer
recompute, every drag tick). Reuse a preallocated buffer sized to
the max window (6 assets × 500 days = 3000 floats = 24 KB) instead
of GC churn per input event.

## MEM-08 · throttle BacktestExplorer drag recompute · MED/S
Evidence: `onInput` fires per pixel of slider travel; each fires a
WASM call + plychart render. Throttle to rAF (one compute per
frame) — smoother and less allocation.

## MEM-09 · Leaflet map instance + layers · MED/S
Evidence: WorldMap (Leaflet) keeps ~hundreds of circle markers;
on mobile that's tens of MB of DOM/SVG. Use Leaflet's
`preferCanvas: true` renderer and cluster/disable markers below
zoom threshold.

## MEM-10 · history state growth · LOW/S
Evidence: any pushState usage (command palette, theme) should
replaceState where possible; long sessions with pushState grow the
history stack.

## MEM-11 · worker isolate memory · MED/M
Evidence: the worker caches upstream responses in-isolate
(getCached/setCache) with no size bound — a long-lived isolate can
accumulate every cached payload. Add a max-entries LRU or byte cap
in the cache helper.

## MEM-12 · event listener inventory · LOW/S
Evidence: grep `addEventListener` in solid components; each needs a
matching removal or an onCleanup; window-level listeners are the
classic leak.
