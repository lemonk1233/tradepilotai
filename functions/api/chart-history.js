
import { createClient } from "@supabase/supabase-js";
import { getDMNDHistory } from "./dmnd-history.js";
const SOL = "So11111111111111111111111111111111111111112";
const USDC = "EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v";
const address = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
const inflight = new Map();

async function cached(key, ttl, work) {
  const hit = await caches.default.match(key);

  if (hit) return hit.json();

  if (inflight.has(key.url)) {
    return inflight.get(key.url);
  }

  const task = (async () => {
    const data = await work();

    await caches.default.put(
      key,
      Response.json(data, {
        headers: {
          "Cache-Control": `public, max-age=${ttl}`
        }
      })
    ).catch(() => {});

    return data;
  })();

  inflight.set(key.url, task);

  try {
    return await task;
  } finally {
    inflight.delete(key.url);
  }
}

async function getJson(url, headers = {}) {
  const r = await fetch(url, {
    headers: {
      Accept: "application/json",
      ...headers
    },
    signal: AbortSignal.timeout(10000)
  });

  if (!r.ok) {
    const e = new Error("Provider unavailable");
    e.status = r.status;
    throw e;
  }

  return r.json();
}

async function isPreviewAdmin(request, env) {
  if (
    new URL(request.url).hostname !==
    "nexus-terminal.tradepilotai.pages.dev"
  ) return false;

  const auth =
    request.headers.get("Authorization") || "";

  if (
    !auth.startsWith("Bearer ") ||
    !env.DMND_API_KEY && !env.DEXPLOIT_API_KEY
  ) return false;

  const client = createClient(
    env.VITE_SUPABASE_URL,
    env.VITE_SUPABASE_PUBLISHABLE_KEY,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false
      },
      global: {
        headers: { Authorization: auth }
      }
    }
  );

  const { data, error } =
    await client.auth.getUser(auth.slice(7));

  if (error || !data?.user) {
  console.log("AUTH CHECK FAILED", {
    code: error?.code || null,
    status: error?.status || null,
    hasUser: !!data?.user
  });
  return false;
}

  const result = await client
    .from("user_access")
    .select("access_type")
    .eq("user_id", data.user.id)
    .maybeSingle();

  console.log("ROLE CHECK", {
  errorCode: result.error?.code || null,
  foundRow: !!result.data,
  accessType: result.data?.access_type || null
});

return (
  !result.error &&
  result.data?.access_type === "admin"
);
}

async function dexploit(
  pair, token, limit, env, origin, period
) {
  const rate = await cached(
    new Request(
      origin + "/api/chart-history?internal=sol-usd-v47"
    ),
    120,
    async () => {
      const pairs = await getJson(
        `https://api.dexscreener.com/token-pairs/v1/solana/${SOL}`
      );

      const best = pairs
        .filter(p =>
          p.chainId === "solana" &&
          p.baseToken?.address === SOL &&
          p.quoteToken?.address === USDC &&
          Number(p.priceUsd) > 0
        )
        .sort((a, b) =>
          (b.liquidity?.usd || 0) -
          (a.liquidity?.usd || 0)
        )[0];

      const value = Number(best?.priceUsd);

      if (!Number.isFinite(value) || value <= 0) {
        throw new Error("SOL rate unavailable");
      }

      return { value };
    }
  );

  const u = new URL(
    "https://api.dexploit.dev/api/v1/candles/latest"
  );

  u.search = new URLSearchParams({
    pair_address: pair,
    timeframe: period === "minute" ? "5m" :
           period === "hour" ? "1h" : "1d",
    limit: String(limit)
  });

  const d = await getJson(u, {
    "X-API-Key": env.DEXPLOIT_API_KEY
  });

  if (
    !d.success ||
    d.stale !== false ||
    !Array.isArray(d.data)
  ) {
    throw new Error(
      "Dexploit data unavailable or stale"
    );
  }

  const bars = new Map();

  for (const c of d.data) {
    if (
      c.pair_address !== pair ||
      c.token_address !== token ||
      c.base_mint !== SOL ||
      c.timeframe !== (period === "minute" ? "5m" :
                 period === "hour" ? "1h" : "1d")
    ) continue;

    const t = Date.parse(c.timestamp) / 1000;

    const [o, h, l, cl] = [
      c.open,
      c.high,
      c.low,
      c.close
    ].map(v =>
      v == null ? NaN : Number(v) * rate.value
    );

    if (
      ![t, o, h, l, cl].every(Number.isFinite) ||
      t % (period === "minute" ? 300 :
     period === "hour" ? 3600 : 86400) !== 0 ||
      t > Date.now() / 1000 ||
      l <= 0 ||
      h < Math.max(o, cl) ||
      l > Math.min(o, cl)
    ) continue;

    const v = c.volume_sol == null
      ? NaN
      : Number(c.volume_sol) / 1e9 * rate.value;

    bars.set(t, [
      t, o, h, l, cl,
      Number.isFinite(v) && v >= 0 ? v : null
    ]);
  }

  if (bars.size < 2) {
    throw new Error("No matching token history");
  }

  return {
    source: "Dexploit",
    currency: "USD_ESTIMATED",
    data: {
      attributes: {
        ohlcv_list: [...bars.values()]
          .sort((a, b) => b[0] - a[0])
      }
    }
  };
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url);
  const q = u.searchParams;

  const pair = q.get("pair") || "";
  const token = q.get("token") || "";
  const period = q.get("period");
  const limit = q.get("limit") === "30" ? 30 : 48;

  const reply = (data, status = 200, extra = {}) =>
    Response.json(data, {
      status,
      headers: {
        "Cache-Control": "private, no-store",
        ...extra
      }
    });

  if (
    !address.test(pair) ||
    !address.test(token) ||
    !["minute", "hour", "day"].includes(period)
  ) {
    return reply({
      error: "Invalid chart parameters"
    }, 400);
  }

  const key = provider => new Request(
    `${u.origin}/api/chart-history?internal=${provider}-v47&pair=${pair}&token=${token}&period=${period}&limit=${limit}`
  );

  if (token !== SOL) {
    try {
      const isAdmin = await isPreviewAdmin(request, env);

console.log("CHART DIAGNOSTIC", {
  isAdmin,
  hasAuth: request.headers.has("Authorization"),
  dmndConfigured: !!env.DMND_API_KEY,
  dexploitConfigured: !!env.DEXPLOIT_API_KEY
});

if (isAdmin) {
        try {
  const dmndData = await cached(
    key("dmnd-v50"),
    120,
    () => getDMNDHistory(
      pair, token, period, limit, env
    )
  );

  return reply(dmndData);
} catch (e) {
  console.warn(
    "DMND history unavailable",
    e.status || e.message
  );
}
        const data = await cached(
          key("dexploit"),
          120,
          () => dexploit(
            pair, token, limit, env, u.origin, period
          )
        );

        return reply(data);
      }
    } catch (e) {
      console.warn(
        "Dexploit history unavailable",
        e.status || e.message
      );
    }
  }

  try {
    const data = await cached(
      key("gecko"),
      120,
      async () => {
        const url = new URL(
          `https://api.geckoterminal.com/api/v2/networks/solana/pools/${pair}/ohlcv/${period}`
        );

        url.search = new URLSearchParams({
          aggregate: period === "minute" ? "5" : "1",
          limit: String(limit),
          currency: "usd",
          token
        });

        const d = await getJson(url);

        if (
          !Array.isArray(
            d?.data?.attributes?.ohlcv_list
          )
        ) {
          throw new Error("Invalid candle data");
        }

        return {
          ...d,
          source: "GeckoTerminal",
          currency: "USD"
        };
      }
    );

    return reply(data);

  } catch (e) {
    return reply(
      { error: "Historical provider unavailable" },
      e.status === 429 ? 429 : 502,
      e.status === 429
        ? { "Retry-After": "120" }
        : {}
    );
  }
}
