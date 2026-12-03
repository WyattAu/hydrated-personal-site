# FCR — fonts, CSS & rendering

## FCR-01 · decide on Fraunces · MED/S
Evidence: themes.css sets `--font-display: 'Fraunces', 'Georgia',
serif` but no @font-face exists — visitors without Fraunces locally
see Georgia. Either self-host Fraunces (woff2, ~40-80 KB, subset to
used weights + `font-display: swap`) or commit to Georgia and drop
the dead fallback name. A decision, not a default.

## FCR-02 · critical CSS inlining · MED/M
Evidence: every page ships one ~68 KB CSS file (dist/_astro/*.css);
Astro can inline critical styles for prerendered pages. Measure
render-blocking impact first (Lighthouse "Eliminate render-blocking
resources").

## FCR-03 · theme flash check · LOW/S
Evidence: BaseLayout inlines a theme bootstrap (stored theme applied
pre-paint). Verify with a cold-cache screenshot that there's no
flash of wrong theme (FOUC) — the inline script exists; test it.

## FCR-04 · content-visibility on long sections · MED/S
Evidence: /dossier, /docs, /insights are long text pages;
`content-visibility: auto; contain-intrinsic-size: ...` on below-fold
sections skips layout/paint until scroll. Cheap, CSS-only; test for
scrollbar jumpiness.

## FCR-05 · font-family token hygiene · LOW/S
Evidence: base.css line 518 uses `var(--font-display, 'Fraunces', ...)`
— the fallback chain inside the var() differs from themes.css. One
source of truth.

## FCR-06 · View Transitions for page nav · LOW/M
Evidence: Astro view transitions would make the photo-hero pages feel
continuous on navigation; costs JS + testing across themes. Optional
polish, not perf.

## FCR-07 · CSS purge verification · LOW/S
Evidence: Tailwind + custom CSS; confirm the shipped 68 KB file
doesn't carry unused utilities (Tailwind purges by default; the
custom base.css is hand-maintained — audit dead selectors).

## FCR-08 · reduce layout shift from hero bands · MED/S
Evidence: PhotoHero uses aspect-ratio (no CLS) — verify CLS=0 in
Lighthouse for all 14 hero pages; images with aspect-ratio reserve
space correctly, the ticker's late appearance is the remaining
shift source (TickerBar renders nothing until data arrives —
reserve a min-height slot to avoid the shift when it appears).

## FCR-09 · prefers-reduced-motion full coverage · DONE (verified 2026-11-29)
Audit result: CSS-level animations covered (animations.css + base.css
reduce blocks), and EVERY fx component with a rAF loop carries its own
prefers-reduced-motion guard (grep-verified: zero rAF components
without the check). No gaps found.
## FCR-09-historical · prefers-reduced-motion full coverage · MED/S
Evidence: the design floor requires it; audit every animation
(DecryptedText, StarField, amoebic-morph, theme transitions) for a
reduce fallback.

## FCR-10 · render-blocking third-party check · LOW/S
Evidence: no analytics/fonts from third parties today (privacy + a
perf win already banked); keep it that way — any future addition
goes through this file first.

## FCR-11 · plychart chart panels: theme-aware canvas background · UPDATED 2026-11-30 · MED/M
New evidence 2026-11-30: injecting a COMPLETE built-in palette JSON
({bg,text,text_muted,grid,up,down,accent,volume,crosshair} for
update_line) into renderPlychart's theme arg produces BLANK canvases
— the wasm command accepts the arg (signature
update_line(canvas_id, data_json, theme_json) -> parse_theme) but
the draw fails downstream with a non-dark theme. The '' passthrough
(engine dark palette) renders correctly and is the deployed stable
state. Upstream fix required in crates/plychart/src/canvas.rs draw
path (honor parsed theme through multiline/heatmap draws).
Evidence: the plychart engine fills chart panels with its own dark
palette (#0a0e17-family) regardless of theme — in LIGHT theme the
home quant cards (SVI surface, walk-forward backtest, weights
heatmap) show near-black interiors inside light cards. Confirmed via
Playwright on prod (light + dark screenshots, 2026-11-29). The
theme-changed re-render plumbing now exists (plychart-render
registry + theme-changed event from ThemeToggle); the remaining work
is inside the vendored plychart draw: accept a panel background from
the theme tokens (or draw transparent and let the card background
show). Effort M because the engine is vendored from the plychart
crate; prefer fixing upstream and re-vendoring (dogfood policy).
