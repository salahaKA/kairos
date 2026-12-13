import type { Bar, Interval, Tick, Time } from "./types.js";

/**
 * The public contract of the chart. Declared first so the engine, the demo
 * and a future Flutter port all code against the same surface.
 * (Implementation arrives in the next step.)
 */
export interface ChartOptions {
  symbol: string;
  interval: Interval;
  /** Called when the user switches timeframe or scrolls past the oldest loaded bar. */
  onNeedHistory?: (req: { interval: Interval; before: Time }) => void;
}

export type ChartEvent = "crosshair" | "visibleRangeChange" | "intervalChange";

export interface ChartApi {
  /** Replace all data (initial load, timeframe switch, reconnect resync). */
  setHistory(bars: Bar[]): void;
  /** Merge older bars at the left edge (lazy loading while panning). */
  prependHistory(bars: Bar[]): void;
  /** Apply a live trade/price tick; the engine folds it into the current bar. */
  pushTick(tick: Tick): void;
  /** Apply a provider-built bar (idempotent upsert by time). */
  pushBar(bar: Bar): void;
  setInterval(interval: Interval): void;
  resize(width: number, height: number): void;
  on(event: ChartEvent, cb: (payload: unknown) => void): () => void;
  /** Remove every listener, RAF loop, timer and observer. Safe to call twice. */
  destroy(): void;
}
