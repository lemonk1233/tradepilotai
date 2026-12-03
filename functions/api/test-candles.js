import { createClient } from "@supabase/supabase-js";

export async function onRequestGet({ request, env }) {
  const headers = { "Cache-Control": "no-store" };
  const reply = (data, status = 200) =>
    Response.json(data, { status, headers });

  if (new URL(request.url).hostname !==
      "nexus-terminal.tradepilotai.pages.dev") {
    return reply({ error: "Unavailable" }, 403);
  }

  try {
    const authorization =
      request.headers.get("Authorization") || "";

    if (!authorization.startsWith("Bearer ")) {
      return reply({ error: "Sign in required" }, 401);
    }

    const supabase = createClient(
      env.VITE_SUPABASE_URL,
      env.VITE_SUPABASE_PUBLISHABLE_KEY,
      {
        global: {
          headers: { Authorization: authorization }
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    );

    const { data, error } = await supabase.auth.getUser(
      authorization.slice(7)
    );

    if (error || !data?.user) {
      return reply({ error: "Invalid login" }, 401);
    }

    const { data: access, error: accessError } =
      await supabase.from("user_access")
        .select("access_type")
        .eq("user_id", data.user.id)
        .maybeSingle();

    if (accessError || access?.access_type !== "admin") {
      return reply({ error: "Admin required" }, 403);
    }

    if (!env.DEXPLOIT_API_KEY) {
      return reply({ error: "Missing API key" }, 503);
    }

    const url = new URL(
      "https://api.dexploit.dev/api/v1/candles/latest"
    );

    url.searchParams.set(
      "pair_address",
      "Czfq3xZZDmsdGdUyrNLtRhGc47cXcZtLG4crryfu44zE"
    );
    url.searchParams.set("timeframe", "5m");
    url.searchParams.set("limit", "3");

    const response = await fetch(url, {
      headers: {
        "X-API-Key": env.DEXPLOIT_API_KEY
      },
      signal: AbortSignal.timeout(10000)
    });

    return reply({
      success: response.ok,
      providerStatus: response.status,
      candles: response.ok ? await response.json() : null
    });

  } catch {
    return reply({ error: "Test failed" }, 502);
  }
}
