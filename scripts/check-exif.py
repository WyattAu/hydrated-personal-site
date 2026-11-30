#!/usr/bin/env python3
"""IMG-10 — EXIF privacy gate: fail if any shipped image carries EXIF.

Scans apps/site/public/images for webp/avif/jpg and asserts zero EXIF
metadata on every file (privacy: no GPS, no device, no timestamps).
Run: python3 scripts/check-exif.py
"""
import glob
import sys

try:
    from PIL import Image
except ImportError:
    print("pillow required: pip install pillow")
    sys.exit(2)

bad = []
files = (
    glob.glob("apps/site/public/images/**/*.webp", recursive=True)
    + glob.glob("apps/site/public/images/**/*.avif", recursive=True)
    + glob.glob("apps/site/public/images/**/*.jpg", recursive=True)
)
for f in files:
    try:
        exif = Image.open(f).getexif()
        if len(exif):
            bad.append(f"{f}: {len(exif)} EXIF entries")
    except Exception as e:
        bad.append(f"{f}: unreadable ({e})")

if bad:
    print("EXIF GATE FAILURES:")
    print("\n".join(bad))
    sys.exit(1)
print(f"EXIF gate pass: {len(files)} images, all metadata-free")
