
export async function onRequest(context) {
  const { request } = context;
  const url = new URL(request.url);

  if (
    url.hostname !== "nexus-terminal.tradepilotai.pages.dev" ||
    url.pathname !== "/api/chart-history" ||
    request.headers.get("Origin") !== "capacitor://localhost"
  ) {
    return context.next();
  }

  const headers = {
    "Access-Control-Allow-Origin": "capacitor://localhost",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Expose-Headers": "Retry-After"
  };

  if (request.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers
    });
  }

  const response = await context.next();
  const result = new Response(response.body, response);

  for (const [key, value] of Object.entries(headers)) {
    result.headers.set(key, value);
  }

  result.headers.append("Vary", "Origin");

  return result;
}
