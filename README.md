# Kairos

A lightweight, dependency-free canvas charting engine for live market data, written in TypeScript.

> **Status: submitted 12Digit Hackthon.** Items below are ticked only when implemented and tested.

## Goals

- Live-first: load history, then apply streaming updates without flicker.
- Predictable data rules for duplicates, late events, gaps and reconnects.
- Portable core: data rules and scale math have no DOM dependency.
- Clean lifecycle: `destroy()` releases every listener and animation frame.

## Run locally

Requires Node 22 or newer.

```bash
npm install
```

Create a `.env` file in the project root (never commit it):

```
TWELVEDATA_KEY=your_key_here
```

Then run two terminals:

```bash
npm run server   # local proxy that holds the API key
npm run dev      # chart demo, open the printed URL
```

Other commands: `npm run check` (type-check), `npm test` (unit tests).

## Data source

History comes from the [Twelve Data](https://twelvedata.com/) REST API through a small local proxy (`server.mjs`), so the API key is never exposed in browser code. Live events are simulated by a mock feed so duplicates, late events and reconnects can be triggered on demand.

## Architecture (planned)

```
events -> data rules -> chart state -> scene -> canvas renderer
```

| Layer | Responsibility |
|---|---|
| `core/data` | bar store, update rules, reconnect reconciliation |
| `core/scale` | time, index and price to pixel mapping |
| `core/state` | pan, zoom, follow-live, crosshair |
| `render/canvas` | drawing only |
| `platform/web` | input, resize, animation frames |

## Features

- [ ] Candlestick rendering on canvas
- [ ] Real history loaded through the proxy
- [ ] Update rules: new bar, same bar, duplicate, late, gap
- [ ] Reconnect backfill
- [ ] Pan, zoom and crosshair (mouse and touch)
- [ ] Timeframe switching
- [ ] Data Integrity Lens: marks revised, backfilled and gap bars
- [ ] Higher-timeframe ghost candle
- [ ] `destroy()` cleanup verified by a test

## Known limitations

- The live feed is simulated, not a real WebSocket stream.
- Anything displayed in a browser is readable by the user; the design minimises exposure and does not claim protection.

## Documentation

Design decisions and trade-offs are recorded in [`docs/DECISIONS.md`](docs/DECISIONS.md).

## License

MIT
