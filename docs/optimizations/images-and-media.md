# IMG — images & media

Survey finding: `public/images/` is 7.1 MB. The home hero pair is the
worst offender (917 KB + 429 KB webp, no AVIF served). New photo
heroes are already sized to their slots (14-258 KB).

## IMG-01 · recompress home hero pair · HIGH/S
Evidence: `public/images/hong_kong_twilight.webp` 917 KB,
`london_night.webp` 429 KB. Regenerate from the AVIF sources at
q70-75, cap width 1800 (displayed ~half-width). Est. save: ~800 KB
on the home page, the LCP element.

## IMG-02 · AVIF variants for photo heroes · MED/M
Evidence: new photo heroes ship webp only; the home pair proves the
`<picture>` + AVIF pattern already works (avif files exist for the
home pair). Generate AVIF at q50 for all `photo-*.webp` /
`hero-*.webp`; AVIF is typically 25-35% smaller at equal quality.

## IMG-03 · responsive hero sizes · DONE this commit
PhotoHero srcset (base w + 1200w + 800w, webp + avif, sizes=100vw);
60 variant files; mobile 800w avif measured 9-30KB per hero.
## IMG-03-historical · responsive hero sizes · MED/M
Evidence: hero bands are 2000px wide, served to a 390px phone at the
same size. Add `srcset` (800/1200/2000w) to PhotoHero; mobile is
most of the personal-site traffic.

## IMG-04 · preload the hero per page · MED/S
Evidence: PhotoHero uses `fetchpriority="high"` but no
`<link rel="preload">`. The Astro head renders after the CSS; a
preload hint in BaseLayout (per-page via props) starts the hero
download before CSS/JS parsing.

## IMG-05 · gallery thumbnails at tile size · MED/M
Evidence: photography page serves 1000px-wide images into ~400px
tiles. Generate a 600px thumb set for the grids; keep the large file
only if a lightbox lands.

## IMG-06 · my_face.webp size · LOW/S
Evidence: 256 KB for a small portrait slot on /index. Recompress at
its display size (~400px wide, q75).

## IMG-07 · strip the leftover 2x art files · LOW/S
Evidence: `art-*.jpg` files are also duplicated in `dist/` even where
unreferenced (art-orbits, art-grid-glow may be unused since the
explorer art band removal). Grep usage, delete orphans from
public/images, rebuild.

## IMG-08 · OG image sizes · LOW/S
Evidence: og images default to full-size webp/jpg; social crawlers
want ~1200x630. Generate dedicated OG crops per page.

## IMG-09 · Cache-Control for images · MED/S
Evidence: static assets on Pages get default caching; add explicit
`Cache-Control: public, max-age=31536000, immutable` for hashed
assets via a `_headers` file, and long-but-not-immutable for
`/images/*` (filenames are semantic, not hashed).

## IMG-10 · EXIF-strip verification in CI · DONE this commit
scripts/check-exif.py + ci.yml `exif` job (155 images verified
metadata-free on first run).
## IMG-10-historical · EXIF-strip verification in CI · LOW/S
Evidence: EXIF stripping is manual PIL today; add a CI check that
asserts `getexif()` is empty for every shipped image (privacy gate,
not a perf one, but cheap).

## IMG-11 · lazy-loading audit · LOW/S
Evidence: all gallery images use loading=lazy already; verify the
above-fold images on every page are `eager` + `fetchpriority=high`
and nothing else is.

## IMG-12 · video/poster audit · LOW/S
Evidence: no video shipped today; if any lands, require a poster and
`preload="none"`.

## IMG-13 · image pipeline in build · MED/M
Evidence: processing is a manual PIL script. Move it to
`scripts/optimize-images.mjs` (sharp) run in CI so new uploads are
automatically resized, converted, and EXIF-stripped.

## IMG-14 · hero scrim gradient cost · LOW/S
Evidence: the PhotoHero scrim is a CSS gradient (free); confirm no
image-based scrims remain anywhere.

## IMG-15 · art band on 404 · LOW/S
Evidence: 404 ships art-deep-field as a band; recompress it to the
band's display size (currently full-size jpg).
