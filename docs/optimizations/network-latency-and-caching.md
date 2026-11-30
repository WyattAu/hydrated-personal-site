# NET — network latency & caching

Survey finding: four heavily-polled API routes ship **no
Cache-Control header**; one ships `private, no-store`. Every page
now eager-loads a hero image. The worker caches upstream NOAA/Yahoo
responses in-memory per isolate, but the edge does none of it.

## NET-01 · Cache-Control on the polled API routes · HIGH/S
Evidence: `/api/crypto-ticker`, `/api/kp-1m`, `/api/kp-index`,
`/api/stock-chart` return no `Cache-Control`. Add
`Cache-Control: public, max-age=30, s-maxage=60, stale-while-revalidate=300`
(matching each route's data cadence; kp-1m caches server-side 2 min,
kp-index 10 min). Immediate effect: browser and Cloudflare edge stop
re-fetching per client.

## NET-02 · fix /api/arxiv-papers no-store · HIGH/S
Evidence: returns `private, max-age=0, no-store, no-cache,
must-revalidate, post-check=0, pre-check=0` (a framework default).
arXiv updates daily; `public, max-age=3600` is safe and makes /ml
instant on repeat visits.

## NET-03 · Cloudflare edge cache for GET /api/* · HIGH/M
Evidence: the Pages function runs on every request. With s-maxage
(NET-01) the edge serves repeat requests from ~300 POEs instead of
invoking the function — lower TTFB and zero worker CPU for cache
hits. Verify with `cf-cache-status` headers.

## NET-04 · 103 Early Hints for hero · LOW/S
Evidence: Cloudflare supports Early Hints; with IMG-04 (preload) the
hero image hint can arrive before HTML parsing. Requires the
`_headers` file or a Worker on the zone.

## NET-05 · Brotli static compression · MED/S
Evidence: Cloudflare compresses automatically, but the Pages build
output could ship pre-compressed `.br` for the big JS chunks
(leaflet 146 KB brotli ≈ 40 KB) — marginal after CF compression;
verify actual `content-encoding` on prod first, then decide.

## NET-06 · HTTP/3 + 0-RTT check · LOW/S
Evidence: confirm `curl -sI --http3` on prod; enable 0-RTT on the
zone if off. One-time zone settings.

## NET-07 · preconnect to third-party origins · MED/S
Evidence: the client hits services.swpc.noaa.gov (some panels) and
Yahoo via the proxy only — same-origin, so no preconnect needed;
audit any direct third-party fetches left in components
(`grep -r 'https://' src/components/solid | grep fetch`).

## NET-08 · stale-while-revalidate on the SW shell · CLOSED (rejected)
Status 2026-11-29: the current network-first HTML strategy is
CORRECT for a frequently-deployed site — serving stale HTML instantly
would put visitors one build behind (and the stale-WASM incident
proved that failure mode). Verified: cache-fallback + offline page
already in place.
## NET-08-historical · stale-while-revalidate on the SW shell · MED/S
Evidence: `public/sw.js` uses cache-first for STATIC_ASSETS; add
stale-while-revalidate for navigations so repeat visits render
instantly from cache while the new build warms in the background.

## NET-09 · JSON payload slimming · VERIFIED SLIM
/api/metrics measured 181B; crypto-ticker fields all rendered by
the ticker; arxiv slimming still open if /ml feels slow.
## NET-09-historical · JSON payload slimming · MED/M
Evidence: `/api/crypto-ticker` returns `lastPrice`, `price`,
`priceChange`, `priceChangePercent`, `volume`, `quoteVolume`,
`highPrice`, `lowPrice` — the ticker renders two of these. Return
the slim shape (or add `?fields=`). Same audit for metrics and
arxiv (titles+abstracts vs full).

## NET-10 · ETag support on API routes · LOW/S
Evidence: no ETag headers; adding weak ETags (hash of response)
lets the browser 304 on unchanged data — cheap win for polled
endpoints.

## NET-11 · Beacon payload trimming · LOW/S
Evidence: error beacon posts full stack objects; cap and batch to
keep the POST tiny (it runs on error paths when things are already
unhappy).

## NET-12 · DNS/TLS sanity · LOW/S
Evidence: one-time: confirm TLS 1.3 only, HSTS preload on the zone,
IPv6 enabled on Pages (Cloudflare default on).

## NET-13 · API route consolidation · MED/L
Evidence: /world widgets hit ~10 distinct endpoints on load; after
HYD-01 (defer), consider one batched `/api/batch?routes=...`
endpoint with a single cache key for the above-fold set.

## NET-14 · redirect chain audit · LOW/S
Evidence: `curl -sIL` each legacy URL (www, apex, trailing slash,
old routes) — any multi-hop redirect chain adds a full RTT.

## NET-15 · regional cold-start warmness · LOW/M
Evidence: Pages functions are V8 isolates (no cold start like
containers), but the first hit per POE rebuilds in-memory caches
(getCached misses). A scheduled warmup ping (the 6-hour uptime probe
already exists) could hit the top 5 endpoints hourly to keep edge
caches warm.
