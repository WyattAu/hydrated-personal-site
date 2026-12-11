import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// Kelly position sizing for the active ETF's daily returns, via the
// shared WASM (quant_kelly).

interface KellyResult {
  full_kelly: number;
  half_kelly: number;
  quarter_kelly: number;
  win_rate: number;
  profit_factor: number;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

export default function EtfKellySize() {
  const [data, setData] = createSignal<KellyResult | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let wasmMod: any = null;

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `${apiBase()}/api/stock-chart?symbol=${activeTicker()}&range=2y&interval=1d`,
      );
      if (!res.ok) throw new Error(`API ${res.status}`);
      const json: ChartResponse = await res.json();
      const closes = (json.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? []).filter(
        (c): c is number => c != null,
      );
      if (closes.length < 60) throw new Error('insufficient data');
      const rets = new Float64Array(closes.length - 1);
      for (let i = 1; i < closes.length; i++) rets[i - 1] = closes[i] / closes[i - 1] - 1;
      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      setData(JSON.parse(wasmMod.quant_kelly(rets)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'kelly failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);
  createEffect(() => {
    activeTicker();
    void loadData();
  });

  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Kelly sizing unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && data()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading Kelly sizing...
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
                      Full Kelly
                    </td>
                    <td class="py-1 font-mono text-right" style="color: var(--accent);">
                      {pct(r.full_kelly)}
                    </td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Half Kelly
                    </td>
                    <td class="py-1 font-mono text-right">{pct(r.half_kelly)}</td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Quarter Kelly
                    </td>
                    <td class="py-1 font-mono text-right">{pct(r.quarter_kelly)}</td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Win rate
                    </td>
                    <td class="py-1 font-mono text-right">{pct(r.win_rate)}</td>
                  </tr>
                  <tr style="border-top: 1px solid var(--border);">
                    <td class="py-1" style="color: var(--text-secondary);">
                      Profit factor
                    </td>
                    <td class="py-1 font-mono text-right">{r.profit_factor.toFixed(2)}</td>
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
