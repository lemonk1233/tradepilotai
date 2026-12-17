import React, { useState } from "react";
import { supabase } from "./supabase";

const suggestions = [
  "Did I overtrade today?",
  "What was my biggest mistake?",
  "How was my risk management?",
  "What should I practice next?"
];

const panel = {
  background: "#101822",
  border: "1px solid #243244",
  borderRadius: 16,
  padding: 20
};

const button = {
  background: "#174d3b",
  color: "#42e6a4",
  border: "1px solid #42e6a4",
  borderRadius: 8,
  padding: "12px 16px",
  cursor: "pointer",
  fontWeight: 600
};

async function prepareImage(file) {
  if (!["image/png", "image/jpeg", "image/webp"]
       .includes(file.type)) {
    throw new Error("Use JPG, PNG or WebP images.");
  }

  if (file.size > 12000000) {
    throw new Error("Each original image must be under 12 MB.");
  }

  const url = URL.createObjectURL(file);

  try {
    const img = new Image();

    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = reject;
      img.src = url;
    });

    const scale = Math.min(
      1,
      2200 / Math.max(img.width, img.height)
    );

    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL("image/jpeg", 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}
function CoachResponse({ content }) {
  function formatBold(text) {
    return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**")
        ? <strong key={i}>{part.slice(2, -2)}</strong>
        : part
    );
  }

  return (
    <div style={{ marginTop: 12 }}>
      {content.trim().split(/\r?\n/).map((line, i) => {
        const text = line.trim();

        if (!text) {
          return <div key={i} style={{ height: 8 }} />;
        }

        if (/^#{1,6}\s/.test(text)) {
          return (
            <h3 key={i} style={{
              color: "#42e6a4",
              fontSize: 18,
              margin: "18px 0 8px"
            }}>
              {formatBold(text.replace(/^#+\s*/, ""))}
            </h3>
          );
        }

        return (
          <div key={i} style={{
            marginBottom: 6,
            lineHeight: 1.7
          }}>
            {formatBold(text.replace(/^[-*]\s+/, "• "))}
          </div>
        );
      })}
    </div>
  );
}
export default function TradingCoach({ onBack }) {
  const [images, setImages] = useState([]);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState(null);

  async function upload(event) {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (!files.length || busy || uploading || messages.length) return;

    setError("");
    setUploading(true);

    try {
      if (images.length + files.length > 3) {
        throw new Error("Upload up to 3 screenshots.");
      }

      const prepared = await Promise.all(
        files.map(prepareImage)
      );

      const next = [...images, ...prepared];

      if (next.reduce((n, image) => n + image.length, 0)
          > 3500000) {
        throw new Error("Images are too large together. Try fewer screenshots.");
      }

      setImages(next);
    } catch (e) {
      setError(e.message || "Unable to upload images.");
    } finally {
      setUploading(false);
    }
  }

  async function send(text) {
    if (busy || uploading || !text.trim() || !images.length) {
      return;
    }

    setBusy(true);
    setError("");

    try {
      const { data } = await supabase.auth.getSession();

      if (!data.session?.access_token) {
        throw new Error("Please sign in again.");
      }

      const response = await fetch("/api/trading-coach", {
        signal: AbortSignal.timeout(120000),
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.session.access_token}`
        },
        body: JSON.stringify({
          message: text,
          images,
          history: messages.slice(-8)
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Analysis unavailable.");
      }
if (result.usage) {
  setUsage(result.usage);
}
      setMessages(previous => [
        ...previous,
        { role: "user", content: text },
        { role: "assistant", content: result.reply }
      ]);

      setQuestion("");
    } catch (e) {
      setError(e.message || "Unable to analyze screenshots.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setMessages([]);
    setImages([]);
    setQuestion("");
    setError("");
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#080c12",
      color: "#e8eef7",
      padding: 20,
      fontFamily: "Arial, sans-serif"
    }}>
      <div style={{ maxWidth: 1000, margin: "auto" }}>
        <button style={button} onClick={onBack}>
          ← Dashboard
        </button>

        <div style={{ margin: "32px 0" }}>
          <div style={{
            color: "#42e6a4",
            fontSize: 12,
            letterSpacing: 3
          }}>
            NEXUS INTELLIGENCE
          </div>

          <h1 style={{ fontSize: 34, marginBottom: 8 }}>
            AI Trading Coach
          </h1>

          <p style={{ color: "#94a3b8", lineHeight: 1.6 }}>
            Review your trades, understand your mistakes
            and develop better trading habits.
          </p>
        </div>

        <div style={panel}>
          <h3>Trading session</h3>
          {usage && (
  <div style={{
    color: "#42e6a4",
    fontSize: 13,
    marginBottom: 16
  }}>
    {usage.remaining} of {usage.limit} AI messages remaining this week
  </div>
)}

          <label style={{
            display: "block",
            border: "1px dashed #42e6a4",
            borderRadius: 12,
            padding: 25,
            textAlign: "center",
            cursor: messages.length ? "default" : "pointer",
            background: "#0b1717"
          }}>
            {uploading ? "Preparing screenshots..." :
             messages.length ? "Session screenshots" :
             "+ Upload trade screenshots"}

            <input
              type="file"
              multiple
              accept="image/png,image/jpeg,image/webp"
              onChange={upload}
              disabled={busy || uploading || messages.length > 0}
              style={{ display: "none" }}
            />

            <p style={{ color: "#94a3b8", fontSize: 12 }}>
              Up to 3 screenshots · JPG, PNG, WebP
            </p>
          </label>

          <div style={{
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
            marginTop: 16
          }}>
            {images.map((image, index) => (
              <div key={index}>
                <img
                  src={image}
                  alt={`Screenshot ${index + 1}`}
                  style={{
                    width: 135,
                    height: 100,
                    objectFit: "contain",
                    background: "#080c12",
                    borderRadius: 8
                  }}
                />
                {!messages.length && (
                  <button
                    disabled={busy || uploading}
                    onClick={() => setImages(
                      images.filter((_, i) => i !== index)
                    )}
                    style={{
                      display: "block",
                      background: "transparent",
                      border: 0,
                      color: "#ff647c",
                      cursor: "pointer"
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          <p style={{ color: "#94a3b8", fontSize: 12 }}>
            Screenshots and conversation messages are sent to Cloudflare Workers AI for analysis. TradePilot does not save your screenshots or conversation as a permanent journal. Usage counts are stored. Remove sensitive account information before submitting.
          </p>

          {!messages.length && (
            <button
              style={{ ...button, width: "100%" }}
              disabled={!images.length || busy || uploading}
              onClick={() => send(
                "Analyze my trading session and provide a detailed review."
              )}
            >
              {busy ? "ANALYZING SESSION..." : "ANALYZE SESSION"}
            </button>
          )}
        </div>

        <div style={{ ...panel, marginTop: 20 }}>
          <h3 style={{ color: "#42e6a4" }}>
            Nexus Session Review
          </h3>

          {!messages.length && !busy && (
            <p style={{ color: "#94a3b8" }}>
              Upload your screenshots to begin.
            </p>
          )}

          {messages.map((message, index) => (
            <div key={index} style={{
              background: message.role === "assistant"
                ? "#080c12" : "#142a25",
              padding: 18,
              borderRadius: 10,
              marginBottom: 16,
              lineHeight: 1.8,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere"
            }}>
              <strong style={{ color: "#42e6a4" }}>
                {message.role === "assistant" ? "NEXUS" : "YOU"}
              </strong>
              <CoachResponse content={message.content} />
            </div>
          ))}

          {busy && (
            <p style={{ color: "#42e6a4" }}>
              Nexus is reviewing your trades...
            </p>
          )}

          {error && (
            <p role="alert" style={{ color: "#ff647c" }}>
              {error}
            </p>
          )}

          {messages.length > 0 && (
            <>
              <div style={{
                display: "flex",
                gap: 8,
                flexWrap: "wrap"
              }}>
                {suggestions.map(text => (
                  <button
                    key={text}
                    disabled={busy}
                    style={button}
                    onClick={() => send(text)}
                  >
                    {text}
                  </button>
                ))}
              </div>

              <form onSubmit={e => {
                e.preventDefault();
                send(question);
              }}>
                <textarea
                  value={question}
                  onChange={e => setQuestion(e.target.value)}
                  placeholder="Ask Nexus about your trades..."
                  maxLength={2000}
                  disabled={busy}
                  style={{
                    width: "100%",
                    boxSizing: "border-box",
                    marginTop: 16,
                    padding: 14,
                    minHeight: 85,
                    background: "#080c12",
                    color: "#e8eef7",
                    border: "1px solid #243244",
                    borderRadius: 10
                  }}
                />

                <button
                  style={button}
                  disabled={busy || !question.trim()}
                >
                  SEND QUESTION
                </button>
              </form>
            </>
          )}
        </div>

        <button
          style={{ ...button, marginTop: 20 }}
          disabled={busy || uploading}
          onClick={reset}
        >
          Start New Session
        </button>

        <p style={{
          color: "#64748b",
          fontSize: 12,
          lineHeight: 1.6
        }}>
          Educational trading review. AI may misread
          screenshots. Verify all figures independently.
        </p>
      </div>
    </div>
  );
}
