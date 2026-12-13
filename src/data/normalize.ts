import type { Bar } from "../core/types.js";

/**
 * Single choke point that turns "whatever the provider sent" into the
 * invariant the engine relies on: strictly ascending, unique, finite bars.
 * Rules (explicit so they can be re-implemented 1:1 in Dart):
 *  - rows with non-finite OHLC or high < low are dropped
 *  - duplicate `time` -> last occurrence wins
 *  - output sorted ascending by time
 */
export function normalizeBars(input: readonly Bar[]): Bar[] {
  const byTime = new Map<number, Bar>();
  for (const b of input) {
    if (!isValidBar(b)) continue;
    byTime.set(b.time, b);
  }
  return [...byTime.values()].sort((a, b) => a.time - b.time);
}

export function isValidBar(b: Bar): boolean {
  return (
    Number.isFinite(b.time) &&
    Number.isFinite(b.open) &&
    Number.isFinite(b.high) &&
    Number.isFinite(b.low) &&
    Number.isFinite(b.close) &&
    b.high >= b.low
  );
}
