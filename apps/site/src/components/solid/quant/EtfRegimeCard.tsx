import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// Regime card: two-state (LOW-VOL / HIGH-VOL) regime detection on the
// active ETF's daily returns, via the shared WASM (quant_regime).

interface RegimeResult {
  states_tail: number[];
  means: number[];
  variances: number[];
  transition: number[][];
  probs_tail: number[][];
  current_label?: string;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

export default function EtfRegimeCard() {
  const [data, setData] = createSignal<RegimeResult | null>(null);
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
      if (closes.length < 100) throw new Error('insufficient data');
      const rets = new Float64Array(closes.length - 1);
      for (let i = 1; i < closes.length; i++) rets[i - 1] = Math.log(closes[i] / closes[i - 1]);
      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      setData(JSON.parse(wasmMod.quant_regime(rets)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'regime failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);
  createEffect(() => {
    activeTicker();
    void loadData();
  });

  const stateLabel = (s: number) => (s === 0 ? 'LOW-VOL' : 'HIGH-VOL');
  const current = () => {
    const r = data();
    if (!r || !r.states_tail.length) return null;
    return r.states_tail[0];
  };

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Regime unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && data()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading regime...
            </p>
          }
        >
          {(() => {
            const r = data()!;
            const cur = current();
            return (
              <>
                <p class="text-lg font-mono mb-2" style="color: var(--accent);">
                  {cur != null ? stateLabel(cur) : 'n/a'}
                </p>
                <p class="code-text mb-3" style="color: var(--text-secondary);">
                  {r.states_tail.slice(0, 60).map((s) => (
                    <span
                      title={stateLabel(s)}
                      style={`display:inline-block;width:6px;height:12px;margin-right:1px;background:${s === 0 ? 'rgba(201,168,108,0.85)' : 'rgba(220,80,80,0.85)'};`}
                    />
                  ))}
                </p>
                {r.states_tail.length > 0 && (
                  <table class="w-full text-sm" style="border-collapse: collapse;">
                    <tbody>
                      {r.means.map((m, i) => (
                        <tr style="border-top: 1px solid var(--border);">
                          <td class="py-1">{stateLabel(i)}</td>
                          <td class="py-1 font-mono text-right">mean {(m * 100).toFixed(3)}%/d</td>
                          <td class="py-1 font-mono text-right">
                            vol {(Math.sqrt(r.variances[i]) * 100).toFixed(2)}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
                <p class="code-text mt-2" style="color: var(--text-secondary);">
                  last 60 days · gold = low-vol · red = high-vol
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
