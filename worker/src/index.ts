import {
  addDeprecationHeaders,
  addVersionHeaders,
  handleArxivPapers,
  handleAurora,
  handleAuroraHistory,
  handleBinanceKlines,
  handleCoinGeckoGlobal,
  handleCryptoTicker,
  handleEarthquakes,
  handleEtfPrice,
  handleExchangeRates,
  handleFearGreed,
  handleFred,
  handleGithubTrending,
  handleGuestbookDelete,
  handleGuestbookGet,
  handleGuestbookPost,
  handleHackerNews,
  handleKpIndex,
  handleLlmBenchmarks,
  handleMempool,
  handleMetrics,
  handleProtonFlux,
  handleRestCountries,
  handleSocialSentiment,
  handleSolarCycle,
  handleSpaceLaunches,
  handleStockChart,
  handleStockQuote,
  handleSwpcAlerts,
  handleVersions,
  handleWeather,
  handleWorldBank,
  resolveVersionedRoute,
  scheduledAuroraSnapshot,
} from './handlers';
import { handleCryptoTickerSSE, handleMetricsSSE } from './handlers/sse';
import { clearTraceId, log, setTraceId } from './logger';
import { checkAlerts, metrics, recordResponseTime } from './metrics';
import { checkRateLimit } from './rate-limiter';
import { error, json } from './security';
import type { Env } from './types';

const LATEST_VERSION = 'v1';

export type { Env } from './types';

export default {
  async scheduled(_event: ScheduledController, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(
      scheduledAuroraSnapshot(env).catch((e: unknown) =>
        console.error('aurora cron snapshot failed', e),
      ),
    );
  },

  // biome-ignore lint/complexity/noExcessiveCognitiveComplexity: route dispatch god-function, refactor tracked separately
  async fetch(request: Request, env: Env): Promise<Response> {
    const start = Date.now();
    metrics.requests++;
    const traceId = request.headers.get('cf-ray') || crypto.randomUUID();
    setTraceId(traceId);

    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          'Access-Control-Max-Age': '86400',
        },
      });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      let response: Response;
      let isVersioned = false;
      let apiVersion = LATEST_VERSION;

      const { version, route, isVersioned: versioned } = resolveVersionedRoute(path);
      isVersioned = versioned;
      if (version) apiVersion = version;

      const routePath = isVersioned ? `/api${route}` : path;

      if (routePath === '/api/versions') {
        response = handleVersions();
      } else if (routePath === '/api/health') {
        response = json({ status: 'ok', environment: env.ENVIRONMENT, timestamp: Date.now() });
      } else if (routePath === '/api/weather') {
        response = await handleWeather(request);
      } else if (routePath === '/api/stock-chart') {
        response = await handleStockChart(request);
      } else if (routePath === '/api/crypto-ticker') {
        response = await handleCryptoTicker();
      } else if (routePath === '/api/coingecko-global') {
        response = await handleCoinGeckoGlobal();
      } else if (routePath === '/api/earthquakes') {
        response = await handleEarthquakes();
      } else if (routePath === '/api/fear-greed') {
        response = await handleFearGreed();
      } else if (routePath === '/api/kp-index') {
        response = await handleKpIndex();
      } else if (routePath === '/api/proton-flux') {
        response = await handleProtonFlux();
      } else if (routePath === '/api/solar-cycle') {
        response = await handleSolarCycle();
      } else if (routePath === '/api/swpc-alerts') {
        response = await handleSwpcAlerts();
      } else if (routePath === '/api/aurora-history') {
        response = await handleAuroraHistory(env);
      } else if (routePath === '/api/aurora') {
        response = await handleAurora(request, env);
      } else if (routePath === '/api/space-launches') {
        response = await handleSpaceLaunches();
      } else if (routePath === '/api/mempool') {
        response = await handleMempool();
      } else if (routePath === '/api/binance-klines') {
        response = await handleBinanceKlines(request);
      } else if (routePath === '/api/hacker-news') {
        response = await handleHackerNews();
      } else if (routePath === '/api/github-trending') {
        response = await handleGithubTrending();
      } else if (routePath === '/api/llm-benchmarks') {
        response = await handleLlmBenchmarks(env);
      } else if (routePath === '/api/exchange-rates') {
        response = await handleExchangeRates();
      } else if (routePath === '/api/stock-quote') {
        response = await handleStockQuote(new URL(request.url));
      } else if (routePath === '/api/fred') {
        response = await handleFred();
      } else if (routePath === '/api/social-sentiment') {
        response = await handleSocialSentiment();
      } else if (routePath === '/api/restcountries') {
        const code = new URL(request.url).searchParams.get('code') || '';
        response = await handleRestCountries(code);
      } else if (routePath === '/api/world-bank') {
        response = await handleWorldBank(new URL(request.url));
      } else if (routePath === '/api/etf-price') {
        response = await handleEtfPrice(request);
      } else if (routePath === '/api/arxiv-papers') {
        response = await handleArxivPapers();
      } else if (routePath === '/api/metrics') {
        response = handleMetrics();
      } else if (routePath === '/api/beacon') {
        const ip = request.headers.get('cf-connecting-ip') || 'unknown';
        if (!checkRateLimit(ip, 20, 60_000)) {
          response = error('Rate limited', 429);
        } else if (request.method !== 'POST') {
          response = error('Method not allowed', 405);
        } else {
          let body: {
            kind?: string;
            message?: string;
            path?: string;
            lcp?: number;
            cls?: number;
          } = {};
          try {
            body = await request.json();
          } catch {}
          if (body.kind === 'vitals') {
            // MEAS-03: first-party web vitals (10% of page views). LCP in
            // ms, CLS unitless — logged with values so Observability
            // retains the measurements, not just the beacon kind.
            log('warn', 'client-vitals', {
              lcp: Number(body.lcp ?? 0),
              cls: Number(body.cls ?? 0),
              path: String(body.path ?? '').slice(0, 120),
            });
          } else {
            log('warn', 'client-error', {
              kind: String(body.kind ?? 'unknown').slice(0, 32),
              message: String(body.message ?? '').slice(0, 200),
              path: String(body.path ?? '').slice(0, 120),
            });
          }
          response = new Response(null, { status: 204 });
        }
      } else if (routePath === '/api/guestbook') {
        const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
        if (request.method === 'GET') {
          response = await handleGuestbookGet(request, env);
        } else if (request.method === 'POST') {
          response = await handleGuestbookPost(request, env, ip);
        } else if (request.method === 'DELETE') {
          response = await handleGuestbookDelete(request, env);
        } else {
          response = error('Method not allowed', 405);
        }
      } else if (routePath === '/api/crypto-ticker/stream') {
        response = await handleCryptoTickerSSE(request);

        response = await handleMetricsSSE(request);
      } else {
        response = error('Not found', 404);
      }

      response = addVersionHeaders(response, apiVersion);

      if (!isVersioned && path.startsWith('/api/') && path !== '/api/versions') {
        response = addDeprecationHeaders(response);
      }

      const duration = Date.now() - start;
      recordResponseTime(path, duration);
      response.headers.set('X-Response-Time', `${duration}ms`);
      log('info', 'request', { path, status: response.status, duration, method: request.method });
      clearTraceId();
      return response;
    } catch (e) {
      metrics.errors++;
      checkAlerts();
      log('error', 'unhandled error', { path, error: String(e) });
      clearTraceId();
      return error('Internal server error', 500);
    }
  },
};
