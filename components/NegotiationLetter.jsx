"use client";
import { useState } from "react";

export default function NegotiationLetter({ clauses, fileName, fairnessScore }) {
  const [letter, setLetter] = useState("");
  const [loading, setLoading] = useState(false);
  const [senderName, setSenderName] = useState("");
  const [senderDes, setSenderDes] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    setLoading(true); setLetter("");
    try {
      const res = await fetch("/api/letter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clauses, fileName, fairnessScore, senderName, senderDesignation: senderDes, recipientName }),
      });
      const data = await res.json();
      setLetter(data.letter || data.error || "Failed to generate.");
    } catch (e) { setLetter("Error: " + e.message); }
    setLoading(false);
  };

  const copy = () => { navigator.clipboard.writeText(letter); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Info banner */}
      <div style={{ background: "var(--accent-glow)", border: "1px solid var(--accent-glow2)", borderRadius: "var(--radius-lg)", padding: "16px 18px" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: "700", color: "#8aaff8", marginBottom: "4px" }}>📨 Auto-Generated Negotiation Letter</div>
        <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>Generates a professional legal letter citing specific clauses and Indian law references. Fill in the details below and click Generate.</div>
      </div>

      {/* Form */}
      <div className="card" style={{ padding: "20px" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "12px", marginBottom: "16px" }}>
          {[
            { label: "Your Name", val: senderName, set: setSenderName, placeholder: "e.g. Ramesh Gupta" },
            { label: "Your Designation", val: senderDes, set: setSenderDes, placeholder: "e.g. Managing Partner" },
            { label: "Recipient Name / Company", val: recipientName, set: setRecipientName, placeholder: "e.g. Apex Retail Solutions" },
          ].map(f => (
            <div key={f.label}>
              <div style={{ fontSize: "11px", color: "var(--text-muted)", marginBottom: "6px", fontFamily: "var(--font-display)", textTransform: "uppercase", letterSpacing: "0.5px" }}>{f.label}</div>
              <input value={f.val} onChange={e => f.set(e.target.value)} placeholder={f.placeholder}
                style={{ width: "100%", background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: "8px", padding: "9px 12px", color: "var(--text)", fontSize: "13px", fontFamily: "var(--font-body)", outline: "none", transition: "border-color 0.2s" }}
                onFocus={e => e.target.style.borderColor = "var(--accent)"}
                onBlur={e => e.target.style.borderColor = "var(--border2)"}
              />
            </div>
          ))}
        </div>
        <button onClick={generate} disabled={loading} className="glow-btn"
          style={{ background: "linear-gradient(135deg,#4f7cff,#3a64e8)", color: "#fff", border: "none", borderRadius: "9px", padding: "11px 26px", fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: "700", boxShadow: "0 4px 20px rgba(79,124,255,0.3)", opacity: loading ? 0.7 : 1 }}>
          {loading ? "⏳ Drafting letter..." : "Generate Letter"}
        </button>
      </div>

      {/* Letter output */}
      {letter && (
        <div className="card" style={{ padding: "20px", animation: "fadeUp 0.4s ease" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <div className="section-label">Generated Letter</div>
            <button onClick={copy} style={{ background: copied ? "var(--green-bg)" : "var(--bg3)", border: `1px solid ${copied ? "var(--green-border)" : "var(--border2)"}`, color: copied ? "var(--green)" : "var(--text-muted)", borderRadius: "7px", padding: "6px 14px", fontSize: "12px", fontFamily: "var(--font-display)", fontWeight: "600", transition: "all 0.2s" }}>
              {copied ? "✓ Copied" : "📋 Copy"}
            </button>
          </div>
          <pre style={{ background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "10px", padding: "18px", fontSize: "13px", color: "var(--text)", lineHeight: "1.75", whiteSpace: "pre-wrap", fontFamily: "var(--font-body)", maxHeight: "500px", overflowY: "auto" }}>
            {letter}
          </pre>
        </div>
      )}
    </div>
  );
}