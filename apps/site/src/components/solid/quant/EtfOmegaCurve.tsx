import { Show, createEffect, createSignal, onMount } from 'solid-js';
import { apiBase } from '../../../lib/api-base';
import { setChartMetaState } from '../../../lib/chart-meta';
import { drawGrid, getChartTheme, setupCanvas } from '../../../lib/chart-utils';
import { activeTicker } from '../../../lib/etf-store';
import { WASM_VERSION } from '../../../lib/wasm-version';

// W-18: omega ratio surface — gains/losses ratio across a threshold
// grid for the active ETF's daily log returns, via the shared WASM
// (quant_omega_surface, analytics-kit A-06). omega = 1 at the mean.

interface OmegaResult {
  thresholds: number[];
  omega: number[];
}

interface ChartResponse {
  chart?: {
    result?: Array<{
      timestamp?: number[];
      indicators?: { quote?: Array<{ close: Array<number | null> }> };
    }>;
  };
}

export default function EtfOmegaCurve() {
  const [data, setData] = createSignal<OmegaResult | null>(null);
  const [loading, setLoading] = createSignal(true);
  const [error, setError] = createSignal<string | null>(null);
  let canvasRef: HTMLCanvasElement | undefined;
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
      setData(JSON.parse(wasmMod.quant_omega_surface(Float64Array.from(rets), 41)));
      setChartMetaState('etf-omega', { freshAt: Date.now(), error: null });
    } catch (e) {
      setChartMetaState('etf-omega', { error: e instanceof Error ? e.message : 'omega failed' });
      setError(e instanceof Error ? e.message : 'omega failed');
    } finally {
      setLoading(false);
    }
  }

  function draw() {
    const canvas = canvasRef;
    if (!canvas || !data()) return;
    const rect = canvas.getBoundingClientRect();
    const w = rect.width;
    const h = 260;
    const theme = getChartTheme();
    const ctx = setupCanvas(canvas, w, h, theme);
    const pad = { top: 16, right: 16, bottom: 28, left: 50 };
    const cW = w - pad.left - pad.right;
    const cH = h - pad.top - pad.bottom;

    const { thresholds, omega } = data()!;
    const finite = omega.filter((v) => isFinite(v));
    const lo = Math.min(...finite, 0);
    const hi = Math.max(...finite, 1);
    const x = (t: number) =>
      pad.left + ((t - thresholds[0]) / (thresholds[thresholds.length - 1] - thresholds[0])) * cW;
    const y = (v: number) => pad.top + cH - ((v - lo) / (hi - lo || 1)) * cH;

    drawGrid(ctx, w, h, theme, pad);

    ctx.strokeStyle = theme.primary;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(pad.left, y(1));
    ctx.lineTo(w - pad.right, y(1));
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = theme.secondary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    let started = false;
    thresholds.forEach((t, i) => {
      if (!isFinite(omega[i])) return;
      if (!started) {
        ctx.moveTo(x(t), y(omega[i]));
        started = true;
      } else {
        ctx.lineTo(x(t), y(omega[i]));
      }
    });
    ctx.stroke();

    ctx.fillStyle = theme.text;
    ctx.font = '11px monospace';
    ctx.fillText('omega', pad.left + 4, pad.top + 14);
    ctx.fillText(`thr ${thresholds[0].toFixed(4)}`, pad.left, h - 8);
    const lastT = thresholds[thresholds.length - 1];
    const lastLabel = `thr ${lastT.toFixed(4)}`;
    ctx.fillText(lastLabel, w - pad.right - ctx.measureText(lastLabel).width, h - 8);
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
            Omega surface unavailable: {error()}
          </p>
        }
      >
        <Show
          when={!loading()}
          fallback={
            <p class="text-sm" style="color: var(--text-secondary);">
              Computing omega surface...
            </p>
          }
        >
          <canvas ref={canvasRef} style="width: 100%; height: 260px;" />
          <p class="code-text mt-2" style="color: var(--text-secondary);">
            omega &gt; 1 above the mean crossing — the dashed line marks omega = 1
          </p>
        </Show>
      </Show>
    </div>
  );
}
