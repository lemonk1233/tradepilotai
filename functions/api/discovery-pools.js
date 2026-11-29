export async function onRequestGet({ request }) {
  const cache = caches.default;
  const key = new Request(
    new URL("/api/discovery-pools", request.url)
  );

  const cached = await cache.match(key);
  if (cached) return cached;

  const pools = new Map();
  let limited = false;

  const paths = [
    "trending_pools?duration=5m&page=1",
    "trending_pools?duration=1h&page=1",
    "trending_pools?duration=1h&page=2",
    "new_pools?page=1"
  ];

  for (const path of paths) {
    try {
      const response = await fetch(
        `https://api.geckoterminal.com/api/v2/networks/solana/${path}`
      );

      if (response.status === 429) {
        limited = true;
        break;
      }

      if (!response.ok) continue;

      const data = await response.json();

      for (const pool of data.data || []) {
        const a = pool.attributes;
        if (a?.address) {
          pools.set(a.address, a);
        }
      }
    } catch {
      continue;
    }
  }

  const response = Response.json({
    pools: [...pools.values()],
    rateLimited: limited
  }, {
    headers: {
      "Cache-Control": "public, max-age=120"
    }
  });

  await cache.put(key, response.clone());

  return response;
}
