// GENERATED FILE: do not hand-edit.
// Source: gen-network-data.py, run 2026-12-08.
// Inputs: engineering-standards/estate.yml@e808d94 (crate landings),
//         starlight-sites/sites.meta.json (descriptions), sites/*/astro.config.mjs (titles).
// Regenerate: python3 scripts/gen-network-data.py

export interface SiteLink {
  name: string;
  url: string;
  title?: string;
}

export interface SiteGroup {
  label: string;
  sites: SiteLink[];
}

export interface DocSite {
  name: string;
  url: string;
  desc: string;
}

export interface NetworkData {
  generated: string;
  docSites: DocSite[];
  featuredCrates: DocSite[];
  contentGroups: SiteGroup[];
  crateGroups: SiteGroup[];
}

export const networkData: NetworkData = {
  generated: '2026-12-08',
  docSites: [
    {
      name: 'shutdown-kit',
      url: 'https://graceful.wyattau.com/docs/',
      desc: 'Coordinated graceful shutdown for Rust: ordered sequences, deadlines and budgets, typed completion errors.',
    },
    {
      name: 'validkit',
      url: 'https://validkit.wyattau.com/docs/',
      desc: 'Typed newtypes for validated data: email, hostname, URI, semver and friends, with an OpenAPI-truthful derive.',
    },
    {
      name: 'test-kit',
      url: 'https://test-kit.wyattau.com/docs/',
      desc: 'Deterministic Rust test toolkit: executor probes, timing assertions, and the dev-dependency doctrine.',
    },
    {
      name: 'fresco',
      url: 'https://fresco.wyattau.com/docs/',
      desc: 'Modular retained-mode UI engine for Rust: owned scene graph, damage-tracked compositing, split CPU/GPU paint stack.',
    },
    {
      name: 'vane',
      url: 'https://vane.wyattau.com/docs/',
      desc: 'Deterministic, zero-copy L4/L7 reverse proxy, edge gateway and micro sidecar: thread-per-core, io_uring-first.',
    },
  ],
  featuredCrates: [
    {
      name: 'a11y-kit',
      url: 'https://a11y-kit.wyattau.com/',
      desc: 'accessibility semantics layer for the estate: platform-free semantic node model (role, name, states, relations), tree audit as a CI gate, AccessKit conversion behind a feature',
    },
    {
      name: 'breaker',
      url: 'https://breaker.wyattau.com/',
      desc: 'async circuit breaker for Rust: sliding-window failure-rate tripping',
    },
    {
      name: 'color-kit',
      url: 'https://color-kit.wyattau.com/',
      desc: 'colour science leaf for Rust: linear-sRGB core, Oklab/OkLCH, WCAG 2',
    },
    {
      name: 'test-kit',
      url: 'https://test-kit.wyattau.com/',
      desc: 'executor probes and poll assertion helpers for async tests: deterministic busy_block_on, noop contexts, Ready/Pending assertions',
    },
    {
      name: 'validkit',
      url: 'https://validkit.wyattau.com/',
      desc: 'unified input validation: typed newtypes for email, URL, phone, cron, tenant, locale with proptest',
    },
  ],
  contentGroups: [
    {
      label: 'Exams and admissions',
      sites: [
        { name: 'admissions', url: 'https://admissions.wyattau.com/', title: 'Admissions' },
        { name: 'alevel', url: 'https://alevel.wyattau.com/', title: 'A-Level' },
        { name: 'ap', url: 'https://ap.wyattau.com/', title: 'AP' },
        { name: 'cbse', url: 'https://cbse.wyattau.com/', title: 'CBSE' },
        {
          name: 'civics-tests',
          url: 'https://civics-tests.wyattau.com/',
          title: 'Civics and Citizenship Tests',
        },
        { name: 'dse', url: 'https://dse.wyattau.com/', title: 'DSE' },
        { name: 'gaokao', url: 'https://gaokao.wyattau.com/', title: 'Gaokao' },
        { name: 'gcse', url: 'https://gcse.wyattau.com/', title: 'GCSE' },
        { name: 'highers', url: 'https://highers.wyattau.com/', title: 'Highers' },
        { name: 'hsc', url: 'https://hsc.wyattau.com/', title: 'HSC' },
        { name: 'ib', url: 'https://ib.wyattau.com/', title: 'IB' },
        { name: 'leaving-cert', url: 'https://leaving-cert.wyattau.com/', title: 'Leaving Cert' },
        { name: 'licensing', url: 'https://licensing.wyattau.com/', title: 'Licensing' },
        {
          name: 'professional-certs',
          url: 'https://professional-certs.wyattau.com/',
          title: 'Professional Certifications',
        },
        { name: 'sat', url: 'https://sat.wyattau.com/', title: 'SAT' },
      ],
    },
    {
      label: 'Sciences and maths',
      sites: [
        { name: 'chemistry', url: 'https://chemistry.wyattau.com/', title: 'Chemistry' },
        { name: 'economics', url: 'https://economics.wyattau.com/', title: 'Economics' },
        { name: 'mathematics', url: 'https://mathematics.wyattau.com/', title: 'Mathematics' },
        { name: 'physics', url: 'https://physics.wyattau.com/', title: 'Physics' },
      ],
    },
    {
      label: 'Languages',
      sites: [
        {
          name: 'language-tests',
          url: 'https://language-tests.wyattau.com/',
          title: 'Language Proficiency Tests',
        },
        { name: 'languages', url: 'https://languages.wyattau.com/', title: 'Languages' },
      ],
    },
    {
      label: 'Programming',
      sites: [
        {
          name: 'computer-science',
          url: 'https://computer-science.wyattau.com/',
          title: 'Computer Science',
        },
        { name: 'cpp', url: 'https://cpp.wyattau.com/', title: 'C++' },
        { name: 'dart', url: 'https://dart.wyattau.com/', title: 'Dart' },
        { name: 'databases', url: 'https://databases.wyattau.com/', title: 'Databases' },
        { name: 'go', url: 'https://go.wyattau.com/', title: 'Go' },
        { name: 'haskell', url: 'https://haskell.wyattau.com/', title: 'Haskell' },
        { name: 'java', url: 'https://java.wyattau.com/', title: 'Java' },
        { name: 'kotlin', url: 'https://kotlin.wyattau.com/', title: 'Kotlin' },
        {
          name: 'machine-learning',
          url: 'https://machine-learning.wyattau.com/',
          title: 'Machine Learning',
        },
        { name: 'networking', url: 'https://networking.wyattau.com/', title: 'Networking' },
        { name: 'programming', url: 'https://programming.wyattau.com/', title: 'Programming' },
        { name: 'python', url: 'https://python.wyattau.com/', title: 'Python' },
        { name: 'ruby', url: 'https://ruby.wyattau.com/', title: 'Ruby' },
        { name: 'rust', url: 'https://rust.wyattau.com/', title: 'Rust' },
        { name: 'security', url: 'https://security.wyattau.com/', title: 'Security' },
        { name: 'swift', url: 'https://swift.wyattau.com/', title: 'Swift' },
        { name: 'typescript', url: 'https://typescript.wyattau.com/', title: 'TypeScript' },
      ],
    },
    {
      label: 'Systems and tools',
      sites: [
        { name: 'accounting', url: 'https://accounting.wyattau.com/', title: 'Accounting' },
        { name: 'finance', url: 'https://finance.wyattau.com/', title: 'Finance' },
        { name: 'linux', url: 'https://linux.wyattau.com/', title: 'Linux' },
        { name: 'tools', url: 'https://tools.wyattau.com/', title: 'Tools' },
        { name: 'truenas', url: 'https://truenas.wyattau.com/', title: 'TrueNAS' },
        { name: 'tuning', url: 'https://tuning.wyattau.com/', title: 'Tuning' },
      ],
    },
    {
      label: 'Driving',
      sites: [
        { name: 'driving-eu', url: 'https://driving-eu.wyattau.com/', title: 'EU Driving Test' },
        { name: 'driving-uk', url: 'https://driving-uk.wyattau.com/', title: 'UK Driving Test' },
        { name: 'driving-us', url: 'https://driving-us.wyattau.com/', title: 'US Driving Test' },
      ],
    },
  ],
  crateGroups: [
    {
      label: 'Apps',
      sites: [
        { name: 'CivitForge', url: 'https://civitforge.wyattau.com/' },
        { name: 'Tachyon', url: 'https://tachyon.wyattau.com/' },
        { name: 'aether-core', url: 'https://aether-core.wyattau.com/' },
        { name: 'aileron', url: 'https://aileron.wyattau.com/' },
        { name: 'chisel-platform', url: 'https://chisel-platform.wyattau.com/' },
        { name: 'clawdius', url: 'https://clawdius.co.uk/' },
        { name: 'dissect', url: 'https://dissect.wyattau.com/' },
        { name: 'ldir', url: 'https://ldir.wyattau.com/' },
        { name: 'model-router', url: 'https://model-router.wyattau.com/' },
        { name: 'policy-kit', url: 'https://policy-kit.wyattau.com/' },
        { name: 'suture', url: 'https://suture.wyattau.com/' },
      ],
    },
    {
      label: 'Auth and identity',
      sites: [
        { name: 'accessctl', url: 'https://accessctl.wyattau.com/' },
        { name: 'auditlog', url: 'https://auditlog.wyattau.com/' },
        { name: 'barbican', url: 'https://barbican.wyattau.com/' },
        { name: 'cryptkit', url: 'https://cryptkit.wyattau.com/' },
        { name: 'hdwallet', url: 'https://hdwallet.wyattau.com/' },
        { name: 'oauth-toolkit', url: 'https://oauth-toolkit.wyattau.com/' },
        { name: 'salting', url: 'https://salting.wyattau.com/' },
        { name: 'scim-kit', url: 'https://scim-kit.wyattau.com/' },
        { name: 'tokenkit', url: 'https://tokenkit.wyattau.com/' },
        { name: 'webauthn-kit', url: 'https://webauthn-kit.wyattau.com/' },
      ],
    },
    {
      label: 'Concurrency',
      sites: [
        { name: 'actor-kit', url: 'https://actor-kit.wyattau.com/' },
        { name: 'book-kit', url: 'https://book-kit.wyattau.com/' },
        { name: 'clock', url: 'https://clock.wyattau.com/' },
        { name: 'clock-kit', url: 'https://clock-kit.wyattau.com/' },
        { name: 'hw-kit', url: 'https://hw-kit.wyattau.com/' },
        { name: 'poolkit', url: 'https://poolkit.wyattau.com/' },
        { name: 'shared-state', url: 'https://shared-state.wyattau.com/' },
        { name: 'shm-rings', url: 'https://shm-rings.wyattau.com/' },
        { name: 'slab-pool', url: 'https://slab-pool.wyattau.com/' },
        { name: 'uring-kit', url: 'https://uring-kit.wyattau.com/' },
      ],
    },
    {
      label: 'Data',
      sites: [
        { name: 'a2l-parse', url: 'https://a2l-parse.wyattau.com/' },
        { name: 'api-types', url: 'https://api-types.wyattau.com/' },
        { name: 'app-error', url: 'https://app-error.wyattau.com/' },
        { name: 'audiobook-core', url: 'https://audiobook-core.wyattau.com/' },
        { name: 'blobkit', url: 'https://blobkit.wyattau.com/' },
        { name: 'cachekit', url: 'https://cachekit.wyattau.com/' },
        { name: 'cal-model', url: 'https://cal-model.wyattau.com/' },
        { name: 'can-core', url: 'https://can-core.wyattau.com/' },
        { name: 'cas-kit', url: 'https://cas-kit.wyattau.com/' },
        { name: 'contact-miner', url: 'https://contact-miner.wyattau.com/' },
        { name: 'crawlkit', url: 'https://crawlkit.wyattau.com/' },
        { name: 'crdts-kit', url: 'https://crdts-kit.wyattau.com/' },
        { name: 'dbc-parse', url: 'https://dbc-parse.wyattau.com/' },
        { name: 'delta-kit', url: 'https://delta-kit.wyattau.com/' },
        { name: 'docs-pipeline', url: 'https://docs-pipeline.wyattau.com/' },
        { name: 'dsp-core', url: 'https://dsp-core.wyattau.com/' },
        { name: 'dsp-spectral', url: 'https://dsp-spectral.wyattau.com/' },
        { name: 'errcode', url: 'https://errcode.wyattau.com/' },
        { name: 'eventbus', url: 'https://eventbus.wyattau.com/' },
        { name: 'font-parse', url: 'https://font-parse.wyattau.com/' },
        { name: 'geo-kit', url: 'https://geo-kit.wyattau.com/' },
        { name: 'http-error', url: 'https://http-error.wyattau.com/' },
        { name: 'i18n-kit', url: 'https://i18n-kit.wyattau.com/' },
        { name: 'id3-core', url: 'https://id3-core.wyattau.com/' },
        { name: 'json-envelope', url: 'https://json-envelope.wyattau.com/' },
        { name: 'media-kit', url: 'https://media-kit.wyattau.com/' },
        { name: 'mp4-core', url: 'https://mp4-core.wyattau.com/' },
        { name: 'paginate', url: 'https://paginate.wyattau.com/' },
        { name: 'signalkit', url: 'https://signalkit.wyattau.com/' },
        { name: 'simd-tokenizer', url: 'https://simd-tokenizer.wyattau.com/' },
        { name: 'tantivy-ext', url: 'https://tantivy-ext.wyattau.com/' },
        { name: 'typed-id', url: 'https://typed-id.wyattau.com/' },
        { name: 'validkit', url: 'https://validkit.wyattau.com/' },
        { name: 'xcp-core', url: 'https://xcp-core.wyattau.com/' },
      ],
    },
    {
      label: 'Docs',
      sites: [
        { name: 'OmniLaTeX-template', url: 'https://omnilatex-template.wyattau.com/' },
        { name: 'docs-compiler', url: 'https://docs-compiler.wyattau.com/' },
        { name: 'docs-core', url: 'https://docs-core.wyattau.com/' },
        { name: 'docs-proof', url: 'https://docs-proof.wyattau.com/' },
        { name: 'docs-search', url: 'https://docs-search.wyattau.com/' },
        { name: 'docs-symbols', url: 'https://docs-symbols.wyattau.com/' },
        { name: 'docs-witness', url: 'https://docs-witness.wyattau.com/' },
      ],
    },
    {
      label: 'Developer experience',
      sites: [{ name: 'skillkit', url: 'https://skillkit.wyattau.com/' }],
    },
    {
      label: 'Infrastructure',
      sites: [
        { name: 'EvergreenImageRegistry', url: 'https://evergreenimageregistry.wyattau.com/' },
        { name: 'EvergreenShims', url: 'https://evergreenshims.wyattau.com/' },
        { name: 'RunnerImages', url: 'https://runnerimages.wyattau.com/' },
        { name: 'algo-kit', url: 'https://algo-kit.wyattau.com/' },
        { name: 'alloc-kit', url: 'https://alloc-kit.wyattau.com/' },
        { name: 'bench-kit', url: 'https://bench-kit.wyattau.com/' },
        { name: 'ds-kit', url: 'https://ds-kit.wyattau.com/' },
        { name: 'enc-kit', url: 'https://enc-kit.wyattau.com/' },
        { name: 'engineering-standards', url: 'https://engineering-standards.wyattau.com/' },
        { name: 'hash-kit', url: 'https://hash-kit.wyattau.com/' },
        { name: 'math-kit', url: 'https://math-kit.wyattau.com/' },
        { name: 'num-kit', url: 'https://num-kit.wyattau.com/' },
        { name: 'pipe-kit', url: 'https://pipe-kit.wyattau.com/' },
        { name: 'test-kit', url: 'https://test-kit.wyattau.com/' },
        { name: 'text-kit', url: 'https://text-kit.wyattau.com/' },
        { name: 'type-kit', url: 'https://type-kit.wyattau.com/' },
      ],
    },
    {
      label: 'Money',
      sites: [
        { name: 'ap-kit', url: 'https://ap-kit.wyattau.com/' },
        { name: 'billing-kit', url: 'https://billing-kit.wyattau.com/' },
        { name: 'double-entry', url: 'https://double-entry.wyattau.com/' },
        { name: 'formula-lang', url: 'https://formula-lang.wyattau.com/' },
        { name: 'fx-kit', url: 'https://fx-kit.wyattau.com/' },
        { name: 'group-kit', url: 'https://group-kit.wyattau.com/' },
        { name: 'invoice-kit', url: 'https://invoice-kit.wyattau.com/' },
        { name: 'ledger-api', url: 'https://ledger-api.wyattau.com/' },
        { name: 'ledger-kit', url: 'https://ledger-kit.wyattau.com/' },
        { name: 'ledger-pg', url: 'https://ledger-pg.wyattau.com/' },
        { name: 'money', url: 'https://money.wyattau.com/' },
        { name: 'pay-kit', url: 'https://pay-kit.wyattau.com/' },
        { name: 'recon-kit', url: 'https://recon-kit.wyattau.com/' },
        { name: 'report-kit', url: 'https://report-kit.wyattau.com/' },
        { name: 'sales-tax', url: 'https://sales-tax.wyattau.com/' },
        { name: 'sheet-core', url: 'https://sheet-core.wyattau.com/' },
        { name: 'sheet-engine', url: 'https://sheet-engine.wyattau.com/' },
        { name: 'sheet-xlsx', url: 'https://sheet-xlsx.wyattau.com/' },
        { name: 'statement-camt', url: 'https://statement-camt.wyattau.com/' },
        { name: 'statement-ofx', url: 'https://statement-ofx.wyattau.com/' },
        { name: 'vat-mtd', url: 'https://vat-mtd.wyattau.com/' },
        { name: 'vat-return', url: 'https://vat-return.wyattau.com/' },
        { name: 'vat-rules', url: 'https://vat-rules.wyattau.com/' },
      ],
    },
    {
      label: 'Networking',
      sites: [
        { name: 'axum-stack', url: 'https://axum-stack.wyattau.com/' },
        { name: 'breaker', url: 'https://breaker.wyattau.com/' },
        { name: 'comfyui-kit', url: 'https://comfyui-kit.wyattau.com/' },
        { name: 'fetch-kit', url: 'https://fetch-kit.wyattau.com/' },
        { name: 'idempotency-kit', url: 'https://idempotency-kit.wyattau.com/' },
        { name: 'mail-sync-kit', url: 'https://mail-sync-kit.wyattau.com/' },
        { name: 'mailkit', url: 'https://mailkit.wyattau.com/' },
        { name: 'outbox-kit', url: 'https://outbox-kit.wyattau.com/' },
        { name: 'ratelimit', url: 'https://ratelimit.wyattau.com/' },
        { name: 'retry-backoff', url: 'https://retry-backoff.wyattau.com/' },
        { name: 'sieve-kit', url: 'https://sieve-kit.wyattau.com/' },
        { name: 'uds-kit', url: 'https://uds-kit.wyattau.com/' },
        { name: 'uring-http-kit', url: 'https://uring-http-kit.wyattau.com/' },
        { name: 'vane', url: 'https://vane.wyattau.com/' },
        { name: 'webhookkit', url: 'https://webhookkit.wyattau.com/' },
        { name: 'wire-kit', url: 'https://wire-kit.wyattau.com/' },
        { name: 'ws-barbican', url: 'https://ws-barbican.wyattau.com/' },
        { name: 'ws-kit', url: 'https://ws-kit.wyattau.com/' },
      ],
    },
    {
      label: 'Observability',
      sites: [
        { name: 'alertkit', url: 'https://alertkit.wyattau.com/' },
        { name: 'chaos-kit', url: 'https://chaos-kit.wyattau.com/' },
        { name: 'config-kit', url: 'https://config-kit.wyattau.com/' },
        { name: 'envstack', url: 'https://envstack.wyattau.com/' },
        { name: 'feedkit', url: 'https://feedkit.wyattau.com/' },
        { name: 'flag-kit', url: 'https://flag-kit.wyattau.com/' },
        { name: 'graceful', url: 'https://graceful.wyattau.com/' },
        { name: 'graphkit', url: 'https://graphkit.wyattau.com/' },
        { name: 'healthkit', url: 'https://healthkit.wyattau.com/' },
        { name: 'marketdata-kit', url: 'https://marketdata-kit.wyattau.com/' },
        { name: 'metrics-kit', url: 'https://metrics-kit.wyattau.com/' },
        { name: 'ontokit', url: 'https://ontokit.wyattau.com/' },
        { name: 'otel-stack', url: 'https://otel-stack.wyattau.com/' },
        { name: 'otelkit', url: 'https://otelkit.wyattau.com/' },
        { name: 'percentile-kit', url: 'https://percentile-kit.wyattau.com/' },
        { name: 'pid-manager', url: 'https://pid-manager.wyattau.com/' },
        { name: 'telemetry-init', url: 'https://telemetry-init.wyattau.com/' },
        { name: 'worker-kit', url: 'https://worker-kit.wyattau.com/' },
      ],
    },
    {
      label: 'Research',
      sites: [
        { name: 'bizkit', url: 'https://bizkit.wyattau.com/' },
        { name: 'os-core', url: 'https://os-core.wyattau.com/' },
        { name: 'trendkit', url: 'https://trendkit.wyattau.com/' },
      ],
    },
    {
      label: 'UI',
      sites: [
        { name: 'a11y-kit', url: 'https://a11y-kit.wyattau.com/' },
        { name: 'color-kit', url: 'https://color-kit.wyattau.com/' },
        { name: 'font-model', url: 'https://font-model.wyattau.com/' },
        { name: 'font-shape', url: 'https://font-shape.wyattau.com/' },
        { name: 'fresco', url: 'https://fresco.wyattau.com/' },
        { name: 'input-kit', url: 'https://input-kit.wyattau.com/' },
        { name: 'leptos-capital-markers', url: 'https://leptos-capital-markers.wyattau.com/' },
        { name: 'leptos-crypto-ws', url: 'https://leptos-crypto-ws.wyattau.com/' },
        { name: 'leptos-leaflet', url: 'https://leptos-leaflet.wyattau.com/' },
        { name: 'leptos-macro', url: 'https://leptos-macro.wyattau.com/' },
        { name: 'leptos-map-search', url: 'https://leptos-map-search.wyattau.com/' },
        { name: 'leptos-sparkline', url: 'https://leptos-sparkline.wyattau.com/' },
        { name: 'leptos-stale-indicator', url: 'https://leptos-stale-indicator.wyattau.com/' },
        { name: 'plychart', url: 'https://plychart.wyattau.com/' },
        { name: 'polyfont', url: 'https://polyfont.wyattau.com/' },
        { name: 'shroom-theme', url: 'https://shroom-theme.wyattau.com/' },
        { name: 'solid-fx', url: 'https://solid-fx.wyattau.com/' },
        { name: 'theme-egui', url: 'https://theme-egui.wyattau.com/' },
        { name: 'theme-kit', url: 'https://theme-kit.wyattau.com/' },
        { name: 'tui-actions', url: 'https://tui-actions.wyattau.com/' },
        { name: 'ui-text-edit', url: 'https://ui-text-edit.wyattau.com/' },
      ],
    },
  ],
};
