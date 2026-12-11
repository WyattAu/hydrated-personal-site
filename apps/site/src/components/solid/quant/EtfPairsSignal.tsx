import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// Pairs trade signal: active ETF vs SPY (hedge ratio, z-score, signal,
// cointegration, half-life) via the shared WASM (quant_pairs_signal).

interface PairsResult {
  hedge_ratio: number;
  z_score: number;
  signal: number;
  is_cointegrated: boolean;
  half_life: number;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

export default function EtfPairsSignal() {
  const [data, setData] = createSignal<PairsResult | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let wasmMod: any = null;

  async function closes(sym: string): Promise<Map<number, number>> {
    const res = await fetch(`${apiBase()}/api/stock-chart?symbol=${sym}&range=1y&interval=1d`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const json: ChartResponse = await res.json();
    const r = json.chart?.result?.[0];
    const ts = r?.timestamp ?? [];
    const cl = r?.indicators?.quote?.[0]?.close ?? [];
    const out = new Map<number, number>();
    for (let i = 0; i < ts.length; i++) {
      const c = cl[i];
      if (c != null) out.set(ts[i], c);
    }
    return out;
  }

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const [a, b] = await Promise.all([closes(activeTicker()), closes('SPY')]);
      const common = [...a.keys()].filter((t) => b.has(t)).sort((x, y) => x - y);
      if (common.length < 60) throw new Error('insufficient overlap with SPY');
      const y = Float64Array.from(common.map((t) => a.get(t)!));
      const x = Float64Array.from(common.map((t) => b.get(t)!));
      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      setData(JSON.parse(wasmMod.quant_pairs_signal(y, x)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'pairs failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);
  createEffect(() => {
    activeTicker();
    void loadData();
  });

  const signalLabel = (s: number) => (s > 0 ? 'LONG spread' : s < 0 ? 'SHORT spread' : 'flat');

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Pairs signal unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && data()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading pairs signal...
            </p>
          }
        >
          {(() => {
            const r = data()!;
            return (
              <table class="w-full text-sm" style="border-collapse: collapse;">
                <tbody>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Hedge ratio vs SPY
                    </td>
                    <td class="py-1 font-mono text-right">{r.hedge_ratio.toFixed(4)}</td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Z-score
                    </td>
                    <td class="py-1 font-mono text-right">{r.z_score.toFixed(2)}</td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Signal
                    </td>
                    <td class="py-1 font-mono text-right" style="color: var(--accent);">
                      {signalLabel(r.signal)}
                    </td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Cointegrated
                    </td>
                    <td class="py-1 font-mono text-right">{r.is_cointegrated ? 'yes' : 'no'}</td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Half-life (days)
                    </td>
                    <td class="py-1 font-mono text-right">{r.half_life.toFixed(1)}</td>
                  </tr>
                </tbody>
              </table>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
