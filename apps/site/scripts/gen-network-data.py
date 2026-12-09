#!/usr/bin/env python3
"""Regenerate src/lib/network-data.ts from estate sources.

Sources (read from the dev tree, override with --estate-root):
  <root>/engineering-standards/estate.yml          crate landings (site.url, status=live, area)
  <root>/starlight-sites/sites.meta.json           estate_projects descriptions
  <root>/starlight-sites/sites/*/astro.config.mjs  content-site titles

The output is committed: this script runs on demand when the estate
changes materially, not at build time. Provenance header in the output
records the generation date.

After running, format the output: bunx biome format --write src/lib/network-data.ts
"""
import argparse
import datetime
import json
import pathlib
import re
import subprocess

import yaml

GROUPS = [
    ("Exams and admissions", [
        "admissions", "alevel", "ap", "cbse", "civics-tests", "dse", "gaokao",
        "gcse", "highers", "hsc", "ib", "leaving-cert", "licensing",
        "professional-certs", "sat",
    ]),
    ("Sciences and maths", [
        "chemistry", "economics", "mathematics", "physics",
    ]),
    ("Languages", [
        "language-tests", "languages",
    ]),
    ("Programming", [
        "computer-science", "cpp", "dart", "databases", "go", "haskell",
        "java", "kotlin", "machine-learning", "networking", "programming",
        "python", "ruby", "rust", "security", "swift", "typescript",
    ]),
    ("Systems and tools", [
        "accounting", "finance", "linux", "tools", "truenas", "tuning",
    ]),
    ("Driving", [
        "driving-eu", "driving-uk", "driving-us",
    ]),
]

AREA_LABELS = {
    "app": "Apps",
    "auth": "Auth and identity",
    "conc": "Concurrency",
    "data": "Data",
    "docs": "Docs",
    "dx": "Developer experience",
    "infra": "Infrastructure",
    "money": "Money",
    "net": "Networking",
    "obsv": "Observability",
    "personal": "Personal",
    "research": "Research",
    "ui": "UI",
}

# Crate families worth a description line on the apex page (curated,
# descriptions come from sites.meta.json estate_projects).
FEATURED = [
    "a11y-kit", "anim-kit", "breaker", "color-kit", "path-kit",
    "shutdown-kit", "test-kit", "throttle-kit", "validkit",
]

DOC_SITES = [
    ("shutdown-kit", "https://graceful.wyattau.com/docs/", "Coordinated graceful shutdown for Rust: ordered sequences, deadlines and budgets, typed completion errors."),
    ("validkit", "https://validkit.wyattau.com/docs/", "Typed newtypes for validated data: email, hostname, URI, semver and friends, with an OpenAPI-truthful derive."),
    ("test-kit", "https://test-kit.wyattau.com/docs/", "Deterministic Rust test toolkit: executor probes, timing assertions, and the dev-dependency doctrine."),
    ("fresco", "https://fresco.wyattau.com/docs/", "Modular retained-mode UI engine for Rust: owned scene graph, damage-tracked compositing, split CPU/GPU paint stack."),
    ("vane", "https://vane.wyattau.com/docs/", "Deterministic, zero-copy L4/L7 reverse proxy, edge gateway and micro sidecar: thread-per-core, io_uring-first."),
]


def ts_str(s: str) -> str:
    # biome single-quote style; biome format --write fixes wrapping after generation
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def repo_rev(path: pathlib.Path) -> str:
    try:
        rev = subprocess.run(
            ["git", "-C", str(path.parent), "rev-parse", "--short", "HEAD"],
            capture_output=True, text=True, timeout=10,
        ).stdout.strip()
        return rev or "unknown"
    except Exception:
        return "unknown"


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--estate-root", default="~/dev/src/github.com/WyattAu")
    args = ap.parse_args()
    root = pathlib.Path(args.estate_root).expanduser()

    estate_yml = root / "engineering-standards" / "estate.yml"
    estate = yaml.safe_load(estate_yml.read_text())
    crate_sites = []
    for name, r in estate["repos"].items():
        s = (r or {}).get("site") or {}
        if s.get("url") and s.get("status") == "live":
            crate_sites.append((name, s["url"], (r or {}).get("area") or "dx"))
    crate_sites.sort()

    meta = json.loads((root / "starlight-sites" / "sites.meta.json").read_text())
    descs = {p["name"]: p.get("desc", "") for p in meta.get("estate_projects", [])}
    featured = []
    for name in FEATURED:
        d = descs.get(name, "")
        # first sentence only, drop the hub-table prefix
        d = re.sub(r"^a published (?:Rust )?crate(?: family)?:\s*", "", d)
        first = re.split(r"(?<=\.)\s", d)[0] if d else ""
        url = next((u for n, u, _ in crate_sites if n == name), f"https://{name}.wyattau.com/")
        if first:
            featured.append((name, url, first))

    sites_dir = root / "starlight-sites" / "sites"
    titles = {}
    for cfg in sites_dir.glob("*/astro.config.mjs"):
        text = cfg.read_text()
        m = re.search(r"title:\s*[\"']([^\"']+)[\"']", text)
        if m:
            titles[cfg.parent.name] = m.group(1)

    content_groups = []
    seen = set()
    for label, slugs in GROUPS:
        items = []
        for slug in slugs:
            if slug in titles:
                items.append((slug, f"https://{slug}.wyattau.com/", titles[slug]))
                seen.add(slug)
        if items:
            content_groups.append((label, items))
    missing = [s for _, slugs in GROUPS for s in slugs if s not in seen and s not in titles]
    if missing:
        raise SystemExit(f"slugs with no astro config title: {missing}")

    by_area = {}
    for name, url, area in crate_sites:
        by_area.setdefault(area, []).append((name, url))

    today = datetime.date.today().isoformat()
    lines = [
        "// GENERATED FILE: do not hand-edit.",
        f"// Source: gen-network-data.py, run {today}.",
        "// Inputs: engineering-standards/estate.yml@%s (crate landings),"
        % repo_rev(estate_yml),
        "//         starlight-sites/sites.meta.json (descriptions), sites/*/astro.config.mjs (titles).",
        "// Regenerate: python3 scripts/gen-network-data.py",
        "",
        "export interface SiteLink {",
        "  name: string;",
        "  url: string;",
        "  title?: string;",
        "}",
        "",
        "export interface SiteGroup {",
        "  label: string;",
        "  sites: SiteLink[];",
        "}",
        "",
        "export interface DocSite {",
        "  name: string;",
        "  url: string;",
        "  desc: string;",
        "}",
        "",
        "export interface NetworkData {",
        "  generated: string;",
        "  docSites: DocSite[];",
        "  featuredCrates: DocSite[];",
        "  contentGroups: SiteGroup[];",
        "  crateGroups: SiteGroup[];",
        "}",
        "",
    ]

    def emit_docsite(name, url, desc):
        return "  { name: %s, url: %s, desc: %s }," % (ts_str(name), ts_str(url), ts_str(desc))

    lines.append("export const networkData: NetworkData = {")
    lines.append("  generated: %s," % ts_str(today))
    lines.append("  docSites: [")
    lines += [emit_docsite(*d) for d in DOC_SITES]
    lines.append("  ],")
    lines.append("  featuredCrates: [")
    lines += [emit_docsite(*f) for f in featured]
    lines.append("  ],")
    lines.append("  contentGroups: [")
    for label, items in content_groups:
        lines.append("    {")
        lines.append("      label: %s," % ts_str(label))
        lines.append("      sites: [")
        for slug, url, title in items:
            lines.append("        { name: %s, url: %s, title: %s }," % (ts_str(slug), ts_str(url), ts_str(title)))
        lines.append("      ],")
        lines.append("    },")
    lines.append("  ],")
    lines.append("  crateGroups: [")
    for area in sorted(by_area):
        lines.append("    {")
        lines.append("      label: %s," % ts_str(AREA_LABELS.get(area, area)))
        lines.append("      sites: [")
        for name, url in by_area[area]:
            lines.append("        { name: %s, url: %s }," % (ts_str(name), ts_str(url)))
        lines.append("      ],")
        lines.append("    },")
    lines.append("  ],")
    lines.append("};")
    lines.append("")

    out = pathlib.Path(__file__).parent.parent / "src" / "lib" / "network-data.ts"
    out.write_text("\n".join(lines))
    n_content = sum(len(items) for _, items in content_groups)
    print(f"wrote {out}: {len(DOC_SITES)} doc sites, {len(featured)} featured, "
          f"{n_content} content sites, {len(crate_sites)} crate landings")


if __name__ == "__main__":
    main()
