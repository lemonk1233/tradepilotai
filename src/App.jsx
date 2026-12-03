import React, { useState } from "react";
import { createPortal } from "react-dom";
import { supabase } from "./supabase";
import Login from "./Login";
import Admin from "./Admin";
import AccessGate from "./AccessGate";
import ResearchAssistant from "./ResearchAssistant";
import { loadPortfolio, savePortfolio } from "./portfolio";
import InstallApp from "./InstallApp";
const NEXUS_TERMINAL_CSS = `
.nt-shell button {transition:background .15s,border-color .15s;}
.nt-shell .nt-nav button {padding:10px 12px;font-size:12px;border-radius:6px;}
.nt-usage {display:flex;align-items:center;gap:14px;flex-wrap:wrap;}
.nt-usage p {margin:0;font-size:13px;}.nt-usage small{flex:1;min-width:180px;font-size:11px;}.nt-usage button{width:auto!important;margin:0!important;padding:9px 12px;}
.nt-workspace{display:grid;grid-template-columns:minmax(0,1fr) minmax(280px,330px);gap:12px;margin-top:18px;align-items:start;}
.nt-main,.nt-watch{min-width:0;background:#0c121b;border:1px solid #243244;border-radius:8px;overflow:hidden;}
.nt-section-title{padding:13px 15px;border-bottom:1px solid #243244;font-size:12px;font-weight:700;letter-spacing:1px;color:#42e6a4;display:flex;justify-content:space-between;gap:8px;}.nt-section-title small{font-weight:400;color:#94a3b8;letter-spacing:0;}
.nt-focus{border:0!important;border-radius:0!important;padding:16px!important;background:#0c121b!important;min-width:0;}.nt-focus h2{margin:12px 0;}.nt-focus button{border-radius:6px;font-size:12px;}.nt-price-row{display:flex;align-items:center;gap:12px;font-size:13px;}.nt-price-row button,.nt-chart-tools button,.nt-watch-tabs button{background:#141f2b;color:#e8eef7;border:1px solid #243244;border-radius:5px;padding:8px 12px;cursor:pointer;}.nt-chart-tools{display:flex;gap:6px;align-items:center;flex-wrap:wrap;}.nt-chart-area{overflow:hidden;}.nt-ohlc{color:#94a3b8;font-size:11px;min-height:18px;overflow-wrap:anywhere;}.nt-watch-tabs{display:flex;gap:5px;padding:10px;}.nt-watch-tabs button{flex:1;font-size:12px;}.nt-watch-tabs button[aria-pressed=true]{color:#42e6a4;border-color:#42e6a4;}.nt-watch-label{display:flex;justify-content:space-between;color:#94a3b8;font-size:11px;padding:10px 12px;border-bottom:1px solid #243244;}.nt-watch-row{display:flex;align-items:center;border-bottom:1px solid #1c2836;padding:4px;}.nt-watch-row.active{background:#142c29;border-left:2px solid #42e6a4;}.nt-watch-star{background:none;border:0;color:#42e6a4;font-size:18px;cursor:pointer;padding:7px;}.nt-watch-select{display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left;width:100%;min-width:0;padding:8px 5px;color:#e8eef7;background:none;border:0;cursor:pointer;}.nt-watch-select span{min-width:0;}.nt-watch-select span:last-child{text-align:right;flex-shrink:0;}.nt-watch-select strong{display:block;font-size:12px;}.nt-watch-select small{display:block;font-size:10px;color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:135px;}.nt-note,.nt-empty p{color:#94a3b8;font-size:12px;line-height:1.6;padding:12px;}.nt-empty{min-height:280px;display:grid;align-content:center;text-align:center;padding:20px;}.nt-empty p{padding:0;margin:5px;}
@media(max-width:850px){.nt-workspace{grid-template-columns:1fr;}.nt-watch{grid-row:1;max-height:330px;overflow:auto;}.nt-nav{gap:5px!important;}.nt-nav button{padding:8px 5px!important;font-size:10px!important;}.nt-usage{gap:8px;}.nt-focus{padding:10px!important;}}
.nt-shell{max-width:1800px!important}.nt-shell .nt-brand{margin:8px 0 12px!important;gap:10px!important}.nt-brand svg{width:36px;height:36px}.nt-brand h1{font-size:22px}.nt-brand h1+div{display:none}.nt-nav{margin-bottom:8px!important}.nt-shell .nt-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px!important;margin-top:10px!important;border-radius:6px!important}.nt-toolbar form{flex:1;min-width:240px;flex-wrap:nowrap!important}.nt-toolbar input{padding:8px!important;font-size:13px!important;min-width:80px!important}.nt-toolbar button{width:auto!important;margin:0!important;padding:9px 12px!important;font-size:11px!important;border-radius:5px!important}.nt-toolbar p{flex-basis:100%;margin:0!important;font-size:10px!important}.nt-shell .nt-usage{padding:8px 12px!important;margin-top:6px!important}.nt-shell .nt-intel{display:flex;align-items:center;gap:16px;flex-wrap:wrap;padding:8px 12px!important;margin-top:8px!important}.nt-intel h3,.nt-intel p{margin:0;font-size:11px!important}.nt-workspace{margin-top:8px;gap:8px;grid-template-columns:minmax(0,1fr) minmax(245px,300px)}.nt-watch{position:sticky;top:8px;max-height:75vh;overflow:auto}.nt-watch-row{padding:2px}.nt-watch-select{padding:6px 4px}.nt-watch-select .nt-token-id{text-align:left;flex:1}.nt-token-logo{width:23px;height:23px;border-radius:50%;object-fit:cover;flex-shrink:0;background:#243244}.nt-chart-area{position:relative}.nt-chart-area svg{height:auto!important;aspect-ratio: 2.25;min-height:240px}.nt-chart-wrap{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.nt-chart-wrap>button{width:auto!important;margin:0!important;padding:7px 10px!important}.nt-chart-wrap>.nt-timeframes{flex:1;min-width:150px;margin:0!important}.nt-chart-wrap>.nt-timeframes button{padding:7px!important}.nt-chart-wrap>.nt-chart-body{flex-basis:100%;min-width:0}.nt-nexus-summary{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px!important;margin:4px 0!important}.nt-nexus-summary h2{font-size:16px!important;margin:0!important}.nt-focus>h2{font-size:22px!important;margin:5px 0!important}.nt-focus>p{margin:5px 0}.nt-focus>button,.nt-focus>a{padding:8px!important}.nt-chart-tools{margin:5px 0}.nt-chart-tools button{padding:5px 9px}.nt-shell .nt-nav{position:sticky;top:0;z-index:5;background:#080c12;padding:4px 0}.nt-shell .nt-intro{font-size:11px;margin:4px 0}.nt-axis{font-size:10px;fill:#94a3b8}.nt-chart-body>p{margin:5px 0}.nt-chart-body>div{max-width:100%}
@media(max-width:850px){.nt-workspace{grid-template-columns:1fr}.nt-watch{position:static;grid-row:auto;max-height:340px}.nt-toolbar form{min-width:100%}.nt-chart-area svg{min-height:160px}.nt-shell .nt-nav{position:static}.nt-brand h1{font-size:18px}}


.nt-shell .nt-chart-wrap{border:0!important;padding:5px!important;margin-top:4px!important;border-radius:3px!important;background:#0a0e15!important}.nt-chart-wrap>.nt-timeframes button,.nt-chart-wrap>button{background:transparent!important;border:0!important;color:#94a3b8!important;box-shadow:none!important}.nt-chart-wrap>.nt-timeframes button[style*="rgb(23, 77, 59)"],.nt-chart-wrap>button[aria-pressed=true]{color:#42e6a4!important}.nt-chart-area svg{aspect-ratio:1.85!important;min-height:250px;max-height:61vh}.nt-chart-tools button{border:0;background:transparent;padding:5px 8px}.nt-chart-legend{display:flex;gap:12px;flex-wrap:wrap;font-size:10px;color:#94a3b8;padding:5px 8px}.nt-quick-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin:8px 0}.nt-quick-stats>div{background:#101822;padding:9px;border-radius:3px;min-width:0}.nt-quick-stats small{display:block;color:#94a3b8;font-size:11px;margin-bottom:4px}.nt-quick-stats strong{font-size:14px;overflow-wrap:anywhere}.nt-focus{padding:10px!important}.nt-main,.nt-watch{border-radius:4px!important}.nt-shell .nt-nav button{padding:8px!important;border-radius:4px!important}.nt-shell .nt-brand{margin:4px 0!important}.nt-focus>p{font-size:10px!important}.nt-chart-wrap>.nt-timeframes{flex:0 1 auto!important}.nt-chart-wrap>.nt-timeframes button{white-space:nowrap}.nt-chart-wrap .nt-chart-body{width:100%}.nt-chart-area{background:#0a0e15}.nt-chart-wrap .nt-nexus-summary{border-radius:4px!important}@media(max-width:850px){.nt-chart-area svg{min-height:190px;max-height:none}.nt-quick-stats strong{font-size:11px}.nt-chart-wrap>.nt-timeframes{flex:1 1 100%!important}}
`;
const API = "https://api.dexscreener.com";

const theme = {
  background: "#080c12",
  panel: "#101822",
  border: "#243244",
  green: "#42e6a4",
  text: "#e8eef7",
  muted: "#94a3b8",
};

const buttonStyle = {
  padding: "14px 20px",
  background: "#174d3b",
  color: theme.green,
  border: "1px solid #42e6a4",
  borderRadius: 10,
  fontWeight: "bold",
  cursor: "pointer",
};

function money(value) {
  if (value == null || !Number.isFinite(Number(value))) {
    return "N/A";
  }

  return Number(value).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });
}

function price(value) {
  if (value == null) return "N/A";

  const number = Number(value);
  if (!Number.isFinite(number)) return "N/A";
  if (number === 0) return "$0";
  if (number < 0.00000001) return "$" + number.toExponential(4);
  if (number < 1) return "$" + number.toFixed(10);

  return money(number);
}

function change(value) {
  if (value == null) return "N/A";
  const number = Number(value);
  return (number > 0 ? "+" : "") + number.toFixed(2) + "%";
}

function tokenAge(pair) {
  if (!pair.pairCreatedAt) return null;

  return Math.max(
    0,
    (Date.now() - pair.pairCreatedAt) / 86400000
  );
}

function formatAge(pair) {
  const age = tokenAge(pair);

  if (age === null) return "Unknown";
  if (age < 1) return Math.floor(age * 24) + " hours";
  return Math.floor(age) + " days";
}

function rugPullRisk(pair) {
  const warnings = [];
  const liquidity = Number(pair.liquidity?.usd || 0);
  const volume = Number(pair.volume?.h24 || 0);
  const change = Number(pair.priceChange?.h24 || 0);
  const age = tokenAge(pair);

  if (!liquidity) {
    warnings.push("Liquidity data unavailable");
  } else if (liquidity < 10000) {
    warnings.push("Very low liquidity");
  }

  if (age !== null && age < 1) {
    warnings.push("Token pair created less than 24 hours ago");
  }

  if (liquidity > 0 && volume / liquidity > 10) {
    warnings.push("Unusually high volume relative to liquidity");
  }

  if (Math.abs(change) > 50) {
    warnings.push("Extreme price volatility");
  }

  if (volume === 0) {
    warnings.push("No recorded 24-hour trading volume");
  }

  return warnings;
}
function analyze(pair) {
  const warnings = [];

  const liquidity = Number(pair.liquidity?.usd || 0);
  const volume = Number(pair.volume?.h24 || 0);
  const volume1h = Number(pair.volume?.h1 || 0);
  const volume6h = Number(pair.volume?.h6 || 0);
  const age = tokenAge(pair);

  if (liquidity === 0) {
    warnings.push("Missing liquidity data");
  } else if (liquidity < 10000) {
    warnings.push("Low liquidity");
  }

  if (liquidity > 0 && volume / liquidity > 10) {
    warnings.push("Unusually high volume/liquidity ratio");
  }

  if (Math.abs(pair.priceChange?.h24 || 0) > 40) {
    warnings.push("High price volatility");
  }

  if (volume === 0) {
    warnings.push("No reported 24h volume");
  }

  const previousHourlyVolume = (volume6h - volume1h) / 5;

  if (
    previousHourlyVolume > 0 &&
    volume1h > previousHourlyVolume * 2
  ) {
    warnings.push("Recent volume spike");
  }

  if (age !== null && age < 1) {
    warnings.push("Very recently created trading pair");
  }

  if (warnings.length === 0) {
    warnings.push("No basic warnings detected. Risk remains.");
  }

  return warnings;
}

function momentum(pair) {
  const periods = [
    ["5m", pair.priceChange?.m5],
    ["1h", pair.priceChange?.h1],
    ["6h", pair.priceChange?.h6],
    ["24h", pair.priceChange?.h24],
  ];

  const available = periods.filter(
    ([name, value]) =>
      value != null && Number.isFinite(Number(value))
  );

  const positive = available.filter(
    ([name, value]) => Number(value) > 0
  ).length;

  const negative = available.filter(
    ([name, value]) => Number(value) < 0
  ).length;

  let label = "MIXED MOMENTUM";
  let color = "#fbbf24";

  if (available.length < 2) {
    label = "INSUFFICIENT DATA";
    color = theme.muted;
  } else if (positive === available.length) {
    label = "POSITIVE RECENT MOMENTUM";
    color = theme.green;
  } else if (negative === available.length) {
    label = "NEGATIVE RECENT MOMENTUM";
    color = "#ff647c";
  }

  return {
    label,
    color,
    coverage: available.length,
  
    up: available.length > 0
      ? Math.round((positive / available.length) * 100)
      : null,
  
    down: available.length > 0
      ? Math.round((negative / available.length) * 100)
      : null,
  
    flat: available.length > 0
      ? Math.round(
          ((available.length - positive - negative)
            / available.length) * 100
        )
      : null,
  };
}



function MarketOutlook({ pair }) {
  const changes = ["m5", "h1", "h6", "h24"]
    .map(key => pair.priceChange?.[key])
    .filter(v => v != null && Number.isFinite(Number(v)))
    .map(Number);

  const up = changes.filter(v => v > 0).length;
  const down = changes.filter(v => v < 0).length;
  const flat = changes.filter(v => v === 0).length;
  const total = changes.length;

  const direction = total === 0
    ? "NO DATA"
    : up > down
    ? "UPWARD"
    : down > up
    ? "DOWNWARD"
    : "MIXED";

  const color = direction === "UPWARD"
    ? "#42e6a4"
    : direction === "DOWNWARD"
    ? "#ff647c"
    : "#94a3b8";

  const upPercent = total ? Math.round(up / total * 100) : 0;
  const downPercent = total ? Math.round(down / total * 100) : 0;
  const flatPercent = total ? Math.round(flat / total * 100) : 0;

  return (
    <div style={{
      background: "#080c12",
      border: "1px solid #243244",
      borderRadius: 12,
      padding: 20,
      marginTop: 20,
      marginBottom: 20
    }}>
      <div style={{
        color: "#42e6a4",
        fontSize: 12,
        fontWeight: "bold",
        letterSpacing: 2
      }}>
        MARKET OUTLOOK
      </div>

      <p style={{
        color: "#94a3b8",
        fontSize: 11
      }}>
        OBSERVED HISTORICAL DIRECTION
      </p>

      <h2 style={{
        color,
        fontSize: 30,
        margin: "10px 0"
      }}>
        {direction === "UPWARD" ? "↗ " :
         direction === "DOWNWARD" ? "↘ " : "→ "}
        {direction}
      </h2>

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        marginTop: 20
      }}>
        <div style={{ color: "#42e6a4" }}>
          <small>RISING</small>
          <h2>{upPercent}%</h2>
        </div>

        <div style={{ color: "#94a3b8" }}>
          <small>FLAT</small>
          <h2>{flatPercent}%</h2>
        </div>

        <div style={{ color: "#ff647c" }}>
          <small>FALLING</small>
          <h2>{downPercent}%</h2>
        </div>
      </div>

      <div style={{
        display: "flex",
        height: 9,
        borderRadius: 10,
        overflow: "hidden",
        background: "#243244"
      }}>
        <div style={{
          flex: up,
          background: "#42e6a4"
        }} />
        <div style={{
          flex: flat,
          background: "#94a3b8"
        }} />
        <div style={{
          flex: down,
          background: "#ff647c"
        }} />
      </div>

      <p style={{
        color: "#94a3b8",
        fontSize: 11
      }}>
        Historical timeframe agreement: {total}/4 available.
        These are not future probabilities.
      </p>

      <hr style={{
        border: 0,
        borderTop: "1px solid #243244",
        margin: "20px 0"
      }} />

    <p style={{
  color: "#94a3b8",
  fontSize: 12,
  lineHeight: 1.6
}}>
  Future price direction is uncertain.
  This analysis reflects historical market activity only.
</p>
    </div>
  );
}

function RugPullDetector({ pair }) {
  const warnings = rugPullRisk(pair);

  return (
    <div style={{
      background: "#101822",
      border: "1px solid #243244",
      borderRadius: 12,
      padding: 16,
      marginBottom: 20
    }}>
      <h3 style={{ color: "#ffb454", fontSize: 14 }}>
        RUG PULL RISK DETECTOR
      </h3>

      <h2 style={{ color: "#ffb454" }}>
        {warnings.length} Warning Signs
      </h2>

      {warnings.length === 0 && (
        <p>No warning signs detected by basic checks.</p>
      )}

      {warnings.map((warning, i) => (
        <p key={i} style={{ color: "#ff647c", fontSize: 13 }}>
          ⚠ {warning}
        </p>
      ))}

      <p style={{ color: "#94a3b8", fontSize: 12 }}>
        Mint authority: Unverified
      </p>

      <p style={{ color: "#94a3b8", fontSize: 12 }}>
        Holder concentration: Unverified
      </p>

      <p style={{ color: "#94a3b8", fontSize: 12 }}>
        Liquidity lock: Unverified
      </p>

      <p style={{ color: "#94a3b8", fontSize: 10 }}>
        Basic warning checks only. Cannot confirm
        whether a token is safe or a scam.
      </p>
    </div>
  );
}

let nexusStreamBusy = false;

function TokenChart({ pair, accessType, terminal = false }) {
  const [expanded, setExpanded] = useState(false);
  const [historicalPoints, setPoints] = useState([]);
  const [historySource, setHistorySource] = useState("GeckoTerminal");
  const [busy, setBusy] = useState(false);
  const [chartError, setChartError] = useState("");
  const [period, setPeriod] = useState("minute");
  const [indicator, setIndicator] = useState(terminal);
  const [clock, setClock] = useState(Date.now());
  React.useEffect(() => { const timer = setInterval(() => setClock(Date.now()), 15000); return () => clearInterval(timer); }, []);
  const [fullScreen, setFullScreen] = useState(false);
  const [updated, setUpdated] = useState(null);

  const [running, setRunning] = useState(false);
  const [liveBars, setLiveBars] = useState([]);
  const [status, setStatus] = useState("Feed stopped");
  const [lastUpdate, setLastUpdate] = useState(null);
  const [streamFresh, setStreamFresh] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
const enabled =
  expanded &&
  period === "minute" &&
  accessType === "admin" &&
  [
    "nexus-ai-indicator.tradepilotai.pages.dev",
    "nexus-terminal.tradepilotai.pages.dev"
  ].includes(window.location.hostname);
  React.useEffect(() => { if (!enabled) { setRunning(false); setLiveBars([]); } }, [enabled]);
  React.useEffect(() => {
    if (!running || !enabled) return;

    if (nexusStreamBusy) {
      setStatus("Close the other live chart first");
      setRunning(false);
      return;
    }

    nexusStreamBusy = true;

    let socket;
    let cancelled = false;
    let tokenIdentity = "";
    let retryTimer, watchdog, connectionTimer;
    let attempts = 0;
    const abort = new AbortController();
    function disconnectSocket() {
      clearTimeout(connectionTimer);
      clearTimeout(watchdog);
      if (socket) {
        socket.onopen = socket.onmessage = socket.onclose = socket.onerror = null;
        try { socket.close(); } catch {}
        socket = null;
      }
    }
    function retry(reason, permanent = false) {
      if (cancelled) return;
      disconnectSocket();
      clearTimeout(retryTimer);
      setStreamFresh(false);
      if (permanent || attempts >= 3) {
        setStatus(`${reason} · live feed stopped; snapshots available`);
        setRunning(false);
        return;
      }
      const delay = [10000, 30000, 60000][attempts++];
      setRetryCount(attempts);
      setStatus(`${reason} · reconnecting in ${delay / 1000}s`);
      retryTimer = setTimeout(connect, delay);
    }
    function armWatchdog() {
      clearTimeout(watchdog);
      watchdog = setTimeout(() => retry("No recent candle updates"), 90000);
    }

    setLiveBars([]);
    
    setLastUpdate(null);
    setStreamFresh(false);
    setRetryCount(0);
    setStatus("Connecting...");

    async function connect() {
      if (cancelled) return;
      setStatus("Connecting...");
      try {
        const { data } = await supabase.auth.getSession();
        const token = data.session?.access_token;

        if (cancelled) return;

        if (!token) {
          retry("Please sign in again", true);
          return;
        }

        const response = await fetch("https://api.dexscreener.com/token-pairs/v1/solana/So11111111111111111111111111111111111111112", {signal: AbortSignal.any([abort.signal, AbortSignal.timeout(10000)])});
        if (!response.ok) throw new Error("SOL/USD rate unavailable");
        const pairs = await response.json();
        const sol = pairs.filter(p => p.baseToken?.address === "So11111111111111111111111111111111111111112" && Number(p.priceUsd)>0).sort((a,b)=>(b.liquidity?.usd||0)-(a.liquidity?.usd||0))[0];
        const rate = Number(sol?.priceUsd);
        if (!Number.isFinite(rate) || rate <= 0) throw new Error("SOL/USD rate unavailable");
        if (cancelled) return;
        const address = encodeURIComponent(pair.pairAddress);

        socket = new WebSocket(
          `wss://${window.location.host}/api/live-stream?pair=${address}`
        );

        connectionTimer = setTimeout(() => retry("Connection timed out"), 20000);
        socket.onopen = () => {
          if (cancelled) return;

          socket.send(JSON.stringify({
            type: "auth",
            token
          }));

          setStatus("Authenticating...");
        };

        socket.onmessage = event => {
          if (cancelled) return;

          try {
            const result = JSON.parse(event.data);

            if (result.error) {
              retry("Provider stream unavailable");
              return;
            }

            if (result.status === "connected" || result.status === "subscribed") {
              clearTimeout(connectionTimer);
              setStatus("Connected - waiting for trades");
              armWatchdog();
            }

            if (result.type !== "candle") return;

            const c = result.candle;

            if (
              c.pair_address !== pair.pairAddress ||
              c.timeframe !== "5m" ||
              c.token_address !== pair.baseToken.address ||
              c.base_mint !== "So11111111111111111111111111111111111111112"
            ) return;

            if (
              tokenIdentity &&
              tokenIdentity !== c.token_address
            ) return;

            const bar = {
              time: Date.parse(c.timestamp) / 1000,
              open: Number(c.open) * rate,
              high: Number(c.high) * rate,
              low: Number(c.low) * rate,
              close: Number(c.close) * rate,
              closed: c.is_closed === true
            };

            const age =
              Date.parse(result.received_at) -
              bar.time * 1000;

            if (
              !Number.isFinite(age) ||
              age < -30000 ||
              age > 600000 ||
              ![bar.time, bar.open, bar.high,
                bar.low, bar.close].every(Number.isFinite) ||
              bar.low <= 0 ||
              bar.high < Math.max(bar.open, bar.close) ||
              bar.low > Math.min(bar.open, bar.close)
            ) return;

            tokenIdentity = c.token_address;
            

            setLiveBars(previous => {
              const existing = previous.find(
                item => item.time === bar.time
              );

              if (existing?.closed && !bar.closed) {
                return previous;
              }

              return [
                ...previous.filter(
                  item => item.time !== bar.time
                ),
                bar
              ]
                .sort((a, b) => a.time - b.time)
                .slice(-48);
            });

            clearTimeout(connectionTimer);
            armWatchdog();
            setStreamFresh(true);
            setLastUpdate(new Date());
            setStatus("Receiving live candles");

          } catch {}
        };

        socket.onerror = () => {
          if (cancelled) return;
          retry("Connection error");
        };

        socket.onclose = event => {
          if (cancelled) return;
          retry(event.reason || "Stream disconnected", event.code === 1008);
        };

      } catch (error) {
        if (cancelled) return;
        retry("Live connection unavailable");
      }
    }

    connect();

    return () => {
      cancelled = true;
      nexusStreamBusy = false;
      clearTimeout(retryTimer);
      abort.abort();
      disconnectSocket();
      setStreamFresh(false);
    };

  }, [running, enabled, pair.pairAddress, pair.baseToken.address]);

  const [autoUpdate, setAutoUpdate] = useState(true);
  const [sample, setSample] = useState(null);
  const [pollStatus, setPollStatus] = useState("Waiting for price");
  const chartKey = `${pair.pairAddress}:${period}`;
  const bucketSeconds = period === "minute" ? 300 : period === "hour" ? 3600 : 86400;
  const confirmedPoints = React.useMemo(() => {
    const merged = new Map(historicalPoints.map(c => [c.time,c]));
    if (enabled) for (const bar of liveBars) {
      const existing = merged.get(bar.time);
      if (!existing || bar.closed || bar.time + 300 > Date.now()/1000) merged.set(bar.time,bar);
    }
    return [...merged.values()].sort((a,b)=>a.time-b.time).slice(-48);
  }, [historicalPoints,liveBars,enabled]);
  const liveActive = running && enabled && streamFresh;
  const latestLive = liveActive ? liveBars[liveBars.length-1] : null;
  const activeSample = autoUpdate && !liveActive && sample?.key === chartKey &&
    Date.now() - sample.receivedAt < 20000 &&
    sample.time === Math.floor(Date.now() / 1000 / bucketSeconds) * bucketSeconds ? sample : null;
  const points = React.useMemo(() => {
    if (!activeSample) return confirmedPoints;
    const last = confirmedPoints.at(-1);
    if (last && last.time > activeSample.time) return confirmedPoints;
    const base = last?.time === activeSample.time ? last : null;
    const open = base?.open ?? activeSample.open;
    const bar = {time:activeSample.time, open, high:Math.max(base?.high ?? open,activeSample.high),
      low:Math.min(base?.low ?? open,activeSample.low), close:activeSample.close,
      volume:null, closed:false, sampled:true};
    return [...confirmedPoints.filter(c=>c.time < bar.time),bar].slice(-48);
  }, [confirmedPoints,activeSample]);
  const green = "#42e6a4";
  const red = "#ff647c";
  const muted = "#94a3b8";
  const historyCooldown = React.useRef(0);
  async function historyFetch(url, options = {}) {
    if (accessType === "admin" && window.location.hostname === "nexus-terminal.tradepilotai.pages.dev") {
      const { data } = await supabase.auth.getSession();
      if (data.session?.access_token) {
        return fetch(url, {...options, headers: {Authorization: `Bearer ${data.session.access_token}`}});
      }
    }
    return fetch(url, options);
  }
  async function fetchChartWithRetry(url) {
    if (Date.now() < historyCooldown.current) throw new Error("Historical provider cooling down; automatic retry scheduled");
    const response = await historyFetch(url, {cache:"no-store"});
    if (response.status === 429) {
      const retry = Number(response.headers.get("Retry-After"));
      historyCooldown.current = Date.now() + Math.max(60000, Number.isFinite(retry) ? retry*1000 : 0);
      throw new Error("Historical provider rate limited; automatic retry scheduled");
    }
    return response;
  }
  async function loadChart(timeframe) {
    setRunning(false);
    setLiveBars([]);
    setExpanded(true);
    setPeriod(timeframe);
    setBusy(true);
    setChartError("");
    if (timeframe !== period) { setPoints([]); setHistorySource("GeckoTerminal"); setUpdated(null); }

    try {
      if (
  timeframe === "minute" &&
  pair.cachedCandles &&
  Date.now() - pair.candlesCachedAt < 60000
) {
  const values = (
    pair.cachedCandles.data?.attributes?.ohlcv_list || []
  )
    .map(c => ({
      time: Number(c[0]),
      open: Number(c[1]),
      high: Number(c[2]),
      low: Number(c[3]),
      close: Number(c[4]),
      volume: c[5] != null && Number.isFinite(Number(c[5])) && Number(c[5]) >= 0 ? Number(c[5]) : null
    }))
    .filter(c =>
      [c.time, c.open, c.high, c.low, c.close]
        .every(Number.isFinite) &&
      c.low > 0 &&
      c.high >= Math.max(c.open, c.close) &&
      c.low <= Math.min(c.open, c.close)
    )
    .sort((a, b) => a.time - b.time);

  if (values.length >= 25) {
    setPoints(values);
    setUpdated(new Date(pair.candlesCachedAt));
     setHistorySource(pair.cachedCandles.source || "GeckoTerminal");
    setBusy(false);
    return;
  }
}
      const response = await fetchChartWithRetry(
        `/api/chart-history?pair=${encodeURIComponent(pair.pairAddress)}&period=${timeframe}&aggregate=${timeframe === "minute" ? 5 : 1}&limit=48&currency=usd&token=${encodeURIComponent(pair.baseToken.address)}`
      );

      if (!response.ok) {
        throw new Error("Chart unavailable");
      }

      const data = await response.json();
      const candles = data.data?.attributes?.ohlcv_list || [];

      const values = candles
        .map(c => ({
          time: Number(c[0]),
          open: Number(c[1]),
          high: Number(c[2]),
          low: Number(c[3]),
          close: Number(c[4]),
      volume: c[5] != null && Number.isFinite(Number(c[5])) && Number(c[5]) >= 0 ? Number(c[5]) : null
        }))
        .filter(c =>
          [c.time,c.open,c.high,c.low,c.close].every(Number.isFinite) &&
          c.low > 0 &&
          c.high >= Math.max(c.open, c.close) &&
          c.low <= Math.min(c.open, c.close)
        )
        .sort((a, b) => a.time - b.time);

      if (values.length < 2) {
        throw new Error("Not enough historical data");
      }

      setPoints(values);
      setHistorySource(data.source || "GeckoTerminal");
      setUpdated(new Date());
    } catch (err) {
      setChartError("Historical candles are currently unavailable. Try another pool or timeframe. Live prices may still be available.");
    } finally {
      setBusy(false);
    }
  }

  React.useEffect(() => { if (terminal) loadChart("minute"); }, []);
  React.useEffect(() => {
    if (!terminal || !expanded || busy || !autoUpdate || liveActive) return;
    let stopped = false, timer, lastHistory = Date.now(), historyBusy = false;
    const controller = new AbortController();
    setSample(null);
    setPollStatus("Waiting for price");
    async function tick() {
      if (stopped) return;
      let delay = 5000;
      try {
        if (document.hidden) return;
        const response = await fetch(`${API}/latest/dex/pairs/solana/${encodeURIComponent(pair.pairAddress)}`, {cache:"no-store",signal:controller.signal});
        if (!response.ok) { if(response.status===429) delay=30000; throw new Error("Price refresh unavailable"); }
        const data = await response.json();
        const match = data.pairs?.find(p=>p.chainId==="solana" && p.pairAddress===pair.pairAddress && p.baseToken?.address===pair.baseToken.address);
        const value = Number(match?.priceUsd);
        if (!Number.isFinite(value) || value<=0) throw new Error("Price unavailable");
        if (stopped) return;
        const now=Date.now(), time=Math.floor(now/1000/bucketSeconds)*bucketSeconds;
        setClock(now);
        setSample(prev=>prev?.key===chartKey && prev.time===time ? {...prev,high:Math.max(prev.high,value),low:Math.min(prev.low,value),close:value,receivedAt:now} : {key:chartKey,time,open:value,high:value,low:value,close:value,receivedAt:now});
        setPollStatus("Price sampled");
        if (!historyBusy && now-lastHistory>=120000 && now>=historyCooldown.current) {
          lastHistory=now; historyBusy=true;
          void (async () => { try {
            const r=await historyFetch(`/api/chart-history?pair=${encodeURIComponent(pair.pairAddress)}&period=${period}&aggregate=${period==="minute"?5:1}&limit=48&currency=usd&token=${encodeURIComponent(pair.baseToken.address)}`,{cache:"no-store",signal:controller.signal});
            if (r.status===429) { const retry=Number(r.headers.get("Retry-After")); historyCooldown.current=Date.now()+Math.max(60000,Number.isFinite(retry)?retry*1000:0); }
            if (!r.ok) throw new Error("Historical refresh unavailable");
            const d=await r.json();
            const bars=(d.data?.attributes?.ohlcv_list||[]).map(c=>({time:Number(c[0]),open:Number(c[1]),high:Number(c[2]),low:Number(c[3]),close:Number(c[4]),volume:c[5]!=null&&Number.isFinite(Number(c[5]))&&Number(c[5])>=0?Number(c[5]):null})).filter(c=>[c.time,c.open,c.high,c.low,c.close].every(Number.isFinite)&&c.low>0&&c.high>=Math.max(c.open,c.close)&&c.low<=Math.min(c.open,c.close)).sort((a,b)=>a.time-b.time);
            if (!stopped && bars.length>=2) {setPoints(bars);setHistorySource(d.source || "GeckoTerminal");setUpdated(new Date());setChartError("");}
          } catch {if(!stopped) setPollStatus("Price sampled · history refresh delayed");} finally {historyBusy=false;} })();
        }
      } catch {if(!stopped){setSample(null);setPollStatus("Price refresh unavailable · retrying");}}
      finally {if(!stopped) timer=setTimeout(tick,delay);}
    }
    tick();
    return ()=>{stopped=true;clearTimeout(timer);controller.abort();};
  }, [terminal,expanded,busy,autoUpdate,liveActive,chartKey,bucketSeconds,pair.pairAddress,pair.baseToken.address,period]);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState(0);
  const [hover, setHover] = useState(null);
  function ema(values, length) {
    const k = 2 / (length + 1);
    return values.reduce(
      (previous, current) =>
        current * k + previous * (1 - k),
      values[0]
    );
  }

  function calculateSetup() {
    const seconds = period === "minute"
      ? 300
      : period === "hour" ? 3600 : 86400;

    const closed = confirmedPoints.filter(
      c => c.closed !== false && c.time + seconds <= clock / 1000
    );

    if (closed.length < 25) return null;

    const closes = closed.map(c => c.close);
    const current = closes[closes.length - 1];

    const fast = ema(closes, 9);
    const slow = ema(closes, 21);

    const ranges = closed.slice(1).map((c, i) =>
      Math.max(
        c.high - c.low,
        Math.abs(c.high - closed[i].close),
        Math.abs(c.low - closed[i].close)
      )
    ).slice(-14);

    const atr = ranges.reduce((a, b) => a + b, 0)
      / ranges.length;

    if (!Number.isFinite(atr) || atr <= 0) return null;

    const bullish = fast > slow && current > fast;
    const bearish = fast < slow && current < fast;

    const direction = bullish
      ? "BULLISH"
      : bearish ? "BEARISH" : "NEUTRAL";

    const entryLow = current - atr * 0.5;
    const entryHigh = current - atr * 0.2;
    const target = current + atr * 1.5;
    const stop = current - atr * 1.2;

    const latest = closed[closed.length - 1];

    const candleAge = clock / 1000 - (latest.time + seconds);

const continuous = closed.slice(-25).every((c, i, arr) =>
  i === 0 || c.time - arr[i-1].time === seconds
);
const fresh = candleAge >= 0 && candleAge < seconds * 2;

    const upper = current + atr * 1.5;
    const lower = current - atr * 1.5;
    const checks = [
      ["EMA 9 vs EMA 21", Math.sign(fast - slow)],
      ["Close vs EMA 9", Math.sign(current - fast)],
      ["Close vs EMA 21", Math.sign(current - slow)],
      ["Five-candle momentum", Math.sign(current - closes[closes.length - 6])]
    ];
    const validSetup = fresh && continuous && direction !== "NEUTRAL" && lower > 0 && Number(pair.liquidity?.usd || 0) >= 10000;

    return {
      direction,
      current,
      atr,
      fast,
      slow,
      entryLow,
      entryHigh,
      target,
      stop,
      validSetup, upper, lower, checks,
      continuous,
      fresh,
      time: latest.time + seconds,
      horizon: seconds * 6,
      scenario: bullish
        ? target
        : bearish
          ? Math.max(current - atr * 1.5, 0)
          : current
    };
  }

  const setup = calculateSetup();
  const [paperMode, setPaperMode] = useState(false);
  const paperSetup = setup?.validSetup && setup.direction === "BULLISH" &&
    historicalPoints.length >= 25 && !busy && !chartError &&
    setup.stop > 0 && setup.stop < setup.entryLow &&
    setup.entryLow < setup.entryHigh && setup.entryHigh < setup.target
    ? { ...setup, midpoint: (setup.entryLow + setup.entryHigh) / 2 } : null;
  const paperRR = paperSetup ? (paperSetup.target - paperSetup.midpoint) /
    (paperSetup.midpoint - paperSetup.stop) : null;
  const [showAverages, setShowAverages] = useState(true);
  const [cursor, setCursor] = useState(null);
  const averageSeries = length => {
    let previous;
    return points.map(c => { previous = previous === undefined ? c.close : previous + (c.close - previous) * 2 / (length + 1); return previous; });
  };
  const ema9 = averageSeries(9), ema21 = averageSeries(21);
  const maxVolume = Math.max(0, ...points.map(c => c.volume ?? 0));
  const lastClose = points.at(-1)?.close;
  const showPaper = indicator && paperMode && !!paperSetup;
  const showProjection = indicator && !paperMode && !!setup && setup.validSetup && !busy && !chartError;
  const showLevels = showProjection || showPaper;
  const historyEnd = showLevels ? 340 : 470;
  const candleWidth = (historyEnd - 20) / Math.max(points.length, 1);
  const chartValues = points.flatMap(c => [c.high, c.low]);
  if (showAverages) chartValues.push(...ema9, ...ema21);
  if (showProjection) chartValues.push(setup.upper, setup.lower, setup.current);
  if (showPaper) chartValues.push(paperSetup.entryLow, paperSetup.entryHigh, paperSetup.target, paperSetup.stop);

  const rawMin = points.length
    ? Math.min(...chartValues) : 0;

  const rawMax = points.length
    ? Math.max(...chartValues) : 1;

  const padding = (rawMax - rawMin || rawMax * 0.01 || 1)
    * 0.12;

  const min = rawMin - padding;
  const max = rawMax + padding;

  const getY = value =>
    230 - ((value - min) / (max - min || 1)) * 205;

  const formatPrice = value =>
    "$" + Number(value).toPrecision(5);

  const outlookColor = setup?.direction === "BULLISH"
    ? green
    : setup?.direction === "BEARISH"
      ? red
      : muted;

  return (
    <div className="nt-chart-component" style={{ marginBottom: 8 }}>
      {terminal && <div style={{margin:"8px 0"}}><strong style={{fontSize:27}}>{price(latestLive?.close ?? activeSample?.close ?? pair.priceUsd)}</strong><div style={{fontSize:11,color:muted}}>{activeSample ? "Latest sampled USD price" : latestLive ? "Streamed estimated USD price" : "Last scanner price"}</div></div>} 
      {!terminal && <button
        disabled={busy}
        onClick={() =>
          expanded ? setExpanded(false) : loadChart(period)
        }
        style={{ ...buttonStyle, width: "100%" }}
      >
        {expanded ? "HIDE PRICE CHART" : "VIEW PRICE CHART"}
      </button>}

      {expanded && ((content) =>
  fullScreen ? createPortal(content, document.body) : content
)(
      <div className={terminal && !fullScreen ? "nt-chart-wrap" : undefined} style={{
  background: "#080c12",
  border: "1px solid #243244",
  borderRadius: 12,
  padding: fullScreen ? 24 : 12,
  marginTop: fullScreen ? 0 : 12,
  position: fullScreen ? "fixed" : "relative",
  inset: fullScreen ? 0 : "auto",
  zIndex: fullScreen ? 9999 : "auto",
  overflowY: fullScreen ? "auto" : "visible",
width: fullScreen ? "100vw" : "auto",
height: fullScreen ? "100vh" : "auto",
maxWidth: "none",
boxSizing: "border-box",
color: "#e8eef7",
fontFamily: "Arial, sans-serif"
}}>

  <button
    onClick={() => setFullScreen(!fullScreen)}
    style={{
      ...buttonStyle,
      width: "100%",
      marginBottom: 12
    }}
  >
    {fullScreen
      ? "✕ CLOSE FULL SCREEN"
      : "⛶ EXPAND CHART"}
  </button>
        {fullScreen && (
  <div style={{ marginBottom: 16 }}>
    <div style={{
      color: "#94a3b8",
      fontSize: 13,
      letterSpacing: 2
    }}>
      NEXUS MARKET INTELLIGENCE
    </div>

    <h1 style={{
      fontSize: 30,
      margin: "8px 0"
    }}>
      {pair.baseToken.name} ({pair.baseToken.symbol})
      / {pair.quoteToken.symbol}
    </h1>

    <div style={{
      color: "#42e6a4",
      fontSize: 26,
      fontWeight: "bold"
    }}>
      {formatPrice(latestLive?.close ?? activeSample?.close ?? pair.priceUsd)}
    </div>

    <div style={{ color: "#94a3b8", fontSize: 12 }}>
      {latestLive ? "Last streamed price • estimated USD" : activeSample ? "Latest sampled USD price" : "Last scanner price"}
    </div>
  </div>
)}
        

          <button
            onClick={() => setIndicator(!indicator)}
            aria-pressed={indicator}
            style={{
              ...buttonStyle,
              width: "100%",
              marginBottom: 12,
              background: indicator ? "#174d3b" : "#101822",
              boxShadow: indicator
                ? "0 0 15px #42e6a422" : "none"
            }}
          >
            ✦ NEXUS INDICATOR {indicator ? "ON" : "OFF"}
          </button>

          <div className="nt-timeframes" style={{
            display: "flex",
            gap: 6,
            marginBottom: 12
          }}>
            {[
              ["minute", "5m"],
              ["hour", "1h"],
              ["day", "1D"]
            ].map(([value, label]) => (
              <button
                key={value}
                disabled={busy}
                onClick={() => loadChart(value)}
                style={{
                  ...buttonStyle,
                  flex: 1,
                  padding: 8,
                  background: period === value
                    ? "#174d3b" : "#101822"
                }}
              >
                {label}
              </button>
            ))}
          </div>

           <div className="nt-chart-body">
           {enabled && <div style={{marginBottom:12}}>
             <button disabled={busy} style={{...buttonStyle,width:"100%"}} onClick={() => { if (running) setStatus("Feed stopped"); setRunning(!running); }}>{running ? "STOP LIVE FEED" : "START LIVE FEED"}</button>
             <p style={{color:muted,fontSize:12}}>{status}{lastUpdate && ` • Last received ${lastUpdate.toLocaleTimeString()}`} • Private beta. Live USD prices estimated using SOL/USD at connection. {running && retryCount > 0 && ` • Reconnect ${retryCount}/3`}</p>
           </div>}
           <p style={{color:muted,fontSize:12}}>{historicalPoints.length ? (historySource === "DMND"
  ? "DMND historical candles · estimated USD"
  : historySource === "Dexploit"
  ? "Dexploit history · estimated USD using current SOL/USD rate"
  : "GeckoTerminal historical USD") : "Historical data not loaded"}{latestLive ? " + Dexploit estimated USD live candles" : ""}</p>
           {terminal && <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap",fontSize:11,margin:"6px 0"}}>
             <button style={{...buttonStyle,padding:"5px 9px",fontSize:11}} aria-pressed={autoUpdate} onClick={()=>{setAutoUpdate(v=>!v);setSample(null);}}>AUTO-UPDATE {autoUpdate?"ON":"OFF"}</button>
             <span style={{color:activeSample?green:muted}}>{!autoUpdate?"Paused":liveActive?"Stream active":activeSample?`● ${pollStatus} · ${new Date(activeSample.receivedAt).toLocaleTimeString()}`:pollStatus}</span>
             <span style={{color:muted}}>DexScreener snapshots ~5s; current candle estimated. History refresh ~120s. {historicalPoints.length ? `History: ${historicalPoints.length} candles from ${historySource}.` : "No historical candles loaded."}</span>
           </div>}
           {busy && <p>Loading market data...</p>}

          {chartError && (
            <div style={{color:"#fbbf24",fontSize:12,padding:8}}>{chartError} <button style={{...buttonStyle,padding:"5px 9px",fontSize:11}} disabled={busy} onClick={()=>loadChart(period)}>Retry history</button></div>
          )}

                    {indicator && <div style={{background:"#101822",border:`1px solid ${setup?.fresh && setup?.continuous ? outlookColor : "#243244"}`,borderRadius:6,padding:12,margin:"8px 0"}}>
            <small style={{color:muted,letterSpacing:1}}>NEXUS • HISTORICAL MOMENTUM</small>
            <h2 style={{margin:"5px 0",color:setup?.fresh && setup?.continuous ? outlookColor : muted}}>{busy ? "CHECKING DATA" : !setup ? "INSUFFICIENT DATA" : !setup.fresh ? "STALE DATA" : !setup.continuous ? "GAPS IN DATA" : setup.direction === "BULLISH" ? "↗ BULLISH BIAS" : setup.direction === "BEARISH" ? "↘ BEARISH BIAS" : "→ NEUTRAL"}</h2>
            <small style={{color:muted}}>Observed price direction, not a prediction. Rule-based; accuracy not validated.</small>
            {setup && setup.fresh && setup.continuous && <div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:8}}>{setup.checks.map(([label,sign])=><span key={label} style={{fontSize:11,color:sign>0?green:sign<0?red:muted,background:"#080c12",padding:"5px 8px",borderRadius:4}}>{sign>0?"↑":sign<0?"↓":"—"} {label}</span>)}</div>}
            {setup && !setup.fresh && <p style={{color:"#fbbf24",fontSize:12}}>Refresh market data. Scenarios are hidden until completed candles are fresh.</p>}
          </div>}
{indicator && <div style={{background:"#101822",border:"1px solid #243244",borderRadius:6,padding:12,margin:"8px 0"}}>
  <button style={{...buttonStyle,padding:"7px 12px",fontSize:12}} aria-pressed={paperMode} onClick={()=>setPaperMode(v=>!v)}>PAPER TRADE LAB {paperMode?"ON":"OFF"}</button>
  {paperMode && <>
    <p style={{fontSize:11,color:muted}}>Simulated long-position example only · not a buy/sell signal or a prediction.</p>
    {paperSetup ? <>
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(140px,1fr))",gap:8}}>
        {[["SIMULATED BUY / ENTRY",`${formatPrice(paperSetup.entryLow)} – ${formatPrice(paperSetup.entryHigh)}`,green],["SIMULATED SELL / TAKE PROFIT",formatPrice(paperSetup.target),"#60a5fa"],["SIMULATED STOP LOSS",formatPrice(paperSetup.stop),red],["REWARD / RISK",`${paperRR.toFixed(2)} : 1`,muted]].map(([label,value,color])=><div key={label} style={{padding:10,background:"#080c12",border:`1px solid ${color}`,borderRadius:5}}><small style={{color,fontSize:10}}>{label}</small><div style={{color,fontWeight:700,fontSize:14,marginTop:5,overflowWrap:"anywhere"}}>{value}</div></div>)}
      </div>
      <p style={{fontSize:11,color:muted}}>Illustrative ATR rules; ratio uses entry midpoint, excludes fees and slippage. Recalculates from completed candle data, not an active order. Stops are not guaranteed. {historySource === "Dexploit" || liveBars.length > 0 ? "USD levels are estimates." : "USD levels use available historical data."} No real trades placed.</p>
    </> : <p style={{fontSize:12,color:muted}}>Simulation unavailable: requires fresh, continuous completed candles, bullish historical momentum, valid positive levels and sufficient reported liquidity.</p>}
  </>}
</div>}
{historicalPoints.length > 0 && <p style={{fontSize:11,color:muted}}>{historicalPoints.length} historical candles · {new Date(historicalPoints[0].time*1000).toLocaleString()} – {new Date(historicalPoints.at(-1).time*1000).toLocaleString()} (candle start times)</p>}
{points.length > 0 && (
            <div className="nt-chart-area">
              <div className="nt-chart-tools"><button aria-pressed={showAverages} onClick={()=>setShowAverages(v=>!v)} style={{color:showAverages?green:muted}}>EMA 9 / 21 {showAverages?"ON":"OFF"}</button><button onClick={() => setZoom(z => Math.min(3,z+0.25))}>＋</button><button onClick={() => {setZoom(z => Math.max(1,z-0.25));setPan(0);}}>−</button><button onClick={() => {setZoom(1);setPan(0);}}>Reset view</button>{zoom > 1 && <input aria-label="Pan chart" type="range" min="0" max="100" value={pan} onChange={e=>setPan(Number(e.target.value))}/>}</div>
            <svg
  viewBox={`${(showLevels ? 730 : 575)*(1-1/zoom)*pan/100} 0 ${(showLevels ? 730 : 575)/zoom} 310`} preserveAspectRatio="none"
   onMouseMove={e=>{const r=e.currentTarget.getBoundingClientRect(); const x=((e.clientX-r.left)/r.width)*(showLevels?730:575)/zoom+(showLevels?730:575)*(1-1/zoom)*pan/100; setHover(points[Math.max(0,Math.min(points.length-1,Math.round((x-20)/candleWidth)))]); setCursor({x,y:(e.clientY-r.top)/r.height*310});}} onMouseLeave={()=>{setHover(null);setCursor(null);}}
  width="100%"
  style={{
    display: "block",
    height: fullScreen ? "65vh" : terminal ? "clamp(240px, 43vh, 520px)" : "auto"
  }}
>

              {Array.from({ length: 5 }, (_, i) => {
                const value = min + (max - min) * i / 4;
                return (
                  <g key={i}>
                    <line
                      x1="10"
                      x2="490"
                      y1={getY(value)}
                      y2={getY(value)}
                      stroke="#243244"
                      strokeOpacity="0.65"
                    />
                  </g>
                );
              })}

              {Array.from({length:7},(_,i)=><line key={`grid-v-${i}`} x1={20+i*75} x2={20+i*75} y1="15" y2="230" stroke="#243244" strokeOpacity="0.65" strokeWidth="0.6"/>)}
              {showAverages && [[ema9,"#78a5f5"],[ema21,"#f4c94c"]].map(([series,color],j)=><polyline key={j} points={series.map((v,i)=>`${20+i*candleWidth},${getY(v)}`).join(" ")} fill="none" stroke={color} strokeWidth="1.6"/>)}
              {maxVolume > 0 && points.map((c,i)=>c.volume != null && <rect key={`vol-${c.time}`} x={20+i*candleWidth-candleWidth*.35} y={281-c.volume/maxVolume*35} width={candleWidth*.7} height={c.volume/maxVolume*35} fill={c.close>=c.open?green:red} opacity=".42"/>)}
              <text x="12" y="242" fill={muted} fontSize="7">{maxVolume>0?(historySource === "Dexploit" ? "VOLUME (EST. USD)" : "VOLUME (USD)"):"VOLUME UNAVAILABLE"}</text>
              {lastClose != null && <g><line x1="10" x2="490" y1={getY(lastClose)} y2={getY(lastClose)} stroke={green} strokeDasharray="3 3" strokeWidth=".8"/>{zoom===1 && !showLevels && <><rect x="493" y={getY(lastClose)-7} width="81" height="14" rx="2" fill="#174d3b"/><text x="533" y={getY(lastClose)+3} textAnchor="middle" fontSize="8" fill={green}>{formatPrice(lastClose)}</text></>}</g>}
              {zoom === 1 && Array.from({length:5},(_,i)=>{const v=min+(max-min)*i/4;return <text key={`price-${i}`} x={showLevels?665:498} y={getY(v)+3} fill={muted} fontSize="9">{formatPrice(v)}</text>;})}
              {zoom === 1 && points.filter((_,i)=>i===0 || i===Math.floor(points.length/3) || i===Math.floor(points.length*2/3) || i===points.length-1).map(c=>{const i=points.indexOf(c);return <text key={`time-${c.time}`} x={20+i*candleWidth} y="295" fill={muted} fontSize="8" textAnchor={i===0?"start":"middle"}>{new Date(c.time*1000).toLocaleString(undefined,period==="minute"?{hour:"2-digit",minute:"2-digit"}:{month:"short",day:"numeric",...(period==="hour"?{hour:"2-digit"}:{})})}</text>;})}
              {showPaper && <g pointerEvents="none">
                <rect x="350" y={getY(paperSetup.entryHigh)} width="140" height={getY(paperSetup.entryLow)-getY(paperSetup.entryHigh)} fill={green} opacity=".22"/>
                {[[paperSetup.target,"PAPER TAKE PROFIT","#60a5fa",formatPrice(paperSetup.target)], [paperSetup.midpoint,"PAPER ENTRY ZONE",green,`${formatPrice(paperSetup.entryLow)} – ${formatPrice(paperSetup.entryHigh)}`], [paperSetup.stop,"PAPER STOP LOSS",red,formatPrice(paperSetup.stop)]].map(([v,label,color,value],i)=><g key={label}>
                  <line x1="350" x2="490" y1={getY(v)} y2={getY(v)} stroke={color} strokeDasharray="4 3"/>
                  <path d={`M490 ${getY(v)} L505 ${45+i*80} H515`} stroke={color} fill="none"/>
                  <rect x="515" y={27+i*80} width="138" height="36" rx="3" fill="#101822" stroke={color}/>
                  <text x="584" y={41+i*80} textAnchor="middle" fontSize="9" fill={color}>{label}</text>
                  <text x="584" y={55+i*80} textAnchor="middle" fontSize={i===1?8:11} fill={color}>{value}</text>
                </g>)}
                <text x="420" y="255" textAnchor="middle" fontSize="9" fill={muted}>Simulation only</text>
              </g>}
                             {showProjection && <g pointerEvents="none">
                 <rect x="350" y={getY(setup.upper)} width="140" height={getY(setup.current)-getY(setup.upper)} fill={green} opacity=".16"/>
                 <rect x="350" y={getY(setup.current)} width="140" height={getY(setup.lower)-getY(setup.current)} fill={red} opacity=".16"/>
                 {[[setup.upper,"UPPER SCENARIO",green],[setup.current,"REFERENCE",muted],[setup.lower,"LOWER SCENARIO",red]].map(([v,label,color],i)=><g key={label}>
                   <line x1="350" x2="490" y1={getY(v)} y2={getY(v)} stroke={color} strokeDasharray="4 3"/>
                   <path d={`M490 ${getY(v)} L505 ${45+i*80} H515`} stroke={color} fill="none"/>
                   <rect x="515" y={27+i*80} width="138" height="36" rx="3" fill="#101822" stroke={color}/>
                   <text x="584" y={41+i*80} textAnchor="middle" fontSize="10" fill={color}>{label}</text>
                   <text x="584" y={55+i*80} textAnchor="middle" fontSize="11" fill={color}>{formatPrice(v)}</text>
                 </g>)}
               </g>}
{fullScreen && Array.from({ length: 5 }, (_, i) => {
  const axisPrice = max - ((max - min) * i) / 4;
  const y = getY(axisPrice);

  return (
    <g key={`axis-${i}`}>
      <line
        x1="10"
        x2="490"
        y1={y}
        y2={y}
        stroke="#243244"
        strokeDasharray="3 5"
        opacity="0.5"
      />

      <text
        x="12"
        y={y - 5}
        fill="#94a3b8"
        fontSize="9"
        fontWeight="bold"
      >
        {formatPrice(axisPrice)}
      </text>
    </g>
  );
})}
              {points.map((c, i) => {
                const x = 20 + i * candleWidth;
                const color = c.close >= c.open
                  ? green : red;

                return (
                  <g key={c.time}>
                    <line
                      x1={x}
                      x2={x}
                      y1={getY(c.high)}
                      y2={getY(c.low)}
                      stroke={color}
                      strokeWidth="1.2"
                    />
                    <rect
                      x={x - candleWidth * 0.35}
                      y={Math.min(
                        getY(c.open), getY(c.close)
                      )}
                      width={candleWidth * 0.7}
                      height={Math.max(
                        Math.abs(
                          getY(c.open) - getY(c.close)
                        ), 1
                      )}
                      fill={color}
                      opacity={c.sampled ? 0.75 : 1}
                      rx="0.5"
                    />
                  </g>
                );
              })}

              {showProjection && (
                <g>
                  <line
                    x1="350"
                    x2="350"
                    y1="10"
                    y2="240"
                    stroke={muted}
                    strokeDasharray="3 4"
                  />

                  <text
                    x="350"
                    y="10"
                    fill={muted}
                    fontSize="9"
                    textAnchor="middle"
                  >
                    ILLUSTRATIVE
                  </text>

                  <path
                    d={`M 350 ${getY(setup.current)}
                        L 490 ${getY(setup.direction === "BULLISH" ? setup.upper : setup.lower)}`}
                    fill="none"
                    stroke={outlookColor}
                    strokeWidth="2"
                    strokeDasharray="6 5"
                  />

                  <circle
                    cx="490"
                    cy={getY(setup.direction === "BULLISH" ? setup.upper : setup.lower)}
                    r="3"
                    fill={outlookColor}
                  />

                  <text
                    x="420"
                    y="255"
                    fill={muted}
                    fontSize="9"
                    textAnchor="middle"
                  >
                    ATR illustration · not forecast
                  </text>
                </g>
              )}

              <text
                x="15"
                y="307"
                fill={muted}
                fontSize="10"
              >
                {latestLive ? (historicalPoints.length ? "Historical + streamed candles" : "Streamed candles only") : activeSample ? (historicalPoints.length ? "Historical + sampled candle" : "Sampled price only") : historicalPoints.length ? "Historical candles" : "Previously received stream candles"}
              </text>

              {cursor && cursor.x>=10 && cursor.x<=490 && cursor.y>=15 && cursor.y<=230 && <g pointerEvents="none"><line x1={cursor.x} x2={cursor.x} y1="15" y2="281" stroke="#94a3b8" strokeDasharray="3 3" strokeWidth=".6"/><line x1="10" x2="490" y1={cursor.y} y2={cursor.y} stroke="#94a3b8" strokeDasharray="3 3" strokeWidth=".6"/></g>}
            </svg>
            <div className="nt-chart-legend"><span style={{color:"#78a5f5"}}>{showAverages?"EMA 9":""}</span><span style={{color:"#f4c94c"}}>{showAverages?"EMA 21":""}</span><span>Dashed line: latest displayed price {activeSample ? "· sampled" : "· candle data"}</span></div>
            {terminal && <div className="nt-quick-stats">{[["Liquidity",pair.liquidity?.usd],["24h volume",pair.volume?.h24],["Market cap",pair.marketCap]].map(([label,value])=><div key={label}><small>{label}</small><strong>{money(value)}</strong></div>)}</div>}
            {hover && <div className="nt-ohlc">{new Date(hover.time*1000).toLocaleString()} · O {formatPrice(hover.open)} · H {formatPrice(hover.high)} · L {formatPrice(hover.low)} · C {formatPrice(hover.close)}</div>}
            </div>
          )}

          {showProjection && <div style={{background:"#101822",border:"1px solid #243244",borderRadius:6,padding:12,marginTop:8}}>
            <strong style={{fontSize:12,color:muted}}>HYPOTHETICAL VOLATILITY RANGE · ±1.5 ATR</strong>
            <div className="nt-quick-stats">{[["Upper",setup.upper,green],["Reference",setup.current,muted],["Lower",setup.lower,red]].map(([label,value,color])=><div key={label}><small>{label}</small><strong style={{color}}>{formatPrice(value)}</strong><small>{((value/setup.current-1)*100).toFixed(2)}%</small></div>)}</div>
            <small style={{color:muted}}>Based on completed candles through {new Date(setup.time*1000).toLocaleString()}. Range and dashed direction line are illustrative, not expected returns, trade instructions, or probabilities.</small>
          </div>}
          {indicator && setup && setup.fresh && setup.continuous && !showProjection && <p style={{color:muted,fontSize:12}}>No scenario shown: neutral momentum, insufficient liquidity, or invalid range.</p>}
          <button
            disabled={busy}
            onClick={() => loadChart(period)}
            style={{
              ...buttonStyle,
              width: "100%",
              marginTop: 12,
              fontSize: 11
            }}
          >
            ↻ REFRESH MARKET DATA
          </button>

          <p style={{
            color: muted,
            fontSize: 10,
            lineHeight: 1.5
          }}>
            Source: {historySource}. {historySource === "Dexploit" && "Historical USD values use a single recent SOL/USD conversion rate; momentum reflects SOL-denominated history. "}{latestLive && "Dexploit live prices use an approximate fixed SOL/USD rate for this session."}
            {updated && ` Retrieved: ${updated.toLocaleTimeString()}.`}
            {indicator && " Experimental rule-based indicator for research and simulated trading only. Not a trained AI forecast. Accuracy has not been validated."}
          </p>
        </div>
        </div>
      )}
    </div>
  );
}

function Dashboard({ userId, accessType, isPro, onUpgrade }) {
  const [usage, setUsage] = useState(null);
  const [usageError, setUsageError] = useState("");
  const requestBusy = React.useRef(false);
  async function readUsage() {
    const now = new Date();
    now.setUTCHours(0, 0, 0, 0);
    now.setUTCDate(now.getUTCDate() - (now.getUTCDay() + 6) % 7);
    const { data, error } = await supabase.from("weekly_usage")
      .select("token_searches,ai_discoveries")
      .eq("user_id", userId).eq("week_start", now.toISOString().slice(0, 10)).maybeSingle();
    if (error) throw error;
    setUsage({ searches_remaining: Math.max(0, 10 - (data?.token_searches ?? 0)),
      discoveries_remaining: Math.max(0, 15 - (data?.ai_discoveries ?? 0)) });
    setUsageError("");
  }
  React.useEffect(() => {
    if (isPro) return;
    const refresh = () => readUsage().catch(() => setUsageError("Usage unavailable. Refresh to retry."));
    refresh();
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, [userId, isPro]);
  async function consumeUsage(action) {
    if (isPro) return true;
    const { data, error } = await supabase.rpc("consume_weekly_usage", { p_action: action });
    if (error || !data || typeof data.allowed !== "boolean") {
      setUsageError("Could not verify your weekly allowance. Try again.");
      return false;
    }
    setUsage(data);
    setUsageError(data.allowed ? "" : "Weekly limit reached. Upgrade to Pro or wait until Monday UTC.");
    return data.allowed;
  }
  function LockedFeature({ name }) {
    return <div style={{ background: theme.panel, border: `1px solid ${theme.border}`, padding: 16, borderRadius: 12, margin: "12px 0" }}>
      <strong style={{color: theme.muted}}>🔒 {name} — PRO</strong>
      <button style={{...buttonStyle, width: "100%", marginTop: 12}} onClick={onUpgrade}>UPGRADE TO PRO</button>
    </div>;
  }
  const [activePage, setActivePage] = useState("scanner");
  const [virtualBalance, setVirtualBalance] = useState(1000);
const [portfolioReady, setPortfolioReady] = useState(false);
const [portfolioSyncError, setPortfolioSyncError] = useState("");
  
  const [refillAmount, setRefillAmount] = useState("1000");
  const [portfolioQuery, setPortfolioQuery] = useState("BONK");
const [portfolioTokens, setPortfolioTokens] = useState([]);
const [portfolioLoading, setPortfolioLoading] = useState(false);
const [portfolioError, setPortfolioError] = useState("");
async function refreshHoldings() {
  if (!isPro) return;
  if (!portfolioReady || portfolioSyncError) return;
  const updatedHoldings = await Promise.all(
    holdings.map(async holding => {
      try {
        const response = await fetch(
          `https://api.dexscreener.com/latest/dex/pairs/solana/${holding.pairAddress}`
        );

        if (!response.ok) return holding;

        const data = await response.json();
        const currentPrice = Number(data.pairs?.[0]?.priceUsd);

        if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
          return holding;
        }

        const currentValue = holding.quantity * currentPrice;

        return {
          ...holding,
          currentPrice,
          currentValue,
          profitLoss: currentValue - holding.invested,
          profitPercent:
            ((currentValue - holding.invested) /
              holding.invested) * 100
        };
      } catch {
        return holding;
      }
    })
  );

  saveHoldings(updatedHoldings);
  setPortfolioUpdated(new Date());
}

function virtualSell(index) {
  if (!isPro) return;
  if (!portfolioReady || portfolioSyncError) {
    alert("Portfolio unavailable. Please refresh the page.");
    return;
  }
  const holding = holdings[index];

  if (!holding) return;

  if (!Number.isFinite(holding.currentValue)) {
    alert("Refresh portfolio prices first.");
    return;
  }

  const sellValue = holding.currentValue;

  const newBalance = virtualBalance + sellValue;

  setVirtualBalance(newBalance);

  localStorage.setItem(
    "tradepilotBalance",
    String(newBalance)
  );

  const remainingHoldings = holdings.filter(
    (_, i) => i !== index
  );

  saveHoldings(remainingHoldings);
  addTransaction({
    type: "SELL",
    symbol: holding.symbol,
    amount: sellValue,
    price: holding.currentPrice
  });
}
function virtualBuy(pair) {
  if (!isPro) return;
  if (!portfolioReady || portfolioSyncError) {
    alert("Portfolio unavailable. Please refresh the page.");
    return;
  }
  const amount = Number(
    prompt("Enter an amount in virtual USD:")
  );

  const tokenPrice = Number(pair.priceUsd);

  if (!Number.isFinite(amount) || amount <= 0) {
    return;
  }

  if (amount > virtualBalance) {
    alert("Not enough virtual cash.");
    return;
  }

  if (!Number.isFinite(tokenPrice) || tokenPrice <= 0) {
    alert("Price unavailable.");
    return;
  }

  const newHolding = {
    name: pair.baseToken.name,
    symbol: pair.baseToken.symbol,
    address: pair.baseToken.address,
    pairAddress: pair.pairAddress,
    quantity: amount / tokenPrice,
    entryPrice: tokenPrice,
    invested: amount
  };

  const newBalance = virtualBalance - amount;

  setVirtualBalance(newBalance);

  localStorage.setItem(
    "tradepilotBalance",
    String(newBalance)
  );

  saveHoldings([...holdings, newHolding]);
  addTransaction({
    type: "BUY",
    symbol: pair.baseToken.symbol,
    amount: amount,
    price: tokenPrice
  });
}
async function searchPortfolioTokens() {
  if (!isPro) return;
  if (!portfolioQuery.trim()) return;

  setPortfolioLoading(true);
  setPortfolioError("");
  setPortfolioTokens([]);

  try {
    const response = await fetch(
      `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(portfolioQuery)}`
    );

    if (!response.ok) {
      throw new Error("Market data unavailable");
    }

    const data = await response.json();

    const results = (data.pairs || [])
      .filter(pair => pair.chainId === "solana")
      .filter(pair => Number(pair.priceUsd) > 0)
      .slice(0, 20);

    setPortfolioTokens(results);

    if (results.length === 0) {
      setPortfolioError("No matching tokens found.");
    }
  } catch (err) {
    setPortfolioError(err.message);
  } finally {
    setPortfolioLoading(false);
  }
}
const [holdings, setHoldings] = useState([]);
  React.useEffect(() => {
    if (!isPro || activePage !== "portfolio" || holdings.length === 0) {
      return;
    }
  
    const interval = setInterval(() => {
      refreshHoldings();
    }, 60000);
  
    return () => clearInterval(interval);
  }, [activePage, holdings, isPro]);
  const [portfolioUpdated, setPortfolioUpdated] = useState(null);
  const [transactions, setTransactions] = useState([]);
  React.useEffect(() => {
    let cancelled = false;
  
    setPortfolioReady(false);
    setPortfolioSyncError("");
  
    async function restorePortfolio() {
      try {
        const saved = await loadPortfolio(userId);
  
        if (cancelled) return;
  
        setVirtualBalance(saved.balance);
        setHoldings(saved.holdings);
        setTransactions(saved.transactions);
        setPortfolioReady(true);
      } catch (error) {
        if (!cancelled) {
          setPortfolioSyncError(error.message);
        }
      }
    }
  
    if (isPro) restorePortfolio();
  
    return () => {
      cancelled = true;
    };
  }, [userId, isPro]);
  const portfolioSaveQueue = React.useRef(Promise.resolve());

React.useEffect(() => {
  if (!isPro || !portfolioReady || !userId) return;

  portfolioSaveQueue.current = portfolioSaveQueue.current
    .catch(() => {})
    .then(async () => {
      try {
        await savePortfolio(
          userId,
          virtualBalance,
          holdings,
          transactions
        );

        setPortfolioSyncError("");
      } catch (error) {
        setPortfolioSyncError(error.message);
      }
    });
}, [
  userId,
  isPro,
  portfolioReady,
  virtualBalance,
  holdings,
  transactions
]);
  
  function addTransaction(transaction) {
    setTransactions(previous => {
      const updated = [
        {
          ...transaction,
          date: new Date().toISOString()
        },
        ...previous
      ];
  
      localStorage.setItem(
        "tradepilotTransactions",
        JSON.stringify(updated)
      );
  
      return updated;
    });
  }
  function saveHoldings(newHoldings) {
    setHoldings(newHoldings);
  
    localStorage.setItem(
      "tradepilotHoldings",
      JSON.stringify(newHoldings)
    );
  }
  
  function refillBalance() {
  if (!isPro) return;
    if (!portfolioReady || portfolioSyncError) {
      alert("Portfolio unavailable. Please refresh the page.");
      return;
    }
    const amount = Number(refillAmount);
  
    if (!Number.isFinite(amount) || amount < 1 || amount > 100000) {
      alert("Enter an amount between $1 and $100,000.");
      return;
    }
  
    const newBalance = virtualBalance + amount;
  
    setVirtualBalance(newBalance);
  
    localStorage.setItem(
      "tradepilotBalance",
      String(newBalance)
    );
  
    setRefillAmount("");
  }
  const [query, setQuery] = useState("BONK");
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [error, setError] = useState("");
  const [mode, setMode] = useState("search");
  const [category, setCategory] = useState("all");

  async function scanTokens(event) {
    event.preventDefault();

    if (!query.trim() || requestBusy.current) return;
    requestBusy.current = true;
    setLoading(true);
    setError("");
    setTokens([]);
    setMode("search");
    setCategory("all");

    try {
      if (!(await consumeUsage("search"))) return;
      const response = await fetch(
        `${API}/latest/dex/search?q=${encodeURIComponent(query)}`
      );

      if (!response.ok) {
        throw new Error("Search unavailable");
      }

      const data = await response.json();

      const results = (data.pairs || [])
        .filter((pair) => pair.chainId === "solana")
        .sort(
          (a, b) =>
            (b.liquidity?.usd || 0) -
            (a.liquidity?.usd || 0)
        )
        .slice(0, 20);

      setTokens(results);
      setLastUpdated(new Date());

      if (!results.length) {
        setError("No matching Solana trading pairs.");
      }
    } catch (err) {
      setError("Unable to retrieve market data. Try again.");
    } finally {
      requestBusy.current = false;
      setLoading(false);
    }
  }

async function discoverTokens(highActivity = false) {
  if (highActivity && !isPro) { onUpgrade(); return; }
  if (requestBusy.current) return;
  requestBusy.current = true;
  setLoading(true);
  setError("");
  setTokens([]);
  setMode("discovery");
  setCategory("all");

  try {
    if (!(await consumeUsage("discovery"))) return;
    async function getData(url) {
      try {
        const response = await fetch(url);
        if (!response.ok) return [];

        const data = await response.json();
        return Array.isArray(data)
          ? data
          : data.pairs || [];
      } catch {
        return [];
      }
    }

    const sources = await Promise.all([
      getData(`${API}/token-profiles/latest/v1`),
      getData(`${API}/token-boosts/latest/v1`),
      getData(`${API}/token-boosts/top/v1`)
    ]);

    const addresses = [...new Set(
      sources.flat()
        .filter(t => t.chainId === "solana")
        .map(t => t.tokenAddress)
        .filter(Boolean)
    )].slice(0, 120);

    const requests = [];

    for (let i = 0; i < addresses.length; i += 30) {
      requests.push(
        getData(
          `${API}/tokens/v1/solana/${addresses.slice(i, i + 30).join(",")}`
        )
      );
    }

    const keywords = [
      "BONK", "WIF", "POPCAT", "JUP",
      "SOL", "FARTCOIN", "PENGU",
      "MEW", "BOME", "PNUT",
      "GOAT", "MOODENG", "TRUMP",
      "RAY", "ORCA", "JTO",
      "PYTH", "PUMP", "DRIFT",
      "SOL/USDC"
    ];

    for (const keyword of keywords) {
      requests.push(
        getData(
          `${API}/latest/dex/search?q=${encodeURIComponent(keyword)}`
        )
      );
    }

    const pairs = (await Promise.all(requests)).flat();

if (highActivity === true) {
 try {
  const { data: sessionData } =
  await supabase.auth.getSession();

const accessToken = sessionData.session?.access_token;

if (!accessToken) {
  throw new Error("Please sign in again");
}

const response = await fetch(
  "/api/dexploit-discovery",
  {
    headers: {
      Authorization: `Bearer ${accessToken}`
    }
  }
);

  if (!response.ok) {
    throw new Error("Dexploit unavailable");
  }

  const data = await response.json();

  const mints = [...new Set(data.mints || [])]
  .filter(Boolean)
  .slice(0, 500);

  console.log("Dexploit candidates:", mints.length);
   pairs.length = 0;

  for (let i = 0; i < mints.length; i += 30) {
    const batch = mints.slice(i, i + 30);

    const extraPairs = await getData(
      `${API}/tokens/v1/solana/${batch.join(",")}`
    );

    pairs.push(...extraPairs);
  }

} catch (err) {
  pairs.length = 0;
throw new Error("Risk screening unavailable");
}
}
    const grouped = new Map();

    for (const pair of pairs) {
      if (pair.chainId !== "solana") continue;

      const address = pair.baseToken?.address;
      const liquidity = Number(pair.liquidity?.usd || 0);
      const volume = Number(pair.volume?.h24 || 0);
      const trades =
        Number(pair.txns?.h1?.buys || 0) +
        Number(pair.txns?.h1?.sells || 0);

      if (!address || liquidity < 10000) continue;
      if (!pair.pairCreatedAt) continue;
     const ageHours =
  (Date.now() - pair.pairCreatedAt) / 3600000;

if (ageHours < 3) continue;

if (highActivity === true) {
  if (ageHours > 48) continue;

  const recentTrades =
    Number(pair.txns?.m5?.buys || 0) +
    Number(pair.txns?.m5?.sells || 0);

  if (recentTrades < 5) continue;
  const buys = Number(pair.txns?.m5?.buys || 0);
const sells = Number(pair.txns?.m5?.sells || 0);

if (buys === 0 || sells === 0) continue;

const buyRatio = buys / recentTrades;

if (buyRatio > 0.85 || buyRatio < 0.15) continue;
if (Number(pair.volume?.h1 || 0) < 1000) continue;
}
      if (volume < 1000 || trades < 5) continue;
      if (!(Number(pair.priceUsd) > 0)) continue;

      const previous = grouped.get(address);

      if (
        !previous ||
        liquidity > Number(previous.liquidity?.usd || 0)
      ) {
        grouped.set(address, pair);
      }
    }

    const activityScore = (pair) => {
  const trades = highActivity === true
    ? pair.txns?.m5
    : pair.txns?.h1;

  return Number(trades?.buys || 0) +
    Number(trades?.sells || 0);
};

let discovered = [...grouped.values()]
  .sort((a, b) => activityScore(b) - activityScore(a))
  .slice(0, 60);

if (highActivity === true) {
  const checked = [];
console.log("Candidates before candle screening:", discovered.length);
  for (const pair of discovered.slice(0, 5)) {
    try {
      const response = await fetch(
        `/api/chart-history?pair=${pair.pairAddress}&period=minute&aggregate=5&limit=30&currency=usd&token=${pair.baseToken.address}`
      );

      if (response.status === 429) break;
      if (!response.ok) continue;

      const data = await response.json();

      const candles = (
        data.data?.attributes?.ohlcv_list || []
      )
        .filter(c => c[0] + 300 <= Date.now() / 1000)
        .sort((a, b) => a[0] - b[0])
        .slice(-25);

      if (candles.length < 25) continue;
      const continuous = candles.every(
  (c, i) =>
    i === 0 || c[0] - candles[i - 1][0] === 300
);

if (!continuous) continue;

const latest = candles[candles.length - 1];
const age = Date.now() / 1000 - (latest[0] + 300);

if (age < 0 || age >= 600) continue;

      const green = candles.filter(
        c => c[4] > c[1]
      ).length;

      const red = candles.filter(
        c => c[4] < c[1]
      ).length;

      console.log("Candle screening:", {
  greenRatio: green / candles.length,
  redRatio: red / candles.length
});

if (green / candles.length > 0.85) continue;
if (red / candles.length > 0.85) continue;

      checked.push({
  ...pair,
  cachedCandles: data,
  candlesCachedAt: Date.now()
});

    } catch {
      continue;
    }
  }

  discovered = checked;
}
if (highActivity === true) {
  console.log("Total pools retrieved:", pairs.length);
  console.log("Recent pool addresses:", new Set(
    pairs.filter(p =>
      p.pairCreatedAt &&
      Date.now() - p.pairCreatedAt >= 3 * 3600000 &&
      Date.now() - p.pairCreatedAt <= 18 * 3600000
    ).map(p => p.pairAddress)
  ).size);
  console.log("Qualified tokens:", discovered.length);
  console.table(
  [...new Map(
    pairs.filter(p =>
      p.chainId === "solana" &&
      p.pairCreatedAt &&
      Date.now() - p.pairCreatedAt >= 3 * 3600000 &&
      Date.now() - p.pairCreatedAt <= 18 * 3600000
    ).map(p => [p.pairAddress, p])
  ).values()].map(p => ({
    token: p.baseToken?.symbol,
    ageHours: (
      (Date.now() - p.pairCreatedAt) / 3600000
    ).toFixed(1),
    liquidity: p.liquidity?.usd || 0,
    volume1h: p.volume?.h1 || 0,
    volume24h: p.volume?.h24 || 0,
    trades5m:
      Number(p.txns?.m5?.buys || 0) +
      Number(p.txns?.m5?.sells || 0)
  }))
);
}
    setTokens(discovered);
    setLastUpdated(new Date());

    if (!discovered.length) {
      setError("No matching active tokens found.");
    }

  } catch (err) {
    console.error(err);
    setError("Discovery failed. Please try again.");
  } finally {
    requestBusy.current = false;
    setLoading(false);
  }
}
  const [selectedPair, setSelectedPair] = useState(null);
  const [watchIds, setWatchIds] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem(`tp-watch-${userId}`) || "[]"); return Array.isArray(saved) ? saved.filter(x => typeof x === "string").slice(0,50) : []; } catch { return []; }
  });
  function toggleWatch(pair) {
    setWatchIds(old => { const next = old.includes(pair.pairAddress) ? old.filter(x=>x!==pair.pairAddress) : [...old,pair.pairAddress].slice(0,50); try {localStorage.setItem(`tp-watch-${userId}`,JSON.stringify(next));} catch {} return next; });
  }
  const [watchOnly,setWatchOnly] = useState(false);
  const visibleTokens = tokens.filter((pair) => {
    const age = tokenAge(pair);

    if (category === "new") {
      return age !== null && age < 7;
    }

    if (category === "older") {
      return age !== null && age >= 7;
    }

    return true;
  });

  const displayedPairs = watchOnly ? visibleTokens.filter(p=>watchIds.includes(p.pairAddress)) : visibleTokens;
  const focusPair = displayedPairs.find(p=>p.pairAddress===selectedPair) || displayedPairs[0];
  return (
    <div
      style={{
        background: theme.background,
        color: theme.text,
        minHeight: "100vh",
        fontFamily: "Arial, sans-serif",
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <div className="nt-shell" style={{ maxWidth: 1640, margin: "auto" }}>
        <style>{NEXUS_TERMINAL_CSS}</style>
        <div
          style={{
            color: theme.green,
            fontSize: 12,
            letterSpacing: 3,
          }}
        >
          NEXUS TERMINAL / SOLANA
        </div>

       
<div className="nt-brand"
  style={{
    display: "flex",
    alignItems: "center",
    gap: 18,
    marginTop: 20,
    marginBottom: 15,
  }}
>
  <svg
    width="64"
    height="64"
    viewBox="0 0 64 64"
    style={{
      flexShrink: 0,
      filter: "drop-shadow(0 0 10px #42e6a433)",
    }}
  >
    <rect
      x="1"
      y="1"
      width="62"
      height="62"
      rx="15"
      fill="#0e231d"
      stroke="#42e6a4"
    />

    <path
      d="M13 18 H39 M26 18 V47 M35 36 L49 22 M39 22 H49 V32"
      stroke="#42e6a4"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </svg>

  <div>
    <h1 style={{ margin: 0, lineHeight: 1.1 }}>
      TRADEPILOT
      <span style={{ color: theme.green }}> AI</span>
    </h1>

    <div
      style={{
        color: "#81958e",
        fontSize: 11,
        letterSpacing: 4,
        marginTop: 8,
      }}
    >
      SOLANA / ANALYTICS
    </div>
  </div>
</div>
<div className="nt-nav" style={{ display: "flex", gap: 12, marginBottom: 24 }}> 
  <button
    style={{
      ...buttonStyle,
      flex: 1,
      background: activePage === "scanner"
        ? "#174d3b" : "#101822"
    }}
    onClick={() => setActivePage("scanner")}
  >
    MARKET SCANNER
  </button>

  <button
    style={{
      ...buttonStyle,
      flex: 1,
      background: activePage === "portfolio"
        ? "#174d3b" : "#101822"
    }}
    onClick={() => setActivePage("portfolio")}
  >
       {isPro ? "VIRTUAL PORTFOLIO" : "🔒 VIRTUAL PORTFOLIO"}
  </button>

  <button
    style={{
      ...buttonStyle,
      flex: 1,
      background: activePage === "assistant"
        ? "#174d3b" : "#101822"
    }}
    onClick={() => setActivePage("assistant")}
  >
    {isPro ? "✦ AI ASSISTANT" : "🔒 AI ASSISTANT"}
  </button>
</div>
<div style={{
  display: activePage === "scanner" ? "block" : "none"
}}>
        <p className="nt-intro" style={{ color: theme.muted }}>
          Live market research, momentum and risk analysis.
        </p>
<InstallApp />
{!isPro && <div className="nt-usage" style={{background: theme.panel, border: `1px solid ${theme.border}`, padding: 16, borderRadius: 12, marginTop: 12}}>
  <strong style={{color: theme.green}}>FREE PLAN</strong>
  <p>Token searches: {usage ? `${usage.searches_remaining}/10 left` : "Checking…"}</p>
  <p>AI discoveries: {usage ? `${usage.discoveries_remaining}/15 left` : "Checking…"}</p>
  <small style={{color: theme.muted}}>Resets Monday, midnight UTC. Each submitted search or discovery counts, even if market data is unavailable.</small>
  {usageError && <p role="alert" style={{color: "#ff7777"}}>{usageError}</p>}
  <button onClick={onUpgrade} style={{...buttonStyle, width: "100%", marginTop: 12}}>UPGRADE TO PRO — $10</button>
</div>}
        <div className="nt-toolbar"
          style={{
            background: theme.panel,
            border: `1px solid ${theme.border}`,
            borderRadius: 14,
            padding: 20,
            marginTop: 25,
          }}
        >
          <form
            onSubmit={scanTokens}
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap",
            }}
          >
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              id="token-search"
name="token-search"
aria-label="Search token name or address"
              placeholder="Search token name or address"
              style={{
                flex: 1,
                minWidth: 150,
                padding: 14,
                background: "#080c12",
                color: "white",
                border: `1px solid ${theme.border}`,
                borderRadius: 10,
                fontSize: 16,
              }}
            />

            <button
              type="submit"
              disabled={loading}
              style={buttonStyle}
            >
              SCAN TOKEN
            </button>
          </form>

          <button
  onClick={() => discoverTokens(false)}
  disabled={loading}
  style={{
    ...buttonStyle,
    width: "100%",
    marginTop: 15,
  }}
>
  {loading
    ? "RETRIEVING MARKET DATA..."
    : "✦ AI TOKEN DISCOVERY"}
</button>

<button
  onClick={() => discoverTokens(true)}
  disabled={loading}
  style={{
    ...buttonStyle,
    width: "100%",
    marginTop: 10,
    background: "#302710",
    color: "#facc15",
    border: "1px solid #eab308",
  }}
>
  {loading
    ? "RETRIEVING MARKET DATA..."
    : isPro ? "⚡ HIGH ACTIVITY DISCOVERY" : "🔒 HIGH ACTIVITY DISCOVERY — PRO"}
</button>

          <p
            style={{
              fontSize: 12,
              color: theme.muted,
              marginBottom: 0,
            }}
          >
            Discovery uses recent DexScreener profiles.
            Profiles may be promotional.
          </p>
        </div>

        {loading && (
  <div
    role="status"
    style={{
      textAlign: "center",
      padding: 30,
      marginTop: 20,
      background: "#0a1119",
      border: "1px solid #243244",
      borderRadius: 18,
    }}
  >
    <div className="scanner-loader" />

    <div
      style={{
        color: "#42e6a4",
        fontSize: 13,
        letterSpacing: 4,
        fontWeight: 600,
      }}
    >
      SCANNING NETWORK
    </div>

    <p
      style={{
        color: "#94a3b8",
        fontSize: 12,
      }}
    >
      Retrieving market data...
    </p>
  </div>
)}

{lastUpdated && (
  <div
    style={{
      color: "#94a3b8",
      fontSize: 11,
      letterSpacing: 1,
      marginTop: 18,
      textAlign: "right",
    }}
  >
    <span style={{ color: "#42e6a4" }}>◷ </span>
    LAST UPDATED: {lastUpdated.toLocaleTimeString()}
  </div>
)}

        {error && (
          <p style={{ color: "#ff647c" }}>{error}</p>
        )}

        {tokens.length > 0 && (
          <div className="nt-intel"
            style={{
              background: theme.panel,
              border: `1px solid ${theme.border}`,
              padding: 20,
              borderRadius: 14,
              marginTop: 20,
            }}
          >
            <h3 style={{ color: theme.green, marginTop: 0 }}>
              ◈ MARKET INTELLIGENCE
            </h3>

            <p>Trading pairs found: {tokens.length}</p>

            <p>
              Recently created pairs:{" "}
              {
                tokens.filter((pair) => {
                  const age = tokenAge(pair);
                  return age !== null && age < 7;
                }).length
              }
            </p>

            <p style={{ color: theme.muted, fontSize: 13 }}>
              Momentum describes past price movements.
              It does not predict future returns.
            </p>
          </div>
        )}

        {mode === "discovery" && tokens.length > 0 && (
          <div
            style={{
              display: "flex",
              gap: 8,
              flexWrap: "wrap",
              marginTop: 20,
            }}
          >
            {[
              ["all", "All Tokens"],
              ["new", "New Pairs"],
              ["older", "Older Pairs"],
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setCategory(value)}
                style={{
                  ...buttonStyle,
                  background:
                    category === value
                      ? "#174d3b"
                      : theme.panel,
                }}
              >
                {label}
              </button>
            ))}
          </div>
        )}

        <div className="nt-workspace">
          <main className="nt-main">
            <div className="nt-section-title">CHART WORKSPACE <small>USD · Historical candles</small></div>
            {!focusPair && <div className="nt-empty"><h2>Explore the market</h2><p>Search a token or use AI Token Discovery to load real market data.</p><p>No search allowance is spent until you submit a search or discovery.</p></div>}
          {(focusPair ? [focusPair] : []).map((pair) => {
            const index = tokens.indexOf(pair);
            const assessment = isPro ? analyze(pair) : [];
            const trend = momentum(pair);

            return (
              <div
                key={pair.pairAddress || index}
                className="nt-focus"
                style={{
                  background: theme.panel,
                  border: `1px solid ${theme.border}`,
                  borderRadius: 14,
                  padding: 20,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  {pair.info?.imageUrl && (
                    <img
                      src={pair.info.imageUrl}
                      alt=""
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: "50%",
                      }}
                    />
                  )}

                  <div>
                    <h3 style={{ margin: 0 }}>
                      {pair.baseToken?.name}
                    </h3>

                    <span style={{ color: theme.muted }}>
  {pair.baseToken?.symbol} /{" "}
  {pair.quoteToken?.symbol}
</span>

<div style={{
  color: theme.muted,
  fontSize: 11,
  marginTop: 6,
  overflowWrap: "anywhere"
}}>
  Token address: {pair.baseToken?.address || "Unavailable"}
</div>

<div style={{
  color: "#fbbf24",
  fontSize: 10,
  marginTop: 6
}}>
  Tokens with identical names may be different assets.
</div>
                  </div>
                </div>

                {mode === "search" && index === 0 && (
                  <p style={{ color: theme.green, fontSize: 12 }}>
                    ★ HIGHEST LIQUIDITY SEARCH RESULT
                  </p>
                )}

                <p style={{ color: theme.muted, fontSize: 12 }}>
                  Pair age: {formatAge(pair)}
                </p>

                <div className="nt-price-row"><button onClick={()=>toggleWatch(pair)} aria-label="Toggle watchlist">{watchIds.includes(pair.pairAddress) ? "★ Saved" : "☆ Watch"}</button><span style={{color:Number(pair.priceChange?.h24)>=0?theme.green:"#ff647c"}}>{change(pair.priceChange?.h24)} · 24h</span></div>
                

                <TokenChart key={pair.pairAddress} pair={pair} accessType={accessType} terminal />
                <a
  href={`https://dexscreener.com/solana/${pair.pairAddress}`}
  target="_blank"
  rel="noopener noreferrer"
  style={{
    ...buttonStyle,
    display: "block",
    textAlign: "center",
    textDecoration: "none",
    marginBottom: 12
  }}
>
  VIEW TOKEN RESEARCH ↗
</a>
<button
  onClick={async () => {
    try {
      await navigator.clipboard.writeText(
        pair.baseToken.address
      );
      alert("Token address copied!");
    } catch {
      alert("Unable to copy token address.");
    }
  }}
  style={{
    ...buttonStyle,
    width: "100%",
    marginBottom: 12
  }}
>
  COPY TOKEN ADDRESS
</button>
<button
  onClick={() => {
    if (!isPro) { onUpgrade(); return; }
    setPortfolioQuery(pair.baseToken.address);
    setActivePage("portfolio");
    window.scrollTo(0, 0);
  }}
  style={{
    ...buttonStyle,
    width: "100%",
    marginBottom: 12
  }}
>
  {isPro ? "EXPLORE IN VIRTUAL PORTFOLIO" : "🔒 EXPLORE IN VIRTUAL PORTFOLIO"}
</button>
<MarketOutlook pair={pair} />
{isPro ? <RugPullDetector pair={pair} /> : <LockedFeature name="Rug pull risk detector" />}
                <div
                  style={{
                    background: "#080c12",
                    padding: 14,
                    borderRadius: 10,
                    marginBottom: 15,
                  }}
                >
                  <div
                    style={{
                      color: theme.muted,
                      fontSize: 11,
                      marginBottom: 10,
                    }}
                  >
                    MARKET MOMENTUM
                  </div>

                  <b style={{ color: trend.color }}>
                    {trend.label}
                  </b>

                  {trend.coverage > 0 && (
  <div style={{ marginTop: 18, marginBottom: 18 }}>
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 8,
        fontSize: 12,
      }}
    >
      <div style={{ color: "#42e6a4" }}>
        POSITIVE
        <div style={{ fontSize: 24, fontWeight: 700 }}>
          {trend.up}%
        </div>
      </div>

      <div style={{ color: "#94a3b8" }}>
        FLAT
        <div style={{ fontSize: 24, fontWeight: 700 }}>
          {trend.flat}%
        </div>
      </div>

      <div style={{ color: "#ff647c" }}>
        NEGATIVE
        <div style={{ fontSize: 24, fontWeight: 700 }}>
          {trend.down}%
        </div>
      </div>
    </div>

    <div
      style={{
        display: "flex",
        height: 10,
        borderRadius: 20,
        overflow: "hidden",
        background: "#243244",
        marginTop: 12,
      }}
    >
      <div style={{
        flex: trend.up,
        background: "#42e6a4",
      }} />

      <div style={{
        flex: trend.flat,
        background: "#94a3b8",
      }} />

      <div style={{
        flex: trend.down,
        background: "#ff647c",
      }} />
    </div>

    <p style={{
      fontSize: 10,
      color: "#94a3b8",
      marginTop: 8,
    }}>
      Historical price movement, not future probability.
    </p>
  </div>
)}

                  <p
                    style={{
                      fontSize: 12,
                      color: theme.muted,
                    }}
                  >
                    Data coverage: {trend.coverage}/4 periods
                  </p>

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr 1fr",
                      gap: 10,
                    }}
                  >
                    {[
                      ["5m", pair.priceChange?.m5],
                      ["1h", pair.priceChange?.h1],
                      ["6h", pair.priceChange?.h6],
                      ["24h", pair.priceChange?.h24],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <span style={{ color: theme.muted }}>
                          {label}:{" "}
                        </span>

                        <b
                          style={{
                            color:
                              value == null
                                ? theme.muted
                                : value >= 0
                                ? theme.green
                                : "#ff647c",
                          }}
                        >
                          {change(value)}
                        </b>
                      </div>
                    ))}
                  </div>
                </div>

                <p>Liquidity: <b>{money(pair.liquidity?.usd)}</b></p>

                <p>Market cap: <b>{money(pair.marketCap)}</b></p>

                <p>5m volume: <b>{money(pair.volume?.m5)}</b></p>

                <p>1h volume: <b>{money(pair.volume?.h1)}</b></p>

                <p>6h volume: <b>{money(pair.volume?.h6)}</b></p>

                <p>24h volume: <b>{money(pair.volume?.h24)}</b></p>

                <div
                  style={{
                    borderTop: `1px solid ${theme.border}`,
                    paddingTop: 15,
                  }}
                >
                  <b style={{ color: "#fbbf24" }}>
                    RISK ANALYSIS
                  </b>

                  {!isPro && <LockedFeature name="Advanced risk analysis" />}
                  {assessment.map((warning, i) => (
                    <p
                      key={i}
                      style={{
                        color: "#fbbf24",
                        fontSize: 13,
                      }}
                    >
                      • {warning}
                    </p>
                  ))}
                </div>
              </div>
            );
          })}
          </main>
          <aside className="nt-watch">
            <div className="nt-section-title">MARKET WATCH <small>{visibleTokens.length} pairs</small></div>
            <div className="nt-watch-tabs"><button aria-pressed={!watchOnly} onClick={()=>setWatchOnly(false)}>Results</button><button aria-pressed={watchOnly} onClick={()=>setWatchOnly(true)}>★ Saved ({watchIds.length})</button></div>
            <div className="nt-watch-label"><span>Token / pair</span><span>Price · 24h</span></div>
            {displayedPairs.map(p=><div className={`nt-watch-row ${focusPair?.pairAddress===p.pairAddress?"active":""}`} key={p.pairAddress}><button className="nt-watch-star" aria-label="Toggle saved token" onClick={()=>toggleWatch(p)}>{watchIds.includes(p.pairAddress)?"★":"☆"}</button><button className="nt-watch-select" onClick={()=>setSelectedPair(p.pairAddress)}><>{p.info?.imageUrl ? <img className="nt-token-logo" src={p.info.imageUrl} alt="" loading="lazy" /> : <span className="nt-token-logo" aria-hidden="true" style={{display:"grid",placeItems:"center"}}>{p.baseToken?.symbol?.slice(0,1)}</span>}<span className="nt-token-id"><strong>{p.baseToken?.symbol}</strong><small>{p.quoteToken?.symbol} · {p.dexId || "Unknown DEX"}</small><small title={p.pairAddress}>{p.pairAddress?.slice(0,4)}…{p.pairAddress?.slice(-4)}</small></span></><span><strong>{price(p.priceUsd)}</strong><small style={{color:p.priceChange?.h24==null?theme.muted:Number(p.priceChange.h24)>=0?theme.green:"#ff647c"}}>{change(p.priceChange?.h24)}</small></span></button></div>)}
            {!displayedPairs.length && <p className="nt-note">{watchOnly?"Saved pairs appear here when included in your current search or discovery results.":"Search or discover tokens to populate this list."}</p>}
            <p className="nt-note">Prices are snapshots from your last scan. Saved pair IDs stay on this device. Search/discovery limits still apply.</p>
          </aside>
        </div>
        </div>               
        {activePage === "assistant" && (
  isPro ? <ResearchAssistant /> : <LockedFeature name="AI Assistant" />
)}
        {activePage === "portfolio" && !isPro && <LockedFeature name="Virtual Portfolio" />}
        {activePage === "portfolio" && isPro && (

<div style={{
    background: "#101822",
    border: "1px solid #243244",
    borderRadius: 16,
    padding: 24,
    marginBottom: 24
  }}>
    <h2 style={{ color: "#42e6a4" }}>
      VIRTUAL PORTFOLIO
    </h2>

    
    <div style={{
  background: "#080c12",
  border: "1px solid #243244",
  borderRadius: 12,
  padding: 18,
  marginBottom: 20
}}>
  <p style={{ color: "#94a3b8" }}>
    TOTAL VIRTUAL PORTFOLIO VALUE
  </p>

  <h2 style={{ fontSize: 32 }}>
    {(virtualBalance + holdings.reduce(
      (total, holding) =>
        total + (holding.currentValue ?? holding.invested),
      0
    )).toLocaleString("en-US", {
      style: "currency",
      currency: "USD"
    })}
  </h2>

  <p style={{ color: "#94a3b8" }}>
    Virtual holdings: {holdings.length}
  </p>
</div>
<p style={{ color: "#94a3b8" }}>
  AVAILABLE VIRTUAL CASH
</p>
    <h1 style={{ color: "#42e6a4", fontSize: 42 }}>
      {virtualBalance.toLocaleString("en-US", {
        style: "currency",
        currency: "USD"
      })}
    </h1>

    <input
      type="number"
      min="1"
      max="100000"
      value={refillAmount}
      onChange={e => setRefillAmount(e.target.value)}
      id="refill-amount"
name="refill-amount"
aria-label="Virtual balance refill amount"
      placeholder="Enter refill amount"
      style={{
        background: "#080c12",
        color: "#e8eef7",
        border: "1px solid #243244",
        borderRadius: 8,
        padding: 14,
        marginRight: 10
      }}
    />

    <button
      style={buttonStyle}
      onClick={refillBalance}
    >
      + REFILL BALANCE
    </button>

    <p style={{ color: "#94a3b8", fontSize: 12 }}>
      Add $1 to $100,000 in virtual USD per refill.
      No real money involved.
    </p>
    <hr style={{
  border: "none",
  borderTop: "1px solid #243244",
  margin: "25px 0"
}} />

<h2 style={{ color: "#42e6a4" }}>
  YOUR VIRTUAL HOLDINGS
</h2>
<details style={{
  background: "#080c12",
  border: "1px solid #243244",
  borderRadius: 12,
  padding: 16,
  marginBottom: 20
}}>
  <summary style={{
    color: "#42e6a4",
    cursor: "pointer",
    fontWeight: "bold"
  }}>
    VIRTUAL TRANSACTION HISTORY
  </summary>

  {transactions.length === 0 && (
    <p>No simulated transactions yet.</p>
  )}

  {transactions.map((transaction, i) => (
    <div key={i} style={{
      borderBottom: "1px solid #243244",
      padding: "12px 0"
    }}>
      <strong>{transaction.type} {transaction.symbol}</strong>

      <p>${transaction.amount.toFixed(2)} virtual USD</p>

      <small style={{ color: "#94a3b8" }}>
        {new Date(transaction.date).toLocaleString()}
      </small>
    </div>
  ))}
</details>
<button
  onClick={refreshHoldings}
  style={{
    ...buttonStyle,
    width: "100%",
    marginBottom: 20
  }}
>
  REFRESH PORTFOLIO PRICES
</button>
<p style={{
  color: "#94a3b8",
  fontSize: 12,
  textAlign: "center",
  marginBottom: 20
}}>
  {portfolioUpdated
    ? "Last refresh: " + portfolioUpdated.toLocaleTimeString()
    : "Prices not refreshed yet"}
</p>

<p style={{
  color: "#94a3b8",
  fontSize: 12
}}>
  Simulated values based on reported market
  prices, excluding fees and slippage.
</p>
<h3 style={{ color: "#42e6a4", marginTop: 24 }}>
  EXPLORE SOLANA TOKENS
</h3>

<div style={{
  display: "flex",
  gap: 10,
  marginBottom: 20
}}>
  <input
    value={portfolioQuery}
    onChange={e => setPortfolioQuery(e.target.value)}
    id="portfolio-token-search"
name="portfolio-token-search"
aria-label="Search tokens for virtual portfolio"
    placeholder="Search tokens..."
    style={{
      flex: 1,
      minWidth: 0,
      background: "#080c12",
      color: "#e8eef7",
      border: "1px solid #243244",
      borderRadius: 8,
      padding: 14
    }}
  />

  <button
    style={buttonStyle}
    onClick={searchPortfolioTokens}
    disabled={portfolioLoading}
  >
    {portfolioLoading ? "LOADING..." : "SEARCH"}
  </button>
</div>

{portfolioError && (
  <p style={{ color: "#ff647c" }}>
    {portfolioError}
  </p>
)}

{portfolioTokens.map(pair => (
  <div key={pair.pairAddress} style={{
    background: "#080c12",
    border: "1px solid #243244",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12
  }}>
    <h3>{pair.baseToken.name}</h3>
    <p>{pair.baseToken.symbol}</p>
    <h2>{price(pair.priceUsd)}</h2>
    <TokenChart pair={pair} accessType={accessType} />
    <button
  onClick={() => virtualBuy(pair)}
  style={{
    ...buttonStyle,
    width: "100%",
    marginTop: 10
  }}
>
  BUY WITH VIRTUAL CASH
</button>

<p style={{
  color: "#94a3b8",
  fontSize: 12
}}>
  Simulation only — no real transactions.
</p>
  </div>
))}
{holdings.length === 0 ? (
  <p style={{ color: "#94a3b8" }}>
    No simulated holdings yet.
  </p>
) : (
  holdings.map((holding, i) => (
    <div key={i} style={{
      background: "#080c12",
      border: "1px solid #243244",
      borderRadius: 12,
      padding: 16,
      marginBottom: 12
    }}>
      <h3>{holding.name}</h3>
      <p>Token: {holding.symbol}</p>
      <p>Virtual quantity: {holding.quantity}</p>
      <p>
  Original value: ${holding.invested.toFixed(2)}
</p>

<p>
  Updated value: ${
    (holding.currentValue ?? holding.invested).toFixed(2)
  }
</p>

<h3 style={{
  color: holding.profitLoss == null
    ? "#94a3b8"
    : holding.profitLoss >= 0
      ? "#42e6a4"
      : "#ff647c"
}}>
  {holding.profitLoss == null
    ? "Not refreshed yet"
    : `$${holding.profitLoss.toFixed(2)} (${holding.profitPercent.toFixed(2)}%)`}
</h3>
<button
  onClick={() => virtualSell(i)}
  style={{
    ...buttonStyle,
    background: "#3d1720",
    color: "#ff647c",
    border: "1px solid #ff647c",
    width: "100%",
    marginTop: 10
  }}
>
  SELL VIRTUAL HOLDING
</button>
    </div>
  ))
)}
  </div>
)}
<footer
  style={{
    marginTop: 50,
    paddingTop: 24,
    borderTop: "1px solid #243244",
  }}
>
  <div
    style={{
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: 15,
    }}
  >
    <div>
      <strong style={{
        color: "#42e6a4",
        letterSpacing: 2,
      }}>
        ◈ TRADEPILOT AI
      </strong>

      <p style={{
        color: "#94a3b8",
        fontSize: 11,
      }}>
        SOLANA MARKET INTELLIGENCE
      </p>
    </div>
  

    <div style={{
      color: "#94a3b8",
      fontSize: 12,
    }}>
      VERSION 4.0
    </div>
  </div>

  <p style={{
    color: "#94a3b8",
    fontSize: 11,
    lineHeight: 1.8,
  }}>
    Data provided by DexScreener.
    <br />
    Educational market research.
    Historical performance does not predict future results.
  </p>
  <a
  href="/policies.html"
  style={{
    display: "block",
    color: "#42e6a4",
    fontSize: 13,
    marginTop: 16,
    textDecoration: "underline"
  }}
>
  Privacy Policy | Terms of Service | Refund Policy
</a>
</footer>

      
    </div>
    </div>    
  );
}
export default function App() {
  const [session, setSession] = useState(null);
  const [accessType, setAccessType] = useState(null);
const [accessRefresh, setAccessRefresh] = useState(0);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showUpgrade, setShowUpgrade] = useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setAccessType(null);
    setShowAdmin(false);
    setShowUpgrade(false);
  
    if (!session?.user?.id) return;
  
    async function checkAccess() {
      try {
        const { data, error } = await supabase
          .from("user_access")
          .select("access_type")
          .eq("user_id", session.user.id)
          .maybeSingle();
  
        if (error) throw error;
  
        if (!cancelled) {
          setAccessType(data?.access_type || "none");
        }
      } catch (error) {
        if (!cancelled) {
          setAccessType("error");
        }
      }
    }
  
    checkAccess();
  
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, accessRefresh]);
  
  const [checking, setChecking] = useState(true);

  React.useEffect(() => {
    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((event, session) => {
        setSession(session);
        setChecking(false);
      });

    return () => subscription.unsubscribe();
  }, []);

  if (checking) {
    return (
      <div style={{
        background: "#080c12",
        color: "#42e6a4",
        minHeight: "100vh",
        padding: 30
      }}>
        Loading TradePilot AI...
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }
  if (accessType === null) {
  return (
    <div style={{
      background: "#080c12",
      color: "#42e6a4",
      minHeight: "100vh",
      padding: 30
    }}>
      Checking access permissions...
    </div>
  );
}

const sandboxPaidAccess =
  import.meta.env.VITE_ENABLE_SANDBOX_CHECKOUT === "true" &&
  import.meta.env.VITE_ENABLE_PRODUCTION_CHECKOUT !== "true" &&
  window.location.hostname === "ai-research-assistant.tradepilotai.pages.dev" &&
  accessType === "test_paid";

const isPro = ["admin", "free", "paid"].includes(accessType) || sandboxPaidAccess;
if (!isPro && accessType !== "none") {
  return <div style={{padding: 24, color: theme.text, background: theme.background}}>
    Access could not be verified. <button style={buttonStyle} onClick={() => setAccessRefresh(prev => prev + 1)}>RETRY</button>
    <button style={buttonStyle} onClick={() => supabase.auth.signOut()}>LOG OUT</button>
  </div>;
}
if (!isPro && showUpgrade) {
  return (
    <>
      <button style={{...buttonStyle, margin: 12}} onClick={() => setShowUpgrade(false)}>← BACK TO FREE PLAN</button>
      <AccessGate onRefresh={() => setAccessRefresh(prev => prev + 1)} />
    </>
  );
}
  if (accessType === "admin" && showAdmin) {
    return (
      <Admin onBack={() => setShowAdmin(false)} />
    );
  }

  return (
    <>
      <div style={{
        background: "#080c12",
        padding: "12px 28px",
        display: "flex",
        justifyContent: "flex-end"
      }}>
        <button
          onClick={async () => {
            const { error } = await supabase.auth.signOut();
            if (error) alert(error.message);
          }}
          style={{
            background: "#101822",
            color: "#42e6a4",
            border: "1px solid #42e6a4",
            borderRadius: 8,
            padding: "10px 18px",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          LOG OUT
        </button>
        {accessType === "admin" && (
  <button
    onClick={() => setShowAdmin(true)}
    style={{
      color: "#42e6a4",
      background: "#174d3b",
      border: "1px solid #42e6a4",
      borderRadius: 8,
      padding: "10px 18px",
      marginLeft: 12,
      fontWeight: "bold",
      cursor: "pointer"
    }}
  >
    ADMIN
  </button>
)}
      </div>
      <Dashboard
  key={session.user.id}
  userId={session.user.id}
  accessType={accessType}
  isPro={isPro}
  onUpgrade={() => setShowUpgrade(true)}
/>
    </>
  );
}
