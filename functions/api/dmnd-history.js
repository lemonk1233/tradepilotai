
const API = "https://api.dmnd.dev/api/v1";

export async function getDMNDHistory(
  pair, token, period, limit, env
) {
  if (!env.DMND_API_KEY) {
    throw new Error("Missing DMND configuration");
  }

  const resolution =
    period === "minute" ? "5m" :
    period === "hour" ? "1h" : "1d";

  const seconds =
    period === "minute" ? 300 :
    period === "hour" ? 3600 : 86400;

  const end =
    Math.floor(Date.now() / 1000 / seconds)
    * seconds;

  const start = end - limit * seconds;

  const url = new URL(
    `${API}/tokens/${token}/ohlcv`
  );

  url.search = new URLSearchParams({
    api_key: env.DMND_API_KEY,
    resolution,
    from: new Date(start * 1000).toISOString(),
    to: new Date(end * 1000).toISOString()
  });

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const error = new Error("DMND unavailable");
    error.status = response.status;
    throw error;
  }

  const result = await response.json();
  const bars = new Map();

  for (const c of result.data || []) {
    if (
      c.pool_address !== pair ||
      c.usd_conversion_status !== "available"
    ) continue;

    const time = Date.parse(c.bucket) / 1000;

    const [open, high, low, close] = [
      c.open_usd,
      c.high_usd,
      c.low_usd,
      c.close_usd
    ].map(v => v == null ? NaN : Number(v));

    if (
      ![time, open, high, low, close]
        .every(Number.isFinite) ||
      time % seconds !== 0 ||
      time < start ||
      time >= end ||
      low <= 0 ||
      high < Math.max(open, close) ||
      low > Math.min(open, close)
    ) continue;

    bars.set(time, [
      time,
      open,
      high,
      low,
      close,
      null
    ]);
  }

  if (bars.size < 2) {
    throw new Error(
      "Insufficient matching USD candle history"
    );
  }

  return {
    source: "DMND",
    currency: "USD_ESTIMATED",
    data: {
      attributes: {
        ohlcv_list: [...bars.values()]
          .sort((a, b) => b[0] - a[0])
          .slice(0, limit)
      }
    }
  };
}
