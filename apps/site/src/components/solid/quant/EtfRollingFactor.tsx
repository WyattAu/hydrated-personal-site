import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-13: rolling factor betas (heatmap strips). Same alignment as W-09;
// the rolling OLS runs in the shared WASM (quant_rolling_factor).
// Output: { series: [{betas: [mkt, smb, hml]}], n_points, window, step }.

interface FFDay {
  d: number;
  mkt: number;
  smb: number;
  hml: number;
  rf: number;
}

interface RollingResult {
  series: Array<{ betas: number[] }>;
  n_points: number;
  window: number;
  step: number;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

const FACTORS = ['Market', 'Size', 'Value'];
const WINDOW = 60;
const STEP = 5;
const CELLS = 48;

function ymd(ms: number): number {
  const dt = new Date(ms);
  return dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
}

export default function EtfRollingFactor() {
  const [data, setData] = createSignal<RollingResult | null>(null);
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

      const ys: number[] = [];
      const factors: FFDay[] = [];
      let prev: { px: number } | null = null;
      for (let i = 0; i < closes.length; i++) {
        const px = closes[i];
        const ts = timestamps[i];
        if (px == null || ts == null) continue;
        if (prev) {
          const day = byDate.get(ymd(ts * 1000));
          if (day) {
            ys.push(px / prev.px - 1 - day.rf);
            factors.push(day);
          }
        }
        prev = { px };
      }
      if (ys.length < WINDOW + STEP) throw new Error('insufficient aligned window');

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
      const out = wasmMod.quant_rolling_factor(Float64Array.from(ys), x, 3, WINDOW, STEP);
      setData(JSON.parse(out));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'rolling factor failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);
  createEffect(() => {
    activeTicker();
    void loadData();
  });

  // scale: max |beta| across the displayed slice for color intensity
  const slice = (r: RollingResult) => r.series.slice(-CELLS);
  const maxAbs = (r: RollingResult) => {
    let m = 0;
    for (const w of slice(r)) for (const b of w.betas) m = Math.max(m, Math.abs(b));
    return m || 1;
  };

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Rolling factor unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && data()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading rolling betas...
            </p>
          }
        >
          {(() => {
            const r = data()!;
            const scale = maxAbs(r);
            const wins = slice(r);
            return (
              <>
                {FACTORS.map((name, fi) => (
                  <div class="mb-2 flex items-center gap-2">
                    <span
                      class="code-text"
                      style="color: var(--text-secondary); width: 4.5rem; display: inline-block;"
                    >
                      {name}
                    </span>
                    <div style="display: flex; gap: 1px;">
                      {wins.map((w) => {
                        const b = w.betas[fi] ?? 0;
                        const intensity = Math.min(1, Math.abs(b) / scale);
                        const color =
                          b >= 0
                            ? `rgba(201, 168, 108, ${0.15 + 0.85 * intensity})`
                            : `rgba(220, 80, 80, ${0.15 + 0.85 * intensity})`;
                        return (
                          <span
                            title={`${name} beta ${b.toFixed(2)}`}
                            style={`display:inline-block; width:6px; height:16px; background:${color};`}
                          />
                        );
                      })}
                    </div>
                  </div>
                ))}
                <p class="code-text mt-2" style="color: var(--text-secondary);">
                  window {r.window}d · step {r.step}d · {r.n_points} points · gold = positive
                  loading, red = negative
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
