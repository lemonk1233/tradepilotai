
const API = "https://api.dmnd.dev/api/v1";

async function getDMND(path, params, env) {
  const url = new URL(API + path);

  url.search = new URLSearchParams({
    ...params,
    api_key: env.DMND_API_KEY
  });

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000)
  });

  if (!response.ok) {
    const error = new Error("DMND unavailable");
    error.status = response.status;
    throw error;
  }

  return response.json();
}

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

  const pools = await getDMND(
  `/tokens/${token}/pools`, {}, env
);

const pool = {
  data: pools.data?.find(
    p =>
      p.pool_address === pair &&
      p.mint === token
  )
};

if (!pool.data?.quote_mint) {
  throw new Error("Pool token or currency mismatch");
}

  const now = Date.now();

  const result = await getDMND(
    `/ohlcv/${pair}`,
    {
      resolution,
      from: new Date(
        now - limit * seconds * 1000
      ).toISOString(),
      to: new Date(now).toISOString()
    },
    env
  );

  const bars = new Map();

  for (const c of result.data || []) {
    if (c.pool_address !== pair) continue;

    const time = Date.parse(c.bucket) / 1000;

    const [open, high, low, close] = [
      c.open, c.high, c.low, c.close
    ].map(v => v == null ? NaN : Number(v));

    if (
      ![time, open, high, low, close]
        .every(Number.isFinite) ||
      time % seconds !== 0 ||
      time > now / 1000 ||
      low <= 0 ||
      high < Math.max(open, close) ||
      low > Math.min(open, close)
    ) continue;

    const volume = c.volume_quote == null
      ? NaN : Number(c.volume_quote);

    bars.set(time, [
      time, open, high, low, close,
      Number.isFinite(volume) && volume >= 0
        ? volume : null
    ]);
  }

  if (bars.size < 2) {
    throw new Error("Insufficient candle history");
  }

  return {
    source: "DMND",
    currency: "QUOTE",
    quoteMint: pool.data.quote_mint || null,
    data: {
      attributes: {
        ohlcv_list: [...bars.values()]
          .sort((a, b) => b[0] - a[0])
          .slice(0, limit)
      }
    }
  };
}
