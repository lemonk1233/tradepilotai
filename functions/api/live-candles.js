import { createClient } from "@supabase/supabase-js";

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);

  if (
    url.hostname !==
    "nexus-ai-indicator.tradepilotai.pages.dev"
  ) {
    return new Response("Unavailable", { status: 403 });
  }

  const authorization =
    request.headers.get("Authorization") || "";

  if (!authorization.startsWith("Bearer ")) {
    return Response.json(
      { error: "Please sign in" },
      { status: 401 }
    );
  }

  try {
    const supabase = createClient(
      env.VITE_SUPABASE_URL,
      env.VITE_SUPABASE_PUBLISHABLE_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        },
        global: {
          headers: { Authorization: authorization }
        }
      }
    );

    const { data, error } =
      await supabase.auth.getUser(
        authorization.slice(7)
      );

    if (error || !data?.user) {
      return Response.json(
        { error: "Invalid login" },
        { status: 401 }
      );
    }

    const { data: access, error: accessError } =
      await supabase
        .from("user_access")
        .select("access_type")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (
      accessError ||
      access?.access_type !== "admin"
    ) {
      return Response.json(
        { error: "Private beta access required" },
        { status: 403 }
      );
    }

    if (!env.DEXPLOIT_API_KEY) {
      return Response.json(
        { error: "Missing API configuration" },
        { status: 500 }
      );
    }

    const pair = url.searchParams.get("pair") ||
      "Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE";

    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(pair)) {
      return Response.json(
        { error: "Invalid pool address" },
        { status: 400 }
      );
    }

    const upstream = await fetch(
      "https://ws.dexploit.dev/ws/ohlcv",
      {
        headers: {
          Upgrade: "websocket",
          Authorization:
            `Bearer ${env.DEXPLOIT_API_KEY}`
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
          socket.close(1000, "Complete");
        } catch {}

        resolve(data);
      }

      const timer = setTimeout(() => {
        finish({ error: "Stream timed out" });
      }, 15000);

      socket.addEventListener("message", event => {
        try {
          const data = JSON.parse(event.data);

          if (
            data.type === "ohlcv" &&
            data.pair_address === pair &&
            data.timeframe === "5m"
          ) {
            const age =
              Date.now() - Date.parse(data.timestamp);

            if (
              !Number.isFinite(age) ||
              age < -30000 ||
              age > 600000
            ) {
              finish({ error: "Market data is stale" });
              return;
            }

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

      try {
        socket.send(JSON.stringify({
          op: "subscribe",
          pair_addresses: [pair],
          timeframes: ["5m"]
        }));
      } catch {
        finish({ error: "Subscription failed" });
      }
    });

    return Response.json(result, {
      status: result.success ? 200 : 502,
      headers: {
        "Cache-Control": "no-store"
      }
    });

  } catch {
    return Response.json(
      { error: "Live data unavailable" },
      { status: 502 }
    );
  }
}
