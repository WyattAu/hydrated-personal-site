import { Show, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { setChartMetaState } from '../../../lib/chart-meta';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-12: Brinson sector attribution for the active ETF vs SPY. Sector
// ETF returns (1y) proxy the segment returns; the fund's sector
// allocation is the portfolio, SPY's is the benchmark. Allocation
// effect = (wp_i − wb_i) × (Rb_i − Rb_total). Selection/interaction
// are zero in an allocation-only decomposition — noted in the footer.

interface EtfEntry {
  ticker: string;
  name?: string;
  sector_allocation?: Record<string, number>;
}

interface Attribution {
  allocation: number;
  selection: number;
  interaction: number;
  total_active: number;
  portfolio_return: number;
  benchmark_return: number;
}

const SECTOR_ETFS: Record<string, string> = {
  Technology: 'XLK',
  Healthcare: 'XLV',
  Financials: 'XLF',
  'Consumer Discretionary': 'XLY',
  'Communication Services': 'XLC',
  Industrials: 'XLI',
  'Consumer Staples': 'XLP',
  Energy: 'XLE',
  Utilities: 'XLU',
  'Real Estate': 'XLRE',
  Materials: 'XLB',
};

export default function EtfBrinsonAttribution() {
  const [rows, setRows] = createSignal<Array<{
    sector: string;
    fundW: number;
    spyW: number;
    ret: number;
    alloc: number;
  }> | null>(null);
  const [totals, setTotals] = createSignal<{
    alloc: number;
    fundRet: number;
    spyRet: number;
  } | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let wasmMod: any = null;

  async function sectorReturn(sym: string): Promise<number> {
    const res = await fetch(`${apiBase()}/api/stock-chart?symbol=${sym}&range=1y&interval=1mo`);
    if (!res.ok) throw new Error(`${sym} ${res.status}`);
    const json = await res.json();
    const closes = (json.chart?.result?.[0]?.indicators?.quote?.[0]?.close ?? []).filter(
      (c: number | null): c is number => c != null,
    );
    if (closes.length < 2) throw new Error(`${sym} insufficient`);
    return closes[closes.length - 1] / closes[0] - 1;
  }

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const dbRes = await fetch('/data/etf-database.json');
      const db: EtfEntry[] = await dbRes.json();
      const fund = db.find((e) => e.ticker === activeTicker());
      const bench = db.find((e) => e.ticker === 'SPY');
      if (!fund?.sector_allocation || !bench?.sector_allocation) throw new Error('no sector data');

      const rets = new Map<string, number>();
      const needed = new Set([
        ...Object.keys(fund.sector_allocation),
        ...Object.keys(bench.sector_allocation),
      ]);
      await Promise.all(
        [...needed].map(async (sector) => {
          const etf = SECTOR_ETFS[sector];
          if (etf) rets.set(sector, await sectorReturn(etf));
        }),
      );

      // normalise fund weights against SPY's sectors (the benchmark universe)
      const wp: Record<string, number> = {};
      for (const [sector, w] of Object.entries(bench.sector_allocation)) {
        wp[sector] = w;
      }

      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }

      const sectors = Object.keys(bench.sector_allocation ?? {});
      const rbs = sectors.map((s) => rets.get(s) ?? 0);
      const wps = sectors.map((s) => wp[s] ?? 0);
      const wbs = sectors.map((s) => (bench.sector_allocation ?? {})[s] ?? 0);
      const rb_total = rbs.reduce((acc, r, i) => acc + wbs[i] * r, 0);
      const rp_total = wps.reduce((acc, r, i) => acc + wps[i] * r, 0);

      const table = sectors.map((s, i) => {
        const alloc = (wps[i] - wbs[i]) * (rbs[i] - rb_total);
        return { sector: s, fundW: wps[i], spyW: wbs[i], ret: rbs[i], alloc };
      });
      setRows(table);
      setTotals({
        alloc: table.reduce((a, r) => a + r.alloc, 0),
        fundRet: rp_total,
        spyRet: rb_total,
      });
      setChartMetaState('etf-brinson', { freshAt: Date.now(), error: null });
    } catch (e) {
      setChartMetaState('etf-brinson', {
        error: e instanceof Error ? e.message : 'attribution failed',
      });
      setError(e instanceof Error ? e.message : 'attribution failed');
    } finally {
      setLoading(false);
    }
  }

  onMount(loadData);

  const pct = (v: number) => `${(v * 100).toFixed(1)}%`;

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Attribution unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && rows()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Computing attribution...
            </p>
          }
        >
          {(() => {
            const t = totals()!;
            return (
              <>
                <p class="code-text mb-3" style="color: var(--text-secondary);">
                  {activeTicker()} sectors vs SPY benchmark — 1y. Allocation effect{' '}
                  {(t.alloc * 100).toFixed(2)}%: positive = the fund's overweights landed in
                  better-performing sectors.
                </p>
                <table class="w-full text-sm" style="border-collapse: collapse;">
                  <thead>
                    <tr style="color: var(--text-secondary); text-align: left;">
                      <th class="py-1">Sector</th>
                      <th class="py-1 text-right">{activeTicker()} weight</th>
                      <th class="py-1 text-right">SPY weight</th>
                      <th class="py-1 text-right">1y return</th>
                      <th class="py-1 text-right">Alloc. effect</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows()!.map((r) => (
                      <tr style="border-top: 1px solid var(--border);">
                        <td class="py-1">{r.sector}</td>
                        <td class="py-1 font-mono text-right">{(r.fundW * 100).toFixed(1)}%</td>
                        <td class="py-1 font-mono text-right">{(r.spyW * 100).toFixed(1)}%</td>
                        <td class="py-1 font-mono text-right">{pct(r.ret)}</td>
                        <td class="py-1 font-mono text-right">{pct(r.alloc)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p class="code-text mt-3" style="color: var(--text-secondary);">
                  Allocation-only Brinson vs SPY — selection/interaction need fund-level segment
                  returns (not inferable from allocations).
                </p>
              </>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
