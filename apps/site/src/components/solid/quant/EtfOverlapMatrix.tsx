import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-10: holdings overlap matrix. Compares the active ETF's top holdings
// against every other fund in the database: Jaccard (set overlap) and
// weighted overlap (sum of min weights). The math runs in the shared WASM
// (quant_holdings_overlap, backed by analytics-kit's overlap module).

interface Holding {
  ticker: string;
  name?: string;
  weight: number;
}

interface EtfEntry {
  ticker: string;
  name?: string;
  top_holdings?: Holding[];
}

interface OverlapResult {
  jaccard: number;
  weighted_overlap: number;
  shared: number;
  union: number;
}

interface Row extends OverlapResult {
  ticker: string;
  name: string;
}

export default function EtfOverlapMatrix() {
  const [rows, setRows] = createSignal<Row[] | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let wasmMod: any = null;

  const holdingsMap = (e: EtfEntry | undefined): Record<string, number> => {
    const m: Record<string, number> = {};
    for (const h of e?.top_holdings ?? []) m[h.ticker] = h.weight;
    return m;
  };

  async function loadData() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/data/etf-database.json');
      if (!res.ok) throw new Error(`database ${res.status}`);
      const db: EtfEntry[] = await res.json();
      const active =
        db.find((e) => e.ticker === activeTicker()) ?? db.find((e) => e.ticker === 'SPY');
      if (!active) throw new Error('active fund not in database');

      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }

      const base = holdingsMap(active);
      const baseJson = JSON.stringify(base);
      const out: Row[] = [];
      for (const e of db) {
        if (e.ticker === active.ticker || !e.top_holdings?.length) continue;
        const other = holdingsMap(e);
        const r: OverlapResult = JSON.parse(
          wasmMod.quant_holdings_overlap(baseJson, JSON.stringify(other)),
        );
        out.push({ ...r, ticker: e.ticker, name: e.name ?? e.ticker });
      }
      out.sort((a, b) => b.weighted_overlap - a.weighted_overlap);
      setRows(out);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'overlap failed');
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
            Overlap unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading() && rows()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Loading overlap matrix...
            </p>
          }
        >
          {(() => {
            const top = rows()!.slice(0, 10);
            return (
              <table class="w-full text-sm" style="border-collapse: collapse;">
                <thead>
                  <tr style="color: var(--text-secondary); text-align: left;">
                    <th class="py-1">Fund</th>
                    <th class="py-1">Shared</th>
                    <th class="py-1">Jaccard</th>
                    <th class="py-1">Weighted</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((r) => (
                    <tr style="border-top: 1px solid var(--border);">
                      <td class="py-1">{r.ticker}</td>
                      <td class="py-1 font-mono">{r.shared}</td>
                      <td class="py-1 font-mono">{r.jaccard.toFixed(3)}</td>
                      <td class="py-1 font-mono">{r.weighted_overlap.toFixed(2)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            );
          })()}
        </Show>
      </Show>
    </div>
  );
}
