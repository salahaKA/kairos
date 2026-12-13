import http from "node:http";

const KEY = process.env.TWELVEDATA_KEY;
if (!KEY) {
  console.error("Missing TWELVEDATA_KEY in .env");
  process.exit(1);
}

http
  .createServer(async (req, res) => {
    res.setHeader("Access-Control-Allow-Origin", "*");
    const url = new URL(req.url, "http://localhost");
    if (url.pathname !== "/history") {
      res.statusCode = 404;
      return res.end("not found");
    }

    const symbol = url.searchParams.get("symbol") || "EUR/USD";
    const interval = url.searchParams.get("interval") || "1min";
    const size = url.searchParams.get("size") || "200";
    const api =
      `https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}` +
      `&interval=${encodeURIComponent(interval)}&outputsize=${encodeURIComponent(size)}` +
      `&timezone=UTC&apikey=7398a29bb0714d628a15f7f8b2d3b05e`;

    try {
      const r = await fetch(api);
      res.setHeader("Content-Type", "application/json");
      res.end(await r.text());
    } catch {
      res.statusCode = 502;
      res.end(JSON.stringify({ error: "upstream failed" }));
    }
  })
  .listen(8787, () => console.log("API proxy on http://localhost:8787"));
