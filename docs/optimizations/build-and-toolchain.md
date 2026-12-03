# BUILD — build & toolchain

Turbo runs the WASM build + site build. The gated build script adds
flock (single-flight), integrity, and utility gates. Build latency
is developer latency: every round here waits on it.

## BUILD-01 · turbo remote cache · HIGH/M
Evidence: turbo build runs the WASM package rebuild when inputs
change; a shared cache (Vercel free tier or self-hosted) makes CI
and the workstation share artifacts. Biggest developer-loop win
available.

## BUILD-02 · measure the build's phase split · MED/S
Evidence: instrument build-gated.sh with per-phase timing (wasm /
astro build / gates) before optimizing — no optimizing blind.

## BUILD-03 · cargo profile for widgets · MED/S
Evidence: packages/widgets builds with default profile; for the site
bundle, `opt-level = "s"` + LTO may shrink the WASM ceiling headroom
(the WASM ceiling gate exists; measure first).

## BUILD-04 · wasm-bindgen release size pass · MED/M
Evidence: run `wasm-gc`/`wasm-opt -Oz` on the built artifact if not
already; the ceiling gate enforces a max, but the current actual
size vs ceiling headroom is unmeasured in the ledger.

## BUILD-05 · CI parallelism · MED/S
Evidence: .forgejo/workflows/ci.yml runs quality jobs; confirm the
audit + crawlkit weekly jobs don't serialize with PR builds.

## BUILD-06 · dead dependency audit · LOW/S
Evidence: `bun.lock` after the bunx biome incident (it "Saved
lockfile") — diff against the committed lock; remove anything
bunx pulled that isn't a real dependency.

## BUILD-07 · dist size budget gate · MED/S
Evidence: dist is 14 MB with a handful of 200KB+ images; add a
build-gate that fails if `du dist` or any single asset exceeds a
budget (like the WASM ceiling but for payload).

## BUILD-08 · deterministic build-id · LOW/S
Evidence: build-id.ts is generated per build; it's gitignored-ish
(committed accidentally once and reverted). Keep it out of diffs.

## BUILD-09 · preview deploys for branches · LOW/M
Evidence: wrangler pages deploy targets production from the
workstation; branch preview deployments would let visual changes be
QA'd before landing (wrangler supports --branch).

## BUILD-10 · image pipeline as build step · MED/M
Evidence: (= IMG-13) sharp-based script in CI; keeps public/images
source-of-truth small and generated outputs build-time.

## BUILD-11 · stale cache-generation dirs in dist · NEW 2026-12-03 · LOW/M
Evidence (perf:bundle): dist ships wasm/, wasm-v2/, wasm-v3/,
wasm-v4/ — three superseded cache-busting generations at ~318KB each
(~950KB dead weight). The service worker activates the newest
generation and deletes old caches, so only ONE previous generation
needs to survive the transition window; v2/v3 are past it.
Fix: keep current + last generation in the build output (sync script
or a prune step in build-gated.sh), delete older ones. Careful: a
client mid-transition on an old SW still requests its generation —
keep exactly one back.
