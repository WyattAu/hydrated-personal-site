# API — API & worker

The Pages function (`apps/site/src/pages/api/[...path].ts`) and the
standalone worker (`worker/src/`) proxy upstreams with per-isolate
memory caches. Latency work here is mostly about reusing what was
already fetched.

## API-01 · server-side cache for stock-chart · HIGH/S
Evidence: `/api/stock-chart` fetches Yahoo per request (the
BacktestExplorer fires one per basket change). Cache the parsed
closes server-side (the Pages fn has getCached/setCache already) —
daily closes change once per day; a 30-min TTL is invisible to
users and eliminates nearly all upstream hits.

## API-02 · cache TTL review vs cadence · MED/S
Evidence: worker caches: kp-index 10 min (upstream updates 3h),
kp-1m 2 min (upstream 1 min), swpc-plasma/mag 5 min (upstream DEAD
— remove the handlers + routes entirely: dead code that still
responds 502). Align every TTL to upstream truth.

## API-03 · single-flight upstream fetches · MED/S
Evidence: concurrent misses (cold isolate + burst of clients) fetch
the same upstream N times. Add in-flight promise dedup in the
worker's fetchJson (a shared promise per key).

## API-04 · error response caching · MED/S
Evidence: on upstream failure the handlers return 502 uncached —
every client retries and hammers the dead upstream (the NOAA
plasma/mag story). Cache the failure for a short TTL (30-60s) or
serve stale-while-error from the last good payload.

## API-05 · serve last-good payload on upstream death · HIGH/M
Evidence: better than API-04: persist last-good upstream payloads
(worker KV or R2, free tier covers this size) and serve them with
`X-Stale: true` + a timestamp when upstream 404s. The /world panels
would degrade to "last known" instead of error.

## API-06 · upstream timeout bounds · MED/S
Evidence: verify every upstream fetch has a timeout (AbortSignal)
so a hanging NOAA/TY Yahoo call can't pin an isolate; default 8s,
retry once.

## API-07 · rate limiter coverage · MED/S
Evidence: the sliding-window limiter exists (rate-limit module,
6 tests); audit which routes actually apply it — public POSTs
(guestbook, beacon) must be limited; GETs behind the edge cache
don't need it.

## API-08 · response schema versioning · LOW/S
Evidence: the OpenAPI 3.1 contract exists; add an `X-Api-Version`
response header so consumers can detect changes.

## API-09 · arxiv payload slimming · MED/S
Evidence: /api/arxiv-papers serves full entries; /ml renders title,
authors, date, link. Slim the response at the proxy.

## API-10 · metrics route consolidation · LOW/S
Evidence: /api/metrics feeds MetricCards, StaleIndicator, and panel
headers; make it the single freshness source and shrink its payload
to what the UI renders (feedLastSuccess names + timestamps).

## API-11 · guestbook write path durability · MED/S
Evidence: guestbook POSTs are rate-limited and persisted (KV?);
confirm the write path has a retry + the entries read is cached 30s
so a burst of writes doesn't thrash reads.

## API-12 · remove the dead swpc-plasma/mag handlers · LOW/S
Evidence: NOAA retired the family (register documents it); the
handlers+routes answer 502 forever. Delete them and the client
references; -2 routes of dead surface.
