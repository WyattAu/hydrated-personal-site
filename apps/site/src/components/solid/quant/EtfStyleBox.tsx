import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-15: returns-based style box for the active ETF. The FF 3-factor
// regression (shared WASM) yields SMB/HML loadings; sign and magnitude
// place the fund on the 3x3 value x size grid (neutral band +/-0.15).

function ymd(ms: number): number {
  const dt = new Date(ms);
  return dt.getUTCFullYear() * 10000 + (dt.getUTCMonth() + 1) * 100 + dt.getUTCDate();
}

interface FFDay {
  d: number;
  mkt: number;
  smb: number;
  hml: number;
  rf: number;
}

interface RegressionResult {
  alpha: number;
  betas: number[];
  r_squared: number;
  adj_r_squared: number;
  f_statistic: number;
  t_stats: number[];
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

const NEUTRAL_BAND = 0.15;
const SIZE_ROW = ['large', 'mid', 'small']; // SMB loading -1..0..+1
const VALUE_COL = ['growth', 'blend', 'value']; // HML loading -1..0..+1; positive HML = value tilt

function bucket(v: number): number {
  if (v > NEUTRAL_BAND) return 2;
  if (v < -NEUTRAL_BAND) return 0;
  return 1;
}

export default function EtfStyleBox() {
  const [res, setRes] = createSignal<RegressionResult | null>(null);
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
      const r0 = chart.chart?.result?.[0];
      const quote = r0?.indicators?.quote?.[0];
      const timestamps = r0?.timestamp ?? [];
      const closes = quote?.close ?? [];
      const byDate = new Map<number, FFDay>();
      for (const day of ff.data.days) byDate.set(day.d, day);

      const ys: number[] = [];
      const xs: number[] = [];
      let prev: { px: number } | null = null;
      for (let i = 0; i < closes.length; i++) {
        const px = closes[i];
        const ts = timestamps[i];
        if (px == null || ts == null) continue;
        if (prev) {
          const day = byDate.get(ymd(ts * 1000));
          if (day) {
            ys.push(px / prev.px - 1 - day.rf);
            xs.push(day.mkt, day.smb, day.hml);
          }
        }
        prev = { px };
      }
      if (ys.length < 60) throw new Error('insufficient aligned window');

      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      const out = wasmMod.quant_factor_regression(
        Float64Array.from(ys),
        Float64Array.from(xs),
        3,
        ys.length,
      );
      setRes(JSON.parse(out));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'style box failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);
  createEffect(() => {
    activeTicker();
    void loadData();
  });

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Style box unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && res()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Running style regression...
            </p>
          }
        >
          {(() => {
            const r = res()!;
            const size = bucket(r.betas[2]);
            const value = bucket(r.betas[3]);
            return (
              <>
                <div class="grid grid-cols-3 gap-1 mb-3">
                  {VALUE_COL.map((vc, vi) =>
                    SIZE_ROW.map((sr, si) => {
                      const activeCell = size === si && value === vi;
                      return (
                        <div
                          class="text-center py-2 text-xs font-mono"
                          style={`border:1px solid var(--border); background:${activeCell ? 'var(--accent)' : 'transparent'}; color:${activeCell ? 'var(--bg-primary)' : 'var(--text-secondary)'};`}
                        >
                          {sr} {vc}
                        </div>
                      );
                    }),
                  )}
                </div>
                <p class="code-text" style="color: var(--text-secondary);">
                  SMB loading {r.betas[2]?.toFixed(3)} · HML loading {r.betas[3]?.toFixed(3)} · R²{' '}
                  {r.r_squared.toFixed(3)} · n 60d
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
