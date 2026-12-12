import { Show, createSignal, onMount } from 'solid-js';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-11: historical stress scenarios (2008 GFC, 2020 COVID, 2022 rate
// hikes) replayed against the active fund's top holdings, via the
// shared WASM (quant_stress_test, plycompute stress module).

interface Holding {
  ticker: string;
  weight: number;
}

interface EtfEntry {
  ticker: string;
  name?: string;
  top_holdings?: Holding[];
}

interface Scenario {
  scenario: string;
  description: string;
  year: number;
  portfolio_pnl: number;
  asset_pnls: Array<[string, string, number, number]>;
}

export default function EtfStressTest() {
  const [rows, setRows] = createSignal<Scenario[] | null>(null);
  const [portfolio, setPortfolio] = createSignal<string>('');
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let wasmMod: any = null;

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/data/etf-database.json');
      if (!res.ok) throw new Error(`database ${res.status}`);
      const db: EtfEntry[] = await res.json();
      const active =
        db.find((e) => e.ticker === activeTicker()) ?? db.find((e) => e.ticker === 'SPY');
      if (!active?.top_holdings?.length) throw new Error('fund has no holdings data');

      const holdings = active.top_holdings.slice(0, 12);
      const symbols = holdings.map((h) => h.ticker).join(',');
      const weights = holdings.map((h) => h.weight);

      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      const scenarios: Scenario[] = JSON.parse(wasmMod.quant_stress_test(symbols, weights));
      setRows(scenarios);
      setPortfolio(`${active.ticker} top ${holdings.length} holdings`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'stress test failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);

  const pnlClass = (v: number) =>
    v < 0 ? 'color: var(--negative);' : v > 0 ? 'color: var(--positive);' : '';

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Stress test unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && rows()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Replaying historical scenarios...
            </p>
          }
        >
          {(() => {
            const list = rows()!;
            return (
              <>
                <p class="code-text mb-3" style="color: var(--text-secondary);">
                  {portfolio()}
                </p>
                <table class="w-full text-sm" style="border-collapse: collapse;">
                  <thead>
                    <tr style="color: var(--text-secondary); text-align: left;">
                      <th class="py-1">Scenario</th>
                      <th class="py-1">Year</th>
                      <th class="py-1 text-right">Portfolio P&L</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((s) => (
                      <tr style="border-top: 1px solid var(--border);">
                        <td class="py-1">
                          {s.scenario} <span style="color: var(--text-secondary);">({s.year})</span>
                        </td>
                        <td class="py-1 font-mono text-right" style={pnlClass(s.portfolio_pnl)}>
                          {(s.portfolio_pnl * 100).toFixed(1)}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p class="code-text mt-3" style="color: var(--text-secondary);">
                  Category shocks from the historical episode applied to the fund's top holdings.
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
