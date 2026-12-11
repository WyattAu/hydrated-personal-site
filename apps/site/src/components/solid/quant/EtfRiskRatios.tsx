import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-14: risk-ratio dashboard for the active ETF (Sharpe, Sortino, Calmar,
// Treynor, annualised return/volatility, max/current drawdown) computed by
// the shared WASM (quant_risk_ratios = plycompute's risk module).

interface RiskRatios {
  sharpe: number;
  sortino: number;
  calmar: number;
  treynor: number;
  ann_return: number;
  ann_volatility: number;
  max_drawdown: number;
  current_drawdown: number;
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

const ROWS: Array<[keyof RiskRatios, string, (v: number) => string]> = [
  ['ann_return', 'Ann. return', (v) => `${(v * 100).toFixed(2)}%`],
  ['ann_volatility', 'Ann. volatility', (v) => `${(v * 100).toFixed(2)}%`],
  ['sharpe', 'Sharpe', (v) => v.toFixed(3)],
  ['sortino', 'Sortino', (v) => v.toFixed(3)],
  ['calmar', 'Calmar', (v) => v.toFixed(3)],
  ['treynor', 'Treynor', (v) => v.toFixed(4)],
  ['max_drawdown', 'Max drawdown', (v) => `${(v * 100).toFixed(2)}%`],
  ['current_drawdown', 'Current drawdown', (v) => `${(v * 100).toFixed(2)}%`],
];

export default function EtfRiskRatios() {
  const [data, setData] = createSignal<RiskRatios | null>(null);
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
      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      const out = wasmMod.quant_risk_ratios(Float64Array.from(closes), 0.04, 252);
      setData(JSON.parse(out));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'risk ratios failed');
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
            Risk ratios unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && data()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading risk ratios...
            </p>
          }
        >
          <table class="w-full text-sm" style="border-collapse: collapse;">
            <tbody>
              {ROWS.map(([key, label, fmt]) => (
                <tr style="border-top: 1px solid var(--border);">
                  <td class="py-1" style="color: var(--text-secondary);">
                    {label}
                  </td>
                  <td class="py-1 font-mono text-right">{fmt(data()![key])}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Show>
      </Show>
    </div>
  );
}
