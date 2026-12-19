import type { APIRoute } from 'astro';
import * as v from 'valibot';
import {
  EarthquakeFeatureSchema,
  FearGreedDataSchema,
  HackerNewsStorySchema,
  Kp1mSchema,
  KpIndexSchema,
  LLMBenchmarkModelSchema,
  MempoolDataSchema,
  WeatherDataSchema,
} from '../../lib/schemas';
import {
  fetchCryptoTickers,
  fetchDeribitOptions,
  fetchFundingRates,
  fetchKlines,
  fetchTreasuryYields,
} from '../../lib/upstream';

const allowedOrigins = [
  'https://wyattau.com',
  'https://www.wyattau.com',
  'https://yourusername.github.io',
];

function getAccessControlOrigin(request: Request): string {
  const origin = request.headers.get('origin');
  return allowedOrigins.includes(origin || '') ? origin || '*' : '*';
}

const cache = new Map<string, { data: unknown; expiry: number }>();
const inflight = new Map<string, Promise<unknown>>();

function getCached(key: string): unknown | null {
  const e = cache.get(key);
  if (!e) return null;
  if (Date.now() > e.expiry) return e.data;
  return e.data;
}

function setCache(key: string, data: unknown, ttlMs: number): void {
  cache.set(key, { data, expiry: Date.now() + ttlMs });
}

async function fetchJson(url: string, ep: string, init?: RequestInit): Promise<unknown> {
  const k = `${ep}:${url}`;
  const pending = inflight.get(k);
  if (pending) return pending;
  const p = (async () => {
    const res = await fetch(url, init);
    if (!res.ok) throw new Error(`Upstream ${res.status}`);
    return res.json();
  })();
  inflight.set(k, p);
  try {
    return await p;
  } finally {
    inflight.delete(k);
  }
}

async function safeFetch(url: string, ep: string, init?: RequestInit): Promise<unknown | null> {
  try {
    return await fetchJson(url, ep, init);
  } catch {
    return null;
  }
}

/**
 * Validate upstream data against a valibot schema without blocking the response.
 * Always returns the original data so the response shape is unchanged. On a
 * validation failure a warning is logged so malformed upstream data surfaces
 * in logs while the request still succeeds.
 */
function validateOrPass(
  schema: v.BaseSchema<unknown, unknown, v.BaseIssue<unknown>>,
  data: unknown,
  label: string,
): unknown {
  const result = v.safeParse(schema, data);
  if (result.success) return data;
  const issue = result.issues[0];
  console.warn(`[schema] ${label} validation failed: ${issue?.message ?? 'unknown issue'}`);
  return data;
}

function san(s: string): string {
  return s
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .replace(/\0/g, '')
    .trim();
}

const rlMap = new Map<string, { count: number; resetAt: number }>();
function rlchk(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const e = rlMap.get(ip);
  if (!e || now > e.resetAt) {
    rlMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (e.count >= limit) return false;
  e.count++;
  return true;
}

export const OPTIONS: APIRoute = ({ request }) => {
  const allowedOrigin = getAccessControlOrigin(request);
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': allowedOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    },
  });
};

export const prerender = false;

interface KVLike {
  list(opts?: { limit?: number }): Promise<{ keys: Array<{ name: string }> }>;
  get(key: string, type?: 'json' | 'text'): Promise<unknown>;
  put(key: string, value: string): Promise<void>;
  delete(key: string): Promise<void>;
}

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: legacy route god-function, refactor tracked as HYD-scale work
export const GET: APIRoute = async (ctx) => {
  const startTime = Date.now();
  const { url } = ctx;
  const kv = (ctx.locals as { runtime?: { env?: Record<string, unknown> } } | undefined)?.runtime
    ?.env?.GUESTBOOK as KVLike | undefined;
  const path = url.pathname.replace(/^\/api\//, '');
  const origin = getAccessControlOrigin(ctx.request);

  if (path === 'health')
    return new Response(JSON.stringify({ status: 'ok', timestamp: Date.now() }), {
      headers: { 'Content-Type': 'application/json' },
    });

  if (path === 'crypto-ticker') {
    return withEdgeCache(url, async () => {
      const c = getCached('ct');
      if (c) return J(c);
      // Multi-tier: OKX → Bybit → stale cache. Binance and CoinGecko are
      // geo-blocked (403) from Cloudflare edge egress.
      const result = await fetchCryptoTickers();
      if (result) {
        const data = result.tickers.map((t) => ({
          symbol: t.symbol,
          lastPrice: t.price.toString(),
          price: t.price,
          priceChange: t.change.toString(),
          priceChangePercent: t.changePct.toFixed(2),
          volume: t.volume.toString(),
          quoteVolume: '0',
          highPrice: '0',
          lowPrice: '0',
        }));
        setCache('ct', data, 10000);
        return J(data, 200, origin, 'public, max-age=10, s-maxage=15, stale-while-revalidate=30');
      }
      return J(getCached('ct') || { error: 'unavailable' });
    });
  }
  if (path === 'fear-greed') {
    const c = getCached('fg');
    if (c) return J(c);
    const d = await safeFetch('https://api.alternative.me/fng/', 'fg');
    if (d) {
      const validated = validateOrPass(
        v.object({ data: v.array(FearGreedDataSchema) }),
        d,
        'fear-greed',
      );
      setCache('fg', validated, 300000);
      return J(validated);
    }
    return J(getCached('fg') || { error: 'unavailable' });
  }
  if (path === 'hacker-news') {
    const c = getCached('hn');
    if (c) return J(c);
    const ids = (await fetchJson(
      'https://hacker-news.firebaseio.com/v0/topstories.json',
      'hn-top',
    )) as number[];
    const stories: unknown[] = [];
    for (let i = 0; i < Math.min(ids.length, 30); i += 10) {
      const batch = ids.slice(i, i + 10);
      const results = await Promise.allSettled(
        batch.map((id) =>
          fetchJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, `hn-${id}`),
        ),
      );
      for (const x of results) {
        if (x.status === 'fulfilled') {
          const v = x.value as Record<string, unknown>;
          stories.push({
            id: v.id,
            title: v.title,
            url: v.url,
            score: v.score,
            author: v.by,
            time: v.time,
            comments: v.descendants || 0,
          });
        }
      }
    }
    setCache('hn', validateOrPass(v.array(HackerNewsStorySchema), stories, 'hacker-news'), 300000);
    return J(getCached('hn'));
  }
  if (path === 'earthquakes') {
    const c = getCached('eq');
    if (c) return J(c);
    const d = await safeFetch(
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_day.geojson',
      'eq',
    );
    if (d) {
      const validated = validateOrPass(
        v.object({ features: v.array(EarthquakeFeatureSchema) }),
        d,
        'earthquakes',
      );
      setCache('eq', validated, 300000);
      return J(validated);
    }
    return J(getCached('eq') || { error: 'unavailable' });
  }
  // Space/weather endpoints implemented in the standalone worker —
  // same-origin proxy so agent clients need only wyattau.com.
  const WORKER_ROUTES = [
    'swpc-alerts',
    'solar-cycle',
    'proton-flux',
    'aurora',
    'aurora-history',
    'metrics',
    'beacon',
    'arxiv-papers',
  ];
  if (WORKER_ROUTES.includes(path)) {
    const upstream = `https://hydrated-worker.wyatt-au.workers.dev/api/${path}${url.search}`;
    const isPost = ctx.request.method === 'POST';
    const res = await fetch(upstream, {
      method: isPost ? 'POST' : 'GET',
      headers: { Accept: 'application/json' },
      body: isPost ? ctx.request.body : undefined,
    });
    const body = await res.text();
    return new Response(body, {
      status: res.status,
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=300',
        'Access-Control-Allow-Origin': origin || '*',
      },
    });
  }

  if (path === 'kp-index') {
    return withEdgeCache(url, async () => {
      const c = getCached('kp');
      if (c) return J(c);
      const d = await safeFetch(
        'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
        'kp',
      );
      if (d) {
        const validated = validateOrPass(v.array(KpIndexSchema), d, 'kp-index');
        setCache('kp', validated, 600000);
        return J(
          validated,
          200,
          origin,
          'public, max-age=300, s-maxage=600, stale-while-revalidate=3600',
        );
      }
      return J(getCached('kp') || { error: 'unavailable' });
    });
  }
  if (path === 'xrays') {
    // GOES primary X-ray flux (1-day, 1-min cadence) — proxied so the
    // client never hits NOAA directly (edge-cached, theme-safe CORS).
    return withEdgeCache(url, async () => {
      const c = getCached('xrays');
      if (c) return J(c);
      // Harden: NOAA intermittently serves non-JSON (HTML errors) or
      // object payloads — any throw here used to escape as a 500.
      try {
        const res = await fetch(
          'https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json',
          {
            signal: AbortSignal.timeout(8000),
          },
        );
        if (!res.ok) return J(getCached('xrays') || { error: 'unavailable' }, 200, origin);
        const raw = (await res.json()) as Array<{
          energy?: string;
          time_tag?: string;
          flux?: number;
        }>;
        const d = (Array.isArray(raw) ? raw : [])
          .filter((p) => p.energy === '0.1-0.8nm')
          .map((p) => ({ time_tag: p.time_tag, flux: p.flux }));
        setCache('xrays', d, 300000);
        return J(d, 200, origin, 'public, max-age=300, s-maxage=600, stale-while-revalidate=1800');
      } catch {
        return J(getCached('xrays') || { error: 'unavailable' }, 200, origin);
      }
    });
  }
  if (path === 'swpc-forecast') {
    // NOAA 3-day forecast text product (updated ~daily) — proxied text.
    return withEdgeCache(url, async () => {
      const c = getCached('swfc');
      if (c) return J(c);
      try {
        const res = await fetch('https://services.swpc.noaa.gov/text/3-day-forecast.txt', {
          signal: AbortSignal.timeout(8000),
        });
        if (!res.ok) return J(getCached('swfc') || { error: 'unavailable' }, 200, origin);
        const text = await res.text();
        const out = { text, fetchedAt: new Date().toISOString() };
        setCache('swfc', out, 1800000);
        return J(
          out,
          200,
          origin,
          'public, max-age=1800, s-maxage=3600, stale-while-revalidate=86400',
        );
      } catch {
        return J(getCached('swfc') || { error: 'unavailable' }, 200, origin);
      }
    });
  }
  if (path === 'kp-1m') {
    return withEdgeCache(url, async () => {
      // 1-minute planetary Kp (NOAA's only remaining high-cadence geomagnetic
      // feed after the solar-wind plasma/mag family retirement). Payload is
      // bounded server-side: current reading + last 24h at 5-min resolution.
      const c = getCached('kp1m');
      if (c) return J(c);
      const d = await safeFetch(
        'https://services.swpc.noaa.gov/json/planetary_k_index_1m.json',
        'kp1m',
      );
      if (d) {
        const validated = validateOrPass(v.array(Kp1mSchema), d, 'kp-1m');
        const rows = Array.isArray(validated) ? validated : [];
        const series = rows
          .filter((_r, i) => i % 5 === 0)
          .slice(-288)
          .map((r) => ({ t: r.time_tag, kp: r.estimated_kp, idx: r.kp_index }));
        const out = { current: rows[rows.length - 1] ?? null, series };
        setCache('kp1m', out, 120000);
        return J(out, 200, origin, 'public, max-age=60, s-maxage=120, stale-while-revalidate=600');
      }
      return J(getCached('kp1m') || { error: 'unavailable' });
    });
  }
  if (path === 'space-launches') {
    const c = getCached('sl');
    if (c) return J(c);
    // LL2 anonymous tier is IP-limited (15/h) — Pages Function egress IPs are
    // shared, so a free LL2_API_KEY secret is required for reliable access.
    const runtime = (ctx.locals as { runtime?: { env?: Record<string, string> } }).runtime;
    const ll2Key = runtime?.env?.LL2_API_KEY;
    const headers: Record<string, string> = ll2Key ? { Authorization: `Token ${ll2Key}` } : {};
    const d = await safeFetch(
      'https://ll.thespacedevs.com/2.2.0/launch/upcoming/?limit=4&mode=list&hide_recent_previous=true',
      'sl',
      { headers },
    );
    if (d) {
      const results = ((d as { results?: Array<Record<string, unknown>> }).results ?? []).map(
        (l) => ({
          name: l.name,
          net: l.net,
          status: l.status,
          launch_service_provider: l.launch_service_provider,
          rocket: l.rocket,
          pad: l.pad,
        }),
      );
      setCache('sl', results, 21600000);
      return J(results);
    }
    return J(getCached('sl') || { error: 'unavailable' });
  }
  if (path === 'mempool') {
    const c = getCached('mp');
    if (c) return J(c);
    const f = await safeFetch('https://mempool.space/api/v1/fees/recommended', 'mpf');
    const s = await safeFetch('https://mempool.space/api/mempool', 'mps');
    if (f && s) {
      const validated = validateOrPass(
        v.object({ fees: MempoolDataSchema, mempool: v.record(v.string(), v.number()) }),
        { fees: f, mempool: s },
        'mempool',
      );
      setCache('mp', validated, 60000);
      return J(validated);
    }
    return J(getCached('mp') || { error: 'unavailable' });
  }
  if (path === 'coingecko-global') {
    const c = getCached('cg');
    if (c) return J(c);
    // CoinGecko blocked from CF edge. Use OKX as fallback.
    try {
      const okxRes = await fetch(
        'https://www.okx.com/api/v5/public/instruments?instType=SPOT&instState=live',
        {
          signal: AbortSignal.timeout(5000),
        },
      );
      if (okxRes.ok) {
        const okxData = await okxRes.json();
        const usdtPairs = (okxData?.data || []).filter((p: Record<string, string>) =>
          p.instId?.endsWith('-USDT'),
        );
        const result = {
          data: {
            active_cryptocurrencies: usdtPairs.length,
            markets: 0,
            total_market_cap: { usd: 0 },
            total_volume: { usd: 0 },
            market_cap_percentage: { btc: 0, eth: 0 },
          },
        };
        setCache('cg', result, 300000);
        return J(result);
      }
    } catch {
      // fall through
    }
    return J(getCached('cg') || { error: 'unavailable' });
  }
  if (path === 'exchange-rates') {
    const c = getCached('er');
    if (c) return J(c);
    const d = await safeFetch('https://api.exchangerate-api.com/v4/latest/USD', 'er');
    if (d) {
      setCache('er', d, 3600000);
      return J(d);
    }
    return J(getCached('er') || { error: 'unavailable' });
  }
  if (path === 'llm-benchmarks') {
    const c = getCached('llm');
    if (c) return J(c);
    const d = await safeFetch(
      'https://raw.githubusercontent.com/mlabonne/llm-leaderboard/main/data/llm_leaderboard.json',
      'llm',
    );
    if (d) {
      const validated = validateOrPass(v.array(LLMBenchmarkModelSchema), d, 'llm-benchmarks');
      setCache('llm', validated, 21600000);
      return J(validated);
    }
    return J(getCached('llm') || { error: 'unavailable' });
  }
  if (path === 'github-trending') {
    const c = getCached('gh');
    if (c) return J(c);
    const d = await safeFetch(
      'https://api.github.com/search/repositories?q=stars:>1000&sort=stars&order=desc&per_page=25',
      'gh',
      { headers: { 'User-Agent': 'hydrated/1.0' } },
    );
    if (d) {
      setCache('gh', d, 1800000);
      return J(d);
    }
    return J(getCached('gh') || { error: 'unavailable' });
  }
  if (path === 'binance-klines') {
    const sym = url.searchParams.get('symbol') || 'BTCUSDT';
    const iv = url.searchParams.get('interval') || '1d';
    const lm = Number.parseInt(url.searchParams.get('limit') || '100', 10);
    const ck = `kl:${sym}:${iv}:${lm}`;
    const c = getCached(ck);
    if (c) return J(c);
    // Multi-tier: OKX → Kraken → Yahoo. Binance is geo-blocked (403).
    const result = await fetchKlines(sym, iv, lm);
    if (result) {
      setCache(ck, result.candles, 300000);
      return J(result.candles);
    }
    return J(getCached(ck) || { error: 'unavailable' });
  }
  if (path === 'binance-futures') {
    const c = getCached('bf');
    if (c) return J(c);
    // Binance futures blocked from CF. Use Bybit.
    try {
      const bybitRes = await fetch('https://api.bybit.com/v5/market/tickers?category=linear', {
        signal: AbortSignal.timeout(8000),
      });
      if (bybitRes.ok) {
        const d = await bybitRes.json();
        const list = (d?.result?.list || []).filter((t: Record<string, string>) =>
          t.symbol?.endsWith('USDT'),
        );
        const result = list.map((t: Record<string, string>) => ({
          symbol: t.symbol,
          fundingRate: t.fundingRate || '0',
          openInterest: t.openInterest || '0',
          volume24h: t.volume24h || '0',
          turnover24h: t.turnover24h || '0',
          lastPrice: t.lastPrice || '0',
        }));
        setCache('bf', result, 60000);
        return J(result);
      }
    } catch {
      // fall through
    }
    return J(getCached('bf') || { error: 'unavailable' });
  }

  if (path === 'stock-chart') {
    return withEdgeCache(url, async () => {
      const sym = url.searchParams.get('symbol');
      const rng = url.searchParams.get('range') || '1d';
      const iv = url.searchParams.get('interval') || '5m';
      if (!sym) return E('symbol required');
      const ck = `st:${sym}:${rng}:${iv}`;
      const c = getCached(ck);
      if (c) return J(c);
      try {
        const chartRes = await fetch(
          `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=${rng}&interval=${iv}`,
          { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(8000) },
        );
        if (!chartRes.ok) throw new Error(`Yahoo ${chartRes.status}`);
        const d = await chartRes.json();
        setCache(ck, d, 300000);
        return J(
          d,
          200,
          origin,
          'public, max-age=300, s-maxage=1800, stale-while-revalidate=86400',
        );
      } catch {
        return J(getCached(ck) || { error: 'unavailable' });
      }
    });
  }

  if (path === 'stock-quote') {
    const symbols = url.searchParams.get('symbols') || '';
    const ck = `sq:${symbols}`;
    const c = getCached(ck);
    if (c) return J(c);
    // Yahoo v7 quote API is blocked. Use v8 chart endpoint per-symbol.
    const symList = symbols
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const results: Array<{
      symbol: string;
      price: number;
      change: number;
      changePct: number;
      name: string;
    }> = [];
    for (const sym of symList) {
      try {
        const chartRes = await fetch(
          `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(sym)}?range=2d&interval=1d`,
          { headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(5000) },
        );
        if (!chartRes.ok) continue;
        const d = await chartRes.json();
        const r = d?.chart?.result?.[0];
        if (!r) continue;
        const meta = r.meta || {};
        const price = meta.regularMarketPrice || 0;
        const prev = meta.chartPreviousClose || meta.previousClose || price;
        const change = price - prev;
        const changePct = prev > 0 ? (change / prev) * 100 : 0;
        results.push({
          symbol: sym,
          price,
          change,
          changePct,
          name: meta.shortName || meta.longName || sym,
        });
      } catch {
        // skip this symbol
      }
    }
    if (results.length > 0) {
      setCache(ck, results, 60000);
      return J(results);
    }
    return J(getCached(ck) || { error: 'unavailable' });
  }
  if (path === 'restcountries') {
    const code = url.searchParams.get('code') || '';
    const ck = `rc:${code}`;
    const c = getCached(ck);
    if (c) return J(c);
    // restcountries.com is deprecated. Use World Bank countries API instead.
    try {
      const res = await fetch(
        `https://api.worldbank.org/v2/country/${encodeURIComponent(code)}?format=json`,
        { signal: AbortSignal.timeout(8000) },
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const d = await res.json();
      if (Array.isArray(d) && d[1]?.[0]) {
        const country = d[1][0];
        const data = {
          name: { common: country.name },
          population: null as number | null,
          area: null as number | null,
          region: country.region?.value || '',
          subregion: country.adminregion?.value || '',
          capital: [country.capitalCity] as string[],
          capitalInfo: { latlng: [country.latitude, country.longitude] },
          incomeLevel: country.incomeLevel?.value || '',
          languages: {} as Record<string, string>,
          currencies: {} as Record<string, { name: string; symbol: string }>,
        };
        setCache(ck, data, 86400000);
        return J(data);
      }
      throw new Error('not found');
    } catch {
      return J(getCached(ck) || { error: 'unavailable' });
    }
  }

  if (path === 'world-bank') {
    const country = url.searchParams.get('country') || '';
    const indicators = url.searchParams.get('indicators') || 'SP.POP.TOTL,NY.GDP.MKTP.CD';
    const ck = `wb:${country}:${indicators}`;
    const c = getCached(ck);
    if (c) return J(c);
    const indList = indicators.split(',').filter(Boolean);
    // Fetch all indicators IN PARALLEL instead of sequential loop.
    const entries = await Promise.all(
      indList.map(async (ind) => {
        try {
          const res = await fetch(
            `https://api.worldbank.org/v2/country/${encodeURIComponent(country)}/indicator/${encodeURIComponent(ind)}?format=json&date=2018:2024&per_page=10`,
            { signal: AbortSignal.timeout(5000) },
          );
          if (!res.ok) return [ind, null] as const;
          const d = await res.json();
          if (Array.isArray(d) && d[1]) {
            const valid = d[1].find((item: { value: number | null }) => item.value !== null);
            return [ind, valid ? valid.value : null] as const;
          }
          return [ind, null] as const;
        } catch {
          return [ind, null] as const;
        }
      }),
    );
    const result: Record<string, number | null> = Object.fromEntries(entries);
    setCache(ck, result, 86400000);
    return J(result);
  }

  if (path === 'weather') {
    const lat = url.searchParams.get('lat');
    const lon = url.searchParams.get('lon');
    if (!lat || !lon) return E('lat and lon required');
    const ck = `wx:${lat}:${lon}`;
    const c = getCached(ck);
    if (c) return J(c);
    const d = await safeFetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto&forecast_days=7`,
      'wx',
    );
    if (d) {
      const validated = validateOrPass(WeatherDataSchema, d, 'weather');
      setCache(ck, validated, 300000);
      return J(validated);
    }
    return J(getCached(ck) || { error: 'unavailable' });
  }
  if (path === 'fred-sparklines') {
    const c = getCached('fred-spark');
    if (c) return J(c);
    const series: Array<{ code: string; label: string }> = [
      { code: 'CPIAUCSL', label: 'CPI' },
      { code: 'UNRATE', label: 'UNEMP' },
      { code: 'FEDFUNDS', label: 'FED' },
      { code: 'M2SL', label: 'M2' },
      { code: 'T10Y2Y', label: '10Y-2Y' },
      { code: 'ICSA', label: 'CLAIMS' },
      { code: 'UMCSENT', label: 'SENT' },
      { code: 'INDPRO', label: 'IND' },
    ];
    const results = await Promise.all(
      series.map(async (s) => {
        try {
          const res = await fetch(
            `https://fred.stlouisfed.org/graph/fredgraph.csv?id=${s.code}&limit=30`,
            { signal: AbortSignal.timeout(5000) },
          );
          if (!res.ok) throw new Error('fail');
          const csv = await res.text();
          const lines = csv.trim().split('\n').slice(1); // skip header
          const values = lines
            .slice(-30)
            .map((line: string) => {
              const parts = line.split(',');
              return parts.length >= 2 ? Number.parseFloat(parts[1]) : Number.NaN;
            })
            .filter((v: number) => !Number.isNaN(v));
          return { code: s.code, label: s.label, values };
        } catch {
          return { code: s.code, label: s.label, values: [] };
        }
      }),
    );
    const valid = results.filter((s) => s.values.length > 0);
    if (valid.length > 0) {
      setCache('fred-spark', valid, 3600000);
      return J(valid);
    }
    return J(getCached('fred-spark') || { error: 'unavailable' });
  }

  if (path === 'metrics') return J({ status: 'ok', timestamp: Date.now() });
  if (path === 'guestbook') {
    const limit = Math.min(Number.parseInt(url.searchParams.get('limit') || '20'), 50);
    const offset = Number.parseInt(url.searchParams.get('offset') || '0');
    const cacheKey = `gb_${limit}_${offset}`;
    const c = getCached(cacheKey);
    if (c) return J(c);
    // When Cloudflare KV binding is configured, read real entries.
    if (kv) {
      try {
        const list = await kv.list({ limit: 200 });
        const entries = await Promise.all(
          list.keys.map(async (key: { name: string }) => {
            const val = await kv.get(key.name, 'json');
            return val;
          }),
        );
        const valid = entries
          .filter((entry): entry is { created_at?: string } => Boolean(entry))
          .sort((a: { created_at?: string }, b: { created_at?: string }) => {
            const da = new Date(a.created_at || 0).getTime();
            const db = new Date(b.created_at || 0).getTime();
            return db - da;
          });
        const total = valid.length;
        const paged = valid.slice(offset, offset + limit);
        const result = { entries: paged, total, has_more: offset + limit < total };
        setCache(cacheKey, result, 5000); // 5 second cache
        return J(result);
      } catch {
        // KV read failed; fall through to sample data.
      }
    }
    return J({
      entries: [
        {
          id: '1',
          name: 'Visitor',
          message: 'Great site!',
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: '2',
          name: 'Dev',
          message: 'Love the WASM widgets.',
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
      ],
      total: 2,
      has_more: false,
    });
  }

  // --- Quant Dashboard Endpoints ---

  if (path === 'deribit-options') {
    const c = getCached('deribit');
    if (c) return J(c);
    const currency = url.searchParams.get('currency') || 'BTC';
    // Try Deribit (may rate-limit 429 per-IP — CF edge IPs are commonly
    // blocked). Keep the last-good payload in a stale slot and serve it
    // with a stale marker when upstream fails, so the showcase widget
    // degrades to slightly-old data instead of an error state.
    const result = await fetchDeribitOptions(currency);
    if (result) {
      setCache('deribit', result.options, 600000);
      setCache('deribit-stale', result.options, 86400000);
      return J(result.options);
    }
    const stale = getCached('deribit-stale');
    if (stale) return J(stale);
    // No last-good data: cache the unavailable marker briefly so each
    // visitor doesn't re-trigger an upstream fetch during the outage.
    setCache('deribit-err', { error: 'unavailable' }, 60000);
    return J(getCached('deribit-err') || { error: 'unavailable' });
  }

  if (path === 'treasury-yields') {
    const c = getCached('yields');
    if (c) return J(c);
    // FRED works from CF edge. Fallback: US Treasury direct CSV.
    const result = await fetchTreasuryYields();
    if (result) {
      setCache('yields', result.yields, 3600000);
      return J(result.yields);
    }
    return J(getCached('yields') || { error: 'unavailable' });
  }

  if (path === 'funding-rates') {
    const c = getCached('funding');
    if (c) return J(c);
    // Multi-tier: Bybit → OKX. Binance futures is geo-blocked (403).
    const result = await fetchFundingRates();
    if (result) {
      setCache('funding', result.rates, 60000);
      return J(result.rates);
    }
    return J(getCached('funding') || { error: 'unavailable' });
  }

  auditLog('GET', path, 404, Date.now() - startTime);
  return E('Not found', 404, origin);
};

// biome-ignore lint/complexity/noExcessiveCognitiveComplexity: legacy route god-function, refactor tracked as HYD-scale work
export const POST: APIRoute = async ({ request, locals }) => {
  const startTime = Date.now();
  const path = request.url.replace(/^.*\/api\//, '');
  if (path === 'beacon') {
    // client crash telemetry: forward to the worker (it owns beacon storage)
    const upstream = 'https://hydrated-worker.wyatt-au.workers.dev/api/beacon';
    const res = await fetch(upstream, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: await request.text(),
    });
    return new Response(null, { status: res.status });
  }
  if (path === 'guestbook') {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!rlchk(ip, 5, 600000)) return E('Rate limit exceeded', 429);
    let body: { name?: string; message?: string; website?: string };
    try {
      body = (await request.json()) as { name?: string; message?: string; website?: string };
    } catch {
      return E('Invalid JSON');
    }
    if (body.website) return J({ success: true });
    if (!body.name || !body.message) return E('name and message required');
    if (body.name.length > 50 || body.message.length > 500) return E('Input too long');
    const entry = {
      id: crypto.randomUUID(),
      name: san(body.name),
      message: san(body.message),
      created: Date.now(),
    };
    return J({ success: true, entry }, 201);
  }
  if (path === 'contact') {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    if (!rlchk(ip, 3, 600000)) return E('Rate limit exceeded', 429);
    let body: { name?: string; email?: string; message?: string; website?: string };
    try {
      body = (await request.json()) as {
        name?: string;
        email?: string;
        message?: string;
        website?: string;
      };
    } catch {
      return E('Invalid JSON');
    }
    if (body.website) return J({ success: true });
    if (!body.name || !body.email || !body.message) return E('name, email and message required');
    if (body.name.length > 100 || body.email.length > 200 || body.message.length > 2000) {
      return E('Input too long');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email.trim())) return E('Invalid email');
    const brevoKey = (locals as { runtime?: { env?: Record<string, unknown> } } | undefined)
      ?.runtime?.env?.BREVO_API_KEY as string | undefined;
    if (!brevoKey) {
      auditLog('POST', 'contact', 503, Date.now() - startTime);
      return E('Email service unavailable', 503);
    }
    const result = await sendContactEmail(
      { name: body.name, email: body.email.trim(), message: body.message },
      brevoKey,
    );
    auditLog('POST', 'contact', result.ok ? 200 : 502, Date.now() - startTime);
    if (!result.ok) return E('Email send failed, please try again later', 502);
    return J({ success: true, messageId: result.messageId });
  }
  auditLog('POST', path, 404, Date.now() - startTime);
  return E('Not found', 404);
};

/**
 * POST /api/contact: send the contact form as email via Brevo. Sender is the
 * domain-verified wyatt@wyattau.com; replyTo is the visitor so replies thread.
 * Guarded like the guestbook: per-IP rate limit, honeypot ("website"), length
 * caps, and sanitisation. Key lives in the Pages project secret BREVO_API_KEY.
 */
async function sendContactEmail(
  body: { name: string; email: string; message: string },
  brevoKey: string,
): Promise<{ ok: boolean; status: number; messageId?: string }> {
  const name = san(body.name);
  const email = san(body.email);
  const message = san(body.message);
  const subject = `Contact from ${name.replace(/[\r\n]+/g, ' ')}`.slice(0, 120);
  const payload = {
    sender: { name: 'wyattau.com contact form', email: 'wyatt@wyattau.com' },
    to: [{ email: 'wyatt@wyattau.com' }],
    replyTo: { email, name },
    subject,
    textContent: `From: ${name} <${email}>\n\n${message}\n\n---\nSent from wyattau.com contact form`,
    tags: ['contact-form'],
  };
  try {
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': brevoKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) return { ok: false, status: res.status };
    const data = (await res.json().catch(() => ({}))) as { messageId?: string };
    return { ok: true, status: res.status, messageId: data.messageId };
  } catch {
    return { ok: false, status: 0 };
  }
}

function auditLog(_method: string, _path: string, _status: number, _durationMs: number) {
  if (typeof console !== 'undefined') {
  }
}

/**
 * Edge cache for polled GET routes: Cloudflare does not cache JSON by
 * default (cf-cache-status: DYNAMIC), so the function uses the Cache
 * API directly. Cache key is origin-less (shared across all visitors).
 * Only responses carrying s-maxage are stored.
 */
async function withEdgeCache(key: URL, compute: () => Promise<Response>): Promise<Response> {
  const ckey = new Request(key.toString(), { method: 'GET' });
  try {
    const hit = await edgeCache().match(ckey);
    if (hit) {
      const r = new Response(hit.body, hit);
      r.headers.set('X-Edge-Cache', 'HIT');
      return r;
    }
  } catch {
    /* cache unavailable: fall through to compute */
  }
  const res = await compute();
  const cc = res.headers.get('Cache-Control') || '';
  if (res.status === 200 && cc.includes('s-maxage')) {
    try {
      await edgeCache().put(ckey, res.clone());
      res.headers.set('X-Edge-Cache', 'MISS');
    } catch {
      /* put failures are non-fatal */
    }
  }
  return res;
}

function edgeCache(): Cache {
  return (caches as unknown as { default: Cache }).default;
}
function J(data: unknown, status = 200, origin?: string | null, cache?: string): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Version': '1.0',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains; preload',
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Access-Control-Allow-Origin': origin || '*',
      'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      ...(cache ? { 'Cache-Control': cache } : {}),
    },
  });
}

function E(message: string, status = 400, origin?: string | null): Response {
  return J({ error: message }, status, origin);
}
