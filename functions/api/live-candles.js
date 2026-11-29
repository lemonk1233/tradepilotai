export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  // Private preview test only
  if (
    url.hostname !==
    "nexus-ai-indicator.tradepilotai.pages.dev"
  ) {
    return new Response("Unavailable", { status: 403 });
  }

  if (!env.DEXPLOIT_API_KEY) {
    return Response.json(
      { error: "Missing API configuration" },
      { status: 500 }
    );
  }

  try {
    const upstream = await fetch(
      "https://ws.dexploit.dev/ws/ohlcv",
      {
        headers: {
          Upgrade: "websocket",
          Authorization: `Bearer ${env.DEXPLOIT_API_KEY}`
        }
      }
    );

    const socket = upstream.webSocket;

    if (!socket) {
      return Response.json(
        { error: "Stream connection failed" },
        { status: 502 }
      );
    }

    socket.accept();

    const result = await new Promise(resolve => {
      let finished = false;

      function finish(data) {
        if (finished) return;
        finished = true;
        clearTimeout(timer);

        try {
          socket.close(1000, "Test complete");
        } catch {}

        resolve(data);
      }

      const timer = setTimeout(() => {
        finish({ error: "Stream timed out" });
      }, 15000);

      socket.addEventListener("message", event => {
        try {
          const data = JSON.parse(event.data);

          if (data.type === "ohlcv") {
            finish({
              success: true,
              source: "Dexploit",
              received_at: new Date().toISOString(),
              candle: data
            });
          }

          if (data.error) {
            finish({ error: "Subscription rejected" });
          }
        } catch {}
      });

      socket.addEventListener("error", () => {
        finish({ error: "Stream error" });
      });

      socket.addEventListener("close", () => {
        finish({ error: "Stream disconnected" });
      });

      socket.send(JSON.stringify({
        op: "subscribe",
        pair_addresses: [
          "Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE"
        ],
        timeframes: ["5m"]
      }));
    });

    return Response.json(result, {
      headers: { "Cache-Control": "no-store" }
    });

  } catch {
    return Response.json(
      { error: "Live data unavailable" },
      { status: 502 }
    );
  }
}
