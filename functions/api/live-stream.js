import { createClient } from "@supabase/supabase-js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  const allowedHosts = [
  "nexus-ai-indicator.tradepilotai.pages.dev",
  "nexus-terminal.tradepilotai.pages.dev"
];

if (!allowedHosts.includes(url.hostname)) {
  return new Response("Unavailable", { status: 403 });
}

  if (
    request.headers.get("Upgrade")?.toLowerCase() !==
    "websocket"
  ) {
    return new Response("WebSocket required", {
      status: 426
    });
  }

  if (request.headers.get("Origin") !== url.origin) {
    return new Response("Invalid origin", { status: 403 });
  }

  const pair = url.searchParams.get("pair");

  if (!pair || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pair)) {
    return new Response("Invalid pool", { status: 400 });
  }

  if (!env.DEXPLOIT_API_KEY) {
    return new Response("Missing configuration", {
      status: 500
    });
  }

  const [client, server] =
    Object.values(new WebSocketPair());

  server.accept();

  let upstream = null;
  let authenticated = false;
  let closed = false;

  function stop(code = 1000, reason = "Stream closed") {
    if (closed) return;
    closed = true;
    clearTimeout(authTimer);
    clearTimeout(sessionTimer);

    try {
      upstream?.close(1000, "Disconnected");
    } catch {}

    try {
      server.close(code, reason);
    } catch {}
  }

  const authTimer = setTimeout(() => {
    stop(1008, "Authentication timeout");
  }, 10000);

  const sessionTimer = setTimeout(() => {
    stop(1000, "Session ended");
  }, 300000);

  function send(data) {
    if (!closed && server.readyState === 1) {
      server.send(JSON.stringify(data));
    }
  }

  server.addEventListener("message", async event => {
    if (closed || authenticated) return;

    authenticated = true;

    try {
      const message = JSON.parse(event.data);

      if (
        message.type !== "auth" ||
        typeof message.token !== "string" ||
        message.token.length > 8192
      ) {
        stop(1008, "Invalid authentication");
        return;
      }

      const supabase = createClient(
        env.VITE_SUPABASE_URL,
        env.VITE_SUPABASE_PUBLISHABLE_KEY,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false
          },
          global: {
            headers: {
              Authorization: `Bearer ${message.token}`
            }
          }
        }
      );

      const { data, error } =
        await supabase.auth.getUser(message.token);

      if (closed) return;

      if (error || !data?.user) {
        stop(1008, "Invalid login");
        return;
      }

      const { data: access, error: accessError } =
        await supabase
          .from("user_access")
          .select("access_type")
          .eq("user_id", data.user.id)
          .maybeSingle();

      if (closed) return;

      if (
        accessError ||
        access?.access_type !== "admin"
      ) {
        stop(1008, "Private beta access required");
        return;
      }

      clearTimeout(authTimer);

      const response = await fetch(
        "https://ws.dexploit.dev/ws/ohlcv",
        {
          headers: {
            Upgrade: "websocket",
            Authorization:
              `Bearer ${env.DEXPLOIT_API_KEY}`
          }
        }
      );

      upstream = response.webSocket;

      if (!upstream) {
        send({ error: "Stream connection failed" });
        stop(1011, "Connection failed");
        return;
      }

      upstream.accept();

      if (closed) {
        upstream.close(1000, "Disconnected");
        return;
      }

      upstream.addEventListener("message", event => {
        try {
          const candle = JSON.parse(event.data);

          if (candle.error) {
            send({ error: "Provider stream error" });
            stop(1011, "Provider error");
            return;
          }

          if (candle.status === "subscribed") {
            send({ status: "subscribed" });
          }

          if (
            candle.type === "ohlcv" &&
            candle.pair_address === pair &&
            candle.timeframe === "5m"
          ) {
            const age =
              Date.now() - Date.parse(candle.timestamp);

            if (
              !Number.isFinite(age) ||
              age < -30000 ||
              age > 600000
            ) return;

            send({
              type: "candle",
              source: "Dexploit",
              received_at: new Date().toISOString(),
              candle
            });
          }
        } catch {}
      });

      upstream.addEventListener("close", () => {
        stop(1011, "Provider disconnected");
      });

      upstream.addEventListener("error", () => {
        stop(1011, "Provider connection error");
      });

      upstream.send(JSON.stringify({
        op: "subscribe",
        pair_addresses: [pair],
        timeframes: ["5m"]
      }));

      send({ status: "connected" });

    } catch {
      send({ error: "Live stream unavailable" });
      stop(1011, "Stream unavailable");
    }
  });

  server.addEventListener("close", () => stop());
  server.addEventListener("error", () => stop());

  return new Response(null, {
    status: 101,
    webSocket: client
  });
}
