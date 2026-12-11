import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { setChartMetaState } from '../../../lib/chart-meta';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-09: Fama-French 3-factor exposure of the active ETF.
// Factors come from the published /data/ff-factors.json asset (daily FF
// factors, decimal returns); the ETF tape comes from the stock-chart API.
// The regression itself runs in the shared WASM (quant_factor_regression).

interface FFDay {
  d: number;
  mkt: number;
  smb: number;
  hml: number;
  rf: number;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: {
        quote?: Array<{ close: Array<number | null> }>;
      };
    }>;
  };
  error?: unknown;
}

interface FactorResult {
  alpha: number;
  betas: number[];
  r_squared: number;
  adj_r_squared: number;
  f_statistic: number;
  t_stats: number[];
}

const FACTOR_NAMES = ['Market', 'Size (SMB)', 'Value (HML)'];

function ymd(ms: number): number {
  const dt = new Date(ms);
  return dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
}

export default function EtfFactorExposure() {
  const [result, setResult] = createSignal<FactorResult | null>(null);
  const [nObs, setNObs] = createSignal(0);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let wasmMod: any = null;

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [chartRes, ffRes] = await Promise.all([
        fetch(`${apiBase()}/api/stock-chart?symbol=${activeTicker()}&range=2y&interval=1d`),
        fetch('/data/ff-factors.json'),
      ]);
      if (!chartRes.ok) throw new Error(`API ${chartRes.status}`);
      if (!ffRes.ok) throw new Error('factors unavailable');
      const chart: ChartResponse = await chartRes.json();
      const ff: { data: { days: FFDay[] } } = await ffRes.json();
      const res = chart.chart?.result?.[0];
      const quote = res?.indicators?.quote?.[0];
      const timestamps = res?.timestamp ?? [];
      const closes = quote?.close ?? [];
      const byDate = new Map<number, FFDay>();
      for (const day of ff.data.days) byDate.set(day.d, day);

      // build aligned observations: ETF return minus rf, with the 3 factors
      const ys: number[] = [];
      const factors: FFDay[] = [];
      let prev: { d: number; px: number } | null = null;
      for (let i = 0; i < closes.length; i++) {
        const px = closes[i];
        const ts = timestamps[i];
        if (px == null || ts == null) continue;
        if (prev) {
          const d = ymd(ts * 1000);
          const day = byDate.get(d);
          if (day) {
            const ret = px / prev.px - 1;
            ys.push(ret - day.rf);
            factors.push(day);
          }
        }
        prev = { d: ts, px };
      }
      if (ys.length < 30) throw new Error('insufficient aligned window');

      // x is factor-major: [mkt.., smb.., hml..] each of length n
      const n = ys.length;
      const x = new Float64Array(n * 3);
      for (let j = 0; j < n; j++) {
        x[j] = factors[j].mkt;
        x[n + j] = factors[j].smb;
        x[2 * n + j] = factors[j].hml;
      }

      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      const out = wasmMod.quant_factor_regression(Float64Array.from(ys), x, 3, n);
      setResult(JSON.parse(out));
      setNObs(n);
      setChartMetaState('etf-factor-exposure', { freshAt: Date.now(), error: null });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'factor regression failed';
      setChartMetaState('etf-factor-exposure', { error: msg });
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);
  createEffect(() => {
    activeTicker();
    void loadData();
  });

  const pct = (v: number) => `${(v * 100).toFixed(2)}%`;

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Factor exposure unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && result()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading factor exposure...
            </p>
          }
        >
          {(() => {
            const r = result()!;
            return (
              <>
                <table class="w-full text-sm" style="border-collapse: collapse;">
                  <thead>
                    <tr style="color: var(--text-secondary); text-align: left;">
                      <th class="py-1">Factor</th>
                      <th class="py-1">Beta</th>
                      <th class="py-1">t-stat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {FACTOR_NAMES.map((name, i) => (
                      <tr style="border-top: 1px solid var(--border);">
                        <td class="py-1">{name}</td>
                        <td class="py-1 font-mono">{r.betas[i]?.toFixed(3)}</td>
                        <td class="py-1 font-mono">{r.t_stats[i + 1]?.toFixed(2)}</td>
                      </tr>
                    ))}
                    <tr style="border-top: 1px solid var(--border);">
                      <td class="py-1">Alpha (daily)</td>
                      <td class="py-1 font-mono">{pct(r.alpha)}</td>
                      <td class="py-1 font-mono">{r.t_stats[0]?.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
                <p class="code-text mt-3" style="color: var(--text-secondary);">
                  R² {r.r_squared.toFixed(3)} · adj R² {r.adj_r_squared.toFixed(3)} · F{' '}
                  {r.f_statistic.toFixed(1)} · n {nObs()}
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
