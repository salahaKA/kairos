import type { Bar, Interval, Time } from "../core/types.js";

export interface HistoryRequest {
  symbol: string;
  interval: Interval;
  /** Number of bars wanted (provider may cap). */
  count: number;
  /** If set, return bars strictly older than this time (for backward pagination). */
  before?: Time;
  signal?: AbortSignal;
}

/** Anything that can supply history. Swap Twelve Data for a mock in tests. */
export interface HistoryProvider {
  fetchHistory(req: HistoryRequest): Promise<Bar[]>;
}

export class ProviderError extends Error {
  constructor(
    message: string,
    readonly code: number,
    readonly retryable: boolean,
  ) {
    super(message);
    this.name = "ProviderError";
  }
}
