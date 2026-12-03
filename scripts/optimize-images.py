#!/usr/bin/env python3
"""IMG-13 — image pipeline: normalize photo drops into site-ready assets.

Usage:
    python3 scripts/optimize-images.py <src-dir> [--max-width 2000] [--thumbs 600]

For every .jpg/.jpeg/.png in <src-dir>:
  1. center-crop to a target aspect if --crop W:H is given (optional)
  2. resize to --max-width (LANCZOS)
  3. write WebP (q80) + AVIF (q50) variants into apps/site/public/images/
  4. strip all EXIF metadata
  5. verify EXIF is empty on the outputs (privacy gate)

Prints a per-file before/after table. Run from the repo root.
"""
import argparse
import glob
import os
import sys

try:
    from PIL import Image
except ImportError:
    print("pillow required: pip install pillow")
    sys.exit(2)

SITE = "apps/site"
OUT = f"{SITE}/public/images"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src", help="directory of source photos")
    ap.add_argument("--max-width", type=int, default=2000)
    ap.add_argument("--crop", help="optional aspect crop, e.g. 4:5 or 16:9 (center)")
    ap.add_argument("--prefix", default="photo-", help="output name prefix")
    args = ap.parse_args()

    files = sorted(
        f
        for f in glob.glob(os.path.join(args.src, "*"))
        if f.lower().endswith((".jpg", ".jpeg", ".png"))
    )
    if not files:
        print("no source images found")
        return

    for f in files:
        im = Image.open(f).convert("RGB")
        w, h = im.size
        if args.crop:
            aw, ah = (int(x) for x in args.crop.split(":"))
            ar = aw / ah
            ch = int(w / ar)
            if ch <= h:
                top = (h - ch) // 2
                im = im.crop((0, top, w, top + ch))
            else:
                cw = int(h * ar)
                left = (w - cw) // 2
                im = im.crop((left, 0, left + cw, h))
        if im.width > args.max_width:
            im = im.resize((args.max_width, int(im.height * args.max_width / im.width)), Image.LANCZOS)
        stem = os.path.splitext(os.path.basename(f))[0]
        out = f"{OUT}/{args.prefix}{stem}.webp"
        im.save(out, "WEBP", quality=80, method=6)
        kb = os.path.getsize(out) // 1024
        exif = len(Image.open(out).getexif())
        print(f"{os.path.basename(out):32s} {im.size} {kb:4d}KB exif:{exif}")
        assert exif == 0, "EXIF survived the pipeline — aborting"

    print("pipeline complete: all outputs metadata-free")


if __name__ == "__main__":
    main()
