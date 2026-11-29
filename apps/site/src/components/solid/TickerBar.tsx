import { For, Show, createSignal, onCleanup, onMount } from 'solid-js';
import { apiBase } from '../../lib/api-base';
import { formatPrice } from '../../lib/utils';

interface TickerItem {
  symbol: string;
  price: string;
  change24h: string;
  changePercent24h: string;
}

export default function TickerBar() {
  const [tickers, setTickers] = createSignal<TickerItem[]>([]);
  const [error, setError] = createSignal(false);
  let intervalId: ReturnType<typeof setInterval> | undefined;
  let abortController: AbortController | undefined;

  async function fetchTickers() {
    try {
      abortController?.abort();
      abortController = new AbortController();

      const res = await fetch(`${apiBase()}/api/crypto-ticker`, {
        signal: abortController.signal,
        cache: 'no-cache',
      });

      if (!res.ok) throw new Error('Ticker fetch failed');

      const data = (await res.json()) as { data: TickerItem[] };
      setTickers(data.data ?? []);
      setError(false);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.error('Ticker fetch error:', err);
      setError(true);
    }
  }

  function onVisibility(): void {
    if (document.visibilityState === 'visible') fetchTickers();
  }

  function isPositive(change: string): boolean {
    return Number.parseFloat(change) >= 0;
  }

  onMount(() => {
    fetchTickers();
    intervalId = setInterval(() => {
      // pause polling while the tab is hidden: hidden tabs don't need
      // live prices, and each poll costs the visitor an API round-trip
      if (document.visibilityState === 'visible') fetchTickers();
    }, 10_000);
    document.addEventListener('visibilitychange', onVisibility);
    onCleanup(() => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibility);
      abortController?.abort();
    });
  });

  return (
    <Show when={tickers().length > 0 || error()}>
      <output
        style={{
          display: 'flex',
          'align-items': 'center',
          gap: '24px',
          padding: '8px 16px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          'font-family': "'JetBrains Mono', monospace",
          'font-size': '11px',
          overflow: 'hidden',
        }}
        aria-label="Cryptocurrency price ticker"
      >
        <For each={tickers()}>
          {(ticker) => (
            <div
              style={{
                display: 'flex',
                'align-items': 'center',
                gap: '8px',
                'white-space': 'nowrap',
              }}
            >
              <span style={{ color: 'var(--text-secondary)', 'font-weight': '700' }}>
                {ticker.symbol}
              </span>
              <span style={{ color: 'var(--text-primary)', 'font-weight': '500' }}>
                ${formatPrice(ticker.price)}
              </span>
              <span
                style={{
                  color: isPositive(ticker.changePercent24h)
                    ? 'var(--positive)'
                    : 'var(--negative)',
                  'font-weight': '500',
                }}
              >
                {isPositive(ticker.changePercent24h) ? '+' : ''}
                {ticker.changePercent24h}%
              </span>
            </div>
          )}
        </For>

        <Show when={error()}>
          <span
            style={{
              color: 'var(--text-secondary)',
              'font-style': 'italic',
              'white-space': 'nowrap',
              'font-size': '9px',
            }}
          >
            market feed unavailable
          </span>
        </Show>
      </output>
    </Show>
  );
}
