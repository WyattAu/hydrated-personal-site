# WyattAu SEO/GEO Methods Register

The master list of every visibility method under consideration,
shipped, or parked for wyattau.com and the notes subdomains
(ap/physics/networking/mathematics.wyattau.com) — across the
estate-seo doctrine's four pillars (Technical / Content / GEO-AEO /
Authority), three audiences (Google, AI training crawlers, AI answer
engines), and three tiers (Basic = standard playbook, Advanced =
requires tooling or data, Frontier = first-mover).

Compliance line (estate-seo doctrine): **never buy links, never cloak,
never spin, never invent facts for rankings.** Authority KPIs =
referring domains + brand-mention frequency + AI-citation rate — NOT
DR/DA directly (those are proxies).

Status legend: `[x]` shipped · `[~]` in progress · `[ ]` queued ·
`[💰]` investment tier · `[🔬]` needs real testing budget · `[🐕]`
estate-dogfood opportunity · `[ON]` standing machinery.

Tracking: `scripts/seo/gsc-query-tracker.mjs` (Google) +
`scripts/seo/ddg-citation-tracker.mjs` (DDG) — estate.data v1
histories in `docs/seo/`. Run weekly (automation) or on demand.

---

## Pillar 1 — Technical

| # | Method | Tier | Cost | Status |
|---|--------|------|------|--------|
| T1 | Core Web Vitals green — **verified on real devices** (A53: LCP 500ms, FCP 300ms; desktop LCP 324ms, zero long tasks) | Basic | free | [x] |
| T2 | JSON-LD on every indexable page (Person/Organization/Article/Dataset) | Basic | free | [x] |
| T3 | Canonical + trailing-slash correctness across the site + notes subdomains | Basic | free | [x] |
| T4 | Sitemap accurate; AI-crawler + answer-engine robots policy recorded (llms.txt) | Basic | free | [x] |
| T5 | Title ≤60 / meta ≤155 unique per page — full-sweep verified (crawlkit: 19/19 unique titles) | Basic | free | [x] |
| T6 | Image alt-text sweep | Basic | free | [x] |
| T7 | IndexNow ping on deploy | Advanced | free | [x] |
| T8 | GSC URL Inspection API push for key pages on publish | Advanced | free | [ ] |
| T9 | 🐕 **Server-log crawler analytics** — real Googlebot/Bingbot/GPTBot hit rates per URL from CF logs | Advanced | free | [ ] |
| T10 | 🐕 **Automated schema validation gate in CI** | Advanced | free | [ ] |
| T11 | INP <200ms measurement in the audit harness | Advanced | free | [ ] |
| T12 | Content-in-first-2MB check in crawlkit | Advanced | free | [~] partially, via budgets |
| T13 | HSTS + TLS hardening completeness | Advanced | free | [x] |

## Pillar 2 — Content / E-E-A-T

| # | Method | Tier | Cost | Status |
|---|--------|------|------|--------|
| C1 | Answer-first paragraph discipline + numbers-over-prose (doctrine GEO rule) | Basic | free | [x] |
| C2 | Original data content: G1 storm reports (r=0.797 vs official index), quarterly ETF concentration trends | Advanced | free | [x] |
| C3 | Notes subdomains: AP guides, physics, networking, math — educational depth with real query demand | Advanced | free | [x] |
| C4 | Photography: documentary set with provenance (20 own photos) | Basic | free | [x] |
| C5 | Content-decay program: GSC impressions-drop >20% QoQ → refresh queue | Advanced | free | [ ] needs GSC history (tracking now) |
| C6 | Question-based H2s matching real query forms (People-Also-Ask harvested per cluster) | Basic | free | [ ] |
| C7 | Topic-cluster hubs: storm hub → Kp methodology → data; ETF hub → holdings → trends | Advanced | free | [ ] |
| C8 | Comparison pages, truthful framing ("X vs Y" for the tools/datasets) | Advanced | free | [ ] |
| C9 | Multi-format derivation: guides → video → slides | Advanced | 💰-lite | [ ] |
| C10 | Named author/reviewer bylines | Advanced | free | [~] profile exists |

## Pillar 3 — GEO / AEO

| # | Method | Tier | Cost | Status |
|---|--------|------|------|--------|
| G1 | llms.txt at root, AI-crawler policy recorded | Basic | free | [x] |
| G2 | llms.txt enrichment + refresh cadence tied to new content | Basic | free | [~] refresh wired to deploys |
| G3 | **Entity consolidation**: Person JSON-LD + sameAs (GitHub/Gravatar/X) + notes-subdomain cross-links + hero name eyebrow | Advanced | free | [x] |
| G4 | **Query-fanout targeting**: each cluster's engine sub-queries with self-contained passages | Frontier | free | [ ] |
| G5 | **Citation-gap analysis**: profile pages engines cite per target query, diff vs ours | Frontier | free | [ ] |
| G6 | 🐕 **Monthly AI-citation dashboard**: engines × queries, cited/not, diffed — trackers live, dashboard pending | Frontier | free | [~] trackers shipped |
| G7 | Dataset schema (DataCatalog/Dataset) on the ETF database + storm data | Frontier | free | [~] Dataset schema on /world |
| G8 | **Machine-readable answers endpoint** (`/answers/*.json` per target query) — speculative, watch the convention | Frontier | free | [ ] watch |
| G9 | IndexNow ping (Bing/Yandex/ChatGPT freshness) | Advanced | free | [x] |

## Pillar 4 — Authority / links / brand

| # | Method | Tier | Cost | Status |
|---|--------|------|------|--------|
| A1 | Public estate crates (GitHub region authority) — 200+ repos | Advanced | free | [x] |
| A2 | **Original data studies** (storm r=0.797 vs official index, ETF concentration trends) — original data = the rarest earned-link class | Advanced | free | [~] data lives, promotion queued |
| A3 | **Notes subdomains as the volume play** — educational content with real query demand (rare for personal sites) | Advanced | free | [x] |
| A4 | **MCP server for the datasets** (ETF catalog, storm data — agent access, kp_ecom A16 pattern: "first in the niche") | Frontier | free | [~] agents exist, formal MCP surface queued |
| A5 | **Estate cross-linking**: main ↔ notes ↔ forgejo ↔ GitHub — entity + authority consolidation across the zone | Advanced | free | [~] footer + Person sameAs done; deeper hub linking queued |
| A6 | Unlinked-mentions outreach (brand-mention surveillance) | Advanced | free | [ ] |
| A7 | Newsjacking with data (space-weather stories respond within hours) | Frontier | free | [ ] |
| A8 | ~~Buying links / cloaking / spun content~~ | — | — | **DOCTRINE PROHIBITED** |

---

## Tracking

- Google: `scripts/seo/gsc-query-tracker.mjs` → `docs/seo/gsc-query-history.json`
- DDG: `scripts/seo/ddg-citation-tracker.mjs` → `docs/seo/ddg-citation-history.json`
- Weekly via automation; run on demand after content ships.

## Attribution cohort

Three views of the same targets: the intent (this register), Google
(gsc-query-history), DuckDuckGo (ddg-citation-history). The cohort doc
compares them per quarter alongside the estate performance report.
