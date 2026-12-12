import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { setChartMetaState } from '../../../lib/chart-meta';
import { drawGrid, getChartTheme, setupCanvas } from '../../../lib/chart-utils';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-16: sector rotation momentum — ratio-form relative strength of the
// active fund vs SPY over a 30-day lookback, via the shared WASM
// (quant_momentum, analytics-kit A-12).

interface MomentumResult {
  momentum: number[];
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

const N_DAYS = 30;

export default function EtfMomentum() {
  const [data, setData] = createSignal<MomentumResult | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let canvasRef: HTMLCanvasElement | undefined;
  let wasmMod: any = null;

  async function loadCloses(sym: string): Promise<Map<number, number>> {
    const res = await fetch(`${apiBase()}/api/stock-chart?symbol=${sym}&range=2y&interval=1d`);
    if (!res.ok) throw new Error(`API ${res.status}`);
    const json = await res.json();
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
      const [self, spy] = await Promise.all([loadCloses(activeTicker()), loadCloses('SPY')]);
      const common = [...self.keys()].filter((t) => spy.has(t)).sort((x, y) => x - y);
      if (common.length < N_DAYS + 1) throw new Error('insufficient overlap with SPY');
      const closes = Float64Array.from(common.map((t) => self.get(t)!));
      const bench = Float64Array.from(common.map((t) => spy.get(t)!));

      if (!wasmMod) {
        const _w = `/wasm/hydrated_widgets.js?v=${WASM_VERSION}`;
        wasmMod = await import(/* @vite-ignore */ _w);
        await wasmMod.default();
      }
      setData(JSON.parse(wasmMod.quant_momentum(closes, bench, N_DAYS)));
      setChartMetaState('etf-momentum', { freshAt: Date.now(), error: null });
    } catch (e) {
      setChartMetaState('etf-momentum', {
        error: e instanceof Error ? e.message : 'momentum failed',
      });
      setError(e instanceof Error ? e.message : 'momentum failed');
    } finally {
      setLoading(false);
    }
  }

  function draw() {
    const canvas = canvasRef;
    const d = data();
    if (!canvas || !d) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = 260;
    const theme = getChartTheme();
    const ctx = setupCanvas(canvas, w, h, theme);
    const pad = { top: 16, right: 16, bottom: 28, left: 50 };
    const cW = w - pad.left - pad.right;
    const cH = h - pad.top - pad.bottom;

    const mom = d.momentum;
    const finite = mom.filter((v) => isFinite(v));
    const hi = Math.max(...finite, 0);
    const lo = Math.min(...finite, 0);
    const x = (i: number) => pad.left + (i / (mom.length - 1 || 1)) * cW;
    const y = (v: number) => pad.top + cH - ((v - lo) / (hi - lo || 1)) * cH;

    drawGrid(ctx, w, h, theme, pad);

    // zero line
    ctx.strokeStyle = theme.primary;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y(0));
    ctx.lineTo(w - pad.right, y(0));
    ctx.stroke();
    ctx.setLineDash([]);

    // momentum bars: positive = outperforming SPY, negative = underperforming
    const barW = Math.max(1, cW / mom.length - 1);
    mom.forEach((v, i) => {
      const barY = v >= 0 ? y(v) : y(0);
      ctx.fillStyle = v >= 0 ? theme.positive : theme.negative;
      ctx.fillRect(x(i), barY, barW, Math.max(1, Math.abs(y(0) - y(v))));
    });

    ctx.fillStyle = theme.text;
    ctx.font = '11px monospace';
    ctx.fillText('momentum vs SPY, 30d', pad.left + 4, pad.top + 14);
    ctx.fillText('0', pad.left - 12, y(0) + 4);
  }

  createEffect(() => {
    if (data()) draw();
  });

  onMount(async () => {
    await loadData();
    draw();
  });

  return (
    <div>
      <Show
        when={!error()}
        fallback={
          <p class="text-sm" style="color: var(--text-secondary);">
            Momentum unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Computing momentum...
            </p>
          }
        >
          <canvas ref={canvasRef} style="width: 100%; height: 260px;" />
          <p class="code-text mt-2" style="color: var(--text-secondary);">
            30-day ratio-form RS vs SPY — gold bars = outperforming, red = underperforming
          </p>
        </Show>
      </Show>
    </div>
  );
}
