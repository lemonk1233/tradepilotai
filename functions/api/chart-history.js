export async function onRequestGet({ request }) {
  const q = new URL(request.url).searchParams;
  const pair = q.get("pair") || "";
  const token = q.get("token") || "";
  const period = q.get("period");
  const limit = q.get("limit") === "30" ? 30 : 48;

  const address = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;

  if (
    !address.test(pair) ||
    !address.test(token) ||
    !["minute", "hour", "day"].includes(period)
  ) {
    return Response.json(
      { error: "Invalid chart parameters" },
      { status: 400 }
    );
  }

  const url = new URL(
    `https://api.geckoterminal.com/api/v2/networks/solana/pools/${pair}/ohlcv/${period}`
  );

  url.search = new URLSearchParams({
    aggregate: period === "minute" ? "5" : "1",
    limit: String(limit),
    currency: "usd",
    token
  }).toString();

  const key = new Request(
    new URL(
      `/api/chart-history?pair=${pair}&token=${token}&period=${period}&limit=${limit}`,
      request.url
    )
  );

  try {
    const cached = await caches.default.match(key);

    if (cached) return cached;

    const upstream = await fetch(url, {
      headers: {
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(10000)
    });

    if (!upstream.ok) {
      return Response.json(
        { error: "Historical provider unavailable" },
        { status: upstream.status === 429 ? 429 : 502 }
      );
    }

    const data = await upstream.json();

    if (!Array.isArray(data?.data?.attributes?.ohlcv_list)) {
      return Response.json(
        { error: "Invalid candle data" },
        { status: 502 }
      );
    }

    const response = Response.json(data, {
      headers: {
        "Cache-Control": "public, max-age=30"
      }
    });

    await caches.default
      .put(key, response.clone())
      .catch(() => {});

    return response;

  } catch {
    return Response.json(
      { error: "Historical provider unavailable" },
      { status: 502 }
    );
  }
}
