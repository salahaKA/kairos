import { parseRows, TwelveDataProvider, parseUtc } from "./twelvedata.js";
import { bucketStart } from "../core/types.js";

function assert(c: boolean, m: string): void {
  if (!c) throw new Error("FAIL: " + m);
}

// newest-first, with a duplicate, a garbage row and an inverted high/low
const rows = [
  { datetime: "2024-05-01 15:59:00", open: "10", high: "12", low: "9", close: "11", volume: "100" },
  { datetime: "2024-05-01 15:58:00", open: "9", high: "11", low: "8", close: "10", volume: "90" },
  { datetime: "2024-05-01 15:58:00", open: "9", high: "11.5", low: "8", close: "10.5", volume: "95" },
  { datetime: "bad", open: "1", high: "1", low: "1", close: "1" },
  { datetime: "2024-05-01 15:57:00", open: "1", high: "0", low: "2", close: "1" },
];
const bars = parseRows(rows);
assert(bars.length === 2, "drops invalid, dedupes");
assert(bars[0]!.time < bars[1]!.time, "ascending");
assert(bars[0]!.high === 11.5, "duplicate: last wins");
assert(parseUtc("2024-05-01") === Date.UTC(2024, 4, 1) / 1000, "daily parse");
assert(bucketStart(125, "1min") === 120, "bucketStart");

const fake = (async (u: string | URL | Request) => {
  assert(String(u).includes("timezone=UTC"), "requests UTC");
  return new Response(JSON.stringify({ status: "ok", values: rows }));
}) as typeof fetch;
const p = new TwelveDataProvider({ apiKey: "x", fetchImpl: fake });
const out = await p.fetchHistory({ symbol: "AAPL", interval: "1min", count: 12 });
assert(out.length === 2, "provider end-to-end");

const err = new TwelveDataProvider({
  apiKey: "x",
  fetchImpl: (async () => new Response(JSON.stringify({ code: 429, status: "error", message: "rate" }))) as typeof fetch,
});
try { await err.fetchHistory({ symbol: "AAPL", interval: "1min", count: 1 }); assert(false, "should throw"); }
catch (e) { assert((e as { retryable?: boolean }).retryable === true, "429 is retryable"); }

console.log("selftest ok");
