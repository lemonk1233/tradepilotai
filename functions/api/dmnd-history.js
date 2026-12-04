
const API = "https://api.dmnd.dev/api/v1";

const SOL =
  "So11111111111111111111111111111111111111112";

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
    `/tokens/${token}/pools`,
    {},
    env
  );

  const pool = pools.data?.find(
    p => p.pool_address === pair &&
         p.mint === token
  );

  if (!pool || pool.quote_mint !== SOL) {
    throw new Error("Unsupported pool currency");
  }

  const rate =
    Number(pool.liquidity_usd) /
    Number(pool.liquidity_sol);

  const rateAge =
    Date.now() - Date.parse(pool.sol_usd_updated_at);

  if (
    !Number.isFinite(rate) ||
    rate <= 0 ||
    !Number.isFinite(rateAge) ||
    rateAge < -30000 ||
    rateAge > 120000
  ) {
    throw new Error("SOL/USD rate unavailable");
  }

  const end =
    Math.floor(Date.now() / 1000 / seconds)
    * seconds;

  const start = end - limit * seconds;

  const result = await getDMND(
    `/ohlcv/${pair}`,
    {
      resolution,
      from: new Date(start * 1000).toISOString(),
      to: new Date(end * 1000).toISOString()
    },
    env
  );

  const bars = new Map();

  for (const c of result.data || []) {
    if (c.pool_address !== pair) continue;

    const time = Date.parse(c.bucket) / 1000;

    const [open, high, low, close] = [
      c.open,
      c.high,
      c.low,
      c.close
    ].map(v =>
      v == null ? NaN : Number(v) * rate
    );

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
    throw new Error("Insufficient candle history");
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
