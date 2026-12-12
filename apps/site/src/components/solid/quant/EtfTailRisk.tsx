import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-17: tail-risk card — Cornish-Fisher adjusted VaR (95/99) vs the
// normal VaR, with the skew/excess-kurtosis that drive the adjustment.
// Shared WASM (quant_cornish_fisher_var, analytics-kit A-05).

interface CFResult {
  mean: number;
  sigma: number;
  skew: number;
  excess_kurtosis: number;
  z: number;
  z_cf: number;
  var: number;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

function normal_var(m: number, sd: number, confidence: number): number {
  // z for 95% = -1.6449; 99% = -2.3263
  const z = confidence >= 0.99 ? -2.3263478740408408 : -1.6448536269514722;
  return -(m + sd * z);
}

export default function EtfTailRisk() {
  const [rows, setRows] = createSignal<Array<{ label: string; cf: number; normal: number }> | null>(
    null,
  );
  const [stats, setStats] = createSignal<{ skew: number; kurt: number } | null>(null);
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
      const json = await res.json();
      const closes = (json.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? []).filter(
        (c: number | null): c is number => c != null,
      );
      if (closes.length < 100) throw new Error('insufficient data');
      const rets: number[] = [];
      for (let i = 1; i < closes.length; i++) rets.push(Math.log(closes[i] / closes[i - 1]));
      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      const cf95: CFResult = JSON.parse(
        wasmMod.quant_cornish_fisher_var(Float64Array.from(rets), 0.95),
      );
      const cf99: CFResult = JSON.parse(
        wasmMod.quant_cornish_fisher_var(Float64Array.from(rets), 0.99),
      );
      setRows([
        {
          label: '95% (daily, log)',
          cf: cf95.var,
          normal: normal_var(cf95.mean, cf95.sigma, 0.95),
        },
        {
          label: '99% (daily, log)',
          cf: cf99.var,
          normal: normal_var(cf99.mean, cf99.sigma, 0.99),
        },
      ]);
      setStats({ skew: cf95.skew, kurt: cf95.excess_kurtosis });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'tail risk failed');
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
            Tail risk unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && rows()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Computing CF VaR...
            </p>
          }
        >
          {(() => {
            const r = rows()!;
            const s = stats()!;
            return (
              <>
                <table class="w-full text-sm" style="border-collapse: collapse;">
                  <thead>
                    <tr style="color: var(--text-secondary); text-align: left;">
                      <th class="py-1">Confidence</th>
                      <th class="py-1">Normal VaR</th>
                      <th class="py-1">CF VaR</th>
                    </tr>
                  </thead>
                  <tbody>
                    {r.map((row) => (
                      <tr style="border-top: 1px solid var(--border);">
                        <td class="py-1">{row.label}</td>
                        <td class="py-1 font-mono text-right">{pct(row.normal)}</td>
                        <td class="py-1 font-mono text-right" style="color: var(--accent);">
                          {pct(row.cf)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p class="code-text mt-3" style="color: var(--text-secondary);">
                  skew {s.skew.toFixed(3)} · excess kurtosis {s.kurt.toFixed(3)} — negative
                  CF-vs-normal delta = fatter left tail than normal
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
