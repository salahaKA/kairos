// Pure data types. No DOM, no browser APIs: these map 1:1 to Dart classes later.

/** Unix time in SECONDS, UTC. The only time representation inside the engine. */
export type Time = number;

export interface Bar {
  time: Time; // bucket start
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Tick {
  time: Time;
  price: number;
  size?: number;
}

export type Interval = "1min" | "5min" | "15min" | "30min" | "1h" | "4h" | "1day";

export const INTERVAL_SECONDS: Readonly<Record<Interval, number>> = {
  "1min": 60,
  "5min": 300,
  "15min": 900,
  "30min": 1800,
  "1h": 3600,
  "4h": 14400,
  "1day": 86400,
};

/** Start of the bucket containing `t`. Integer math only, so it ports to any language. */
export function bucketStart(t: Time, interval: Interval): Time {
  const s = INTERVAL_SECONDS[interval];
  return Math.floor(t / s) * s;
}
