
import { createClient } from "@supabase/supabase-js";

export async function onRequestGet({ request, env }) {
  const reply = (data, status = 200) =>
    Response.json(data, {
      status,
      headers: { "Cache-Control": "no-store" }
    });

  if (
    new URL(request.url).hostname !==
    "nexus-terminal.tradepilotai.pages.dev"
  ) {
    return reply({ error: "Unavailable" }, 403);
  }

  try {
    const auth =
      request.headers.get("Authorization") || "";

    if (!auth.startsWith("Bearer ")) {
      return reply({ error: "Sign in required" }, 401);
    }

    const supabase = createClient(
      env.VITE_SUPABASE_URL,
      env.VITE_SUPABASE_PUBLISHABLE_KEY,
      {
        global: {
          headers: { Authorization: auth }
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    );

    const { data, error } =
      await supabase.auth.getUser(auth.slice(7));

    if (error || !data?.user) {
      return reply({ error: "Invalid login" }, 401);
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
      return reply({ error: "Admin required" }, 403);
    }

    if (!env.DMND_API_KEY) {
      return reply({ error: "Missing API key" }, 503);
    }

    const pool =
      "Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE";

    const url = new URL(
      `https://api.dmnd.dev/api/v1/ohlcv/${pool}`
    );

    const now = Date.now();

    url.searchParams.set("api_key", env.DMND_API_KEY);
    url.searchParams.set("resolution", "5m");

    url.searchParams.set(
      "from",
      new Date(now - 3600000).toISOString()
    );

    url.searchParams.set(
      "to",
      new Date(now).toISOString()
    );

    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

    const result = await response.json();

    return reply({
      success: response.ok,
      providerStatus: response.status,
      candles: response.ok
        ? result.data?.slice(-3)
        : null,
      candleCount: response.ok
        ? result.data?.length
        : 0
    });

  } catch {
    return reply({ error: "DMND test failed" }, 502);
  }
}
