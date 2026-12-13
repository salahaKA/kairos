# Kairos

A lightweight, dependency-free canvas charting engine for live market data, written in TypeScript.

## Highlights

- **Live-first**: load history, then apply streaming updates without flicker or layout jumps.
- **Predictable data rules**: duplicates, late events, gaps and reconnects follow explicit, tested rules.
- **Portable core**: data rules, scale math and state have no DOM dependency, so they can be ported to other platforms (e.g. Flutter).
- **Clean lifecycle**: `destroy()` releases every listener, observer and animation frame.

## Getting started

```bash
npm install
npm run dev     # local demo
npm test        # unit tests
npm run build   # bundle to dist/kairos.js
```

## Usage

```ts
import { createChart } from "kairos";

const chart = createChart(container, { timeframe: "1m" });

chart.setHistory(bars);
chart.applyTick({ t, price, size, id });
chart.setFeedStatus("reconnecting");
chart.destroy();
```

The library does not own the WebSocket: the host application pushes events in, which keeps the core testable and portable.

## Architecture

```
events -> data rules -> chart state -> scene -> canvas renderer
```

| Layer           | Responsibility                                    |
| --------------- | ------------------------------------------------- |
| `core/data`     | bar store, update rules, reconnect reconciliation |
| `core/scale`    | time, index and price to pixel mapping            |
| `core/state`    | pan, zoom, follow-live, crosshair                 |
| `render/canvas` | drawing only                                      |
| `platform/web`  | input, resize, animation frames                   |

## Update rules

- A tick belongs to the bar `floor(t / timeframe) * timeframe`.
- Newer bar: open a new one. Missing intervals stay as gaps and are never fabricated.
- Same bar: update high, low, close and volume.
- Late tick: merged into its bar and flagged as revised.
- Duplicate: ignored, so applying an event twice gives the same result.
- Reconnect: live events are buffered, history is backfilled, then the buffer is replayed.

## Features

- [ ] Candlesticks with high-DPI rendering and a last-price line
- [ ] Pan and zoom (mouse and touch)
- [ ] Crosshair with OHLC readout
- [ ] Timeframe switching that preserves the time position
- [ ] **Data Integrity Lens**: marks revised, backfilled and gap bars so users know which candles to trust
- [ ] **Higher-timeframe ghost candle**: shows the in-progress 1h range behind 1m candles

Deliberately out of scope: drawing tools, extra chart types, replay and alerts.

## Data hygiene

Series data is kept in private state, with no globals and no per-bar DOM nodes. Only the visible range is drawn, and memory is capped. Anything shown in a browser is readable by the user, so Kairos minimises exposure rather than claiming protection.

## License

MIT
