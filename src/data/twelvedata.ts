import type { Bar, Time } from "../core/types.js";
import { normalizeBars } from "./normalize.js";
import { ProviderError, type HistoryProvider, type HistoryRequest } from "./provider.js";

export interface TwelveDataOptions {
  apiKey: string;
  baseUrl?: string;
  /** Injectable for tests / non-browser runtimes. */
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

interface TdRow {
  datetime: string;
  open: string;
  high: string;
  low: string;
  close: string;
  volume?: string;
}
interface TdResponse {
  status?: string;
  code?: number;
  message?: string;
  values?: TdRow[];
}

const MAX_OUTPUTSIZE = 5000;

export class TwelveDataProvider implements HistoryProvider {
  private readonly base: string;
  private readonly doFetch: typeof fetch;
  private readonly timeoutMs: number;

  constructor(private readonly opts: TwelveDataOptions) {
    this.base = opts.baseUrl ?? "https://api.twelvedata.com";
    this.doFetch = opts.fetchImpl ?? ((...a) => globalThis.fetch(...a));
    this.timeoutMs = opts.timeoutMs ?? 10_000;
  }

  async fetchHistory(req: HistoryRequest): Promise<Bar[]> {
    const url = new URL(this.base + "/time_series");
    url.searchParams.set("symbol", req.symbol);
    url.searchParams.set("interval", req.interval);
    url.searchParams.set("outputsize", String(Math.min(req.count, MAX_OUTPUTSIZE)));
    // Force UTC: otherwise timestamps come back in the exchange's local zone
    // and every downstream bucket calculation silently shifts.
    url.searchParams.set("timezone", "UTC");
    url.searchParams.set("order", "desc");
    if (req.before !== undefined) {
      // end_date is inclusive; step back one second and dedupe anyway.
      url.searchParams.set("end_date", formatUtc(req.before - 1));
    }
    url.searchParams.set("apikey", this.opts.apiKey);

    // Own timeout, chained to the caller's abort signal.
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), this.timeoutMs);
    const onAbort = () => ctrl.abort();
    req.signal?.addEventListener("abort", onAbort, { once: true });

    let body: TdResponse;
    try {
      const res = await this.doFetch(url.toString(), { signal: ctrl.signal });
      if (!res.ok && res.status !== 429) {
        throw new ProviderError(`HTTP ${res.status}`, res.status, res.status >= 500);
      }
      body = (await res.json()) as TdResponse;
    } catch (e) {
      if (e instanceof ProviderError) throw e;
      if (req.signal?.aborted) throw e; // caller cancelled: not an error to retry
      throw new ProviderError(ctrl.signal.aborted ? "timeout" : String(e), 0, true);
    } finally {
      clearTimeout(timer);
      req.signal?.removeEventListener("abort", onAbort);
    }

    // Twelve Data reports most errors as HTTP 200 + {status:"error"}.
    if (body.status === "error" || !body.values) {
      const code = body.code ?? 0;
      throw new ProviderError(body.message ?? "unknown provider error", code, code === 429 || code >= 500);
    }
    return parseRows(body.values);
  }
}

export function parseRows(rows: readonly TdRow[]): Bar[] {
  const bars: Bar[] = rows.map((r) => ({
    time: parseUtc(r.datetime),
    open: Number(r.open),
    high: Number(r.high),
    low: Number(r.low),
    close: Number(r.close),
    volume: r.volume === undefined ? 0 : Number(r.volume),
  }));
  return normalizeBars(bars); // provider sends newest-first; engine wants ascending
}

/** "2024-05-01 15:59:00" or "2024-05-01" (daily) -> unix seconds, as UTC. */
export function parseUtc(s: string): Time {
  const iso = s.length <= 10 ? `${s}T00:00:00Z` : `${s.replace(" ", "T")}Z`;
  return Date.parse(iso) / 1000; // NaN if malformed -> dropped by normalizeBars
}

export function formatUtc(t: Time): string {
  return new Date(t * 1000).toISOString().slice(0, 19).replace("T", " ");
}
