import React, { useState } from "react";

export default function InstallApp() {
  const [open, setOpen] = useState(false);

  const installed =
    window.navigator.standalone === true ||
    window.matchMedia("(display-mode: standalone)").matches;

  if (installed) return null;

  return (
    <div style={{ margin: "16px 0" }}>
      <button
        onClick={() => setOpen(!open)}
        style={{
          width: "100%",
          padding: "14px",
          background: "#12382c",
          color: "#42e6a4",
          border: "1px solid #42e6a4",
          borderRadius: 12,
          fontWeight: "bold",
          fontSize: 15,
          cursor: "pointer"
        }}
      >
        ↓ INSTALL TRADEPILOT AI
      </button>

      {open && (
        <div style={{
          background: "#101822",
          color: "#e8eef7",
          padding: 18,
          borderRadius: 12,
          marginTop: 10,
          lineHeight: 1.8
        }}>
          <strong>Install TradePilot AI</strong>
          <p>1. Open this website in Safari.</p>
          <p>2. Tap the Share button.</p>
          <p>3. Select Add to Home Screen.</p>
          <p>4. Enable Open as Web App and tap Add.</p>
        </div>
      )}
    </div>
  );
}
