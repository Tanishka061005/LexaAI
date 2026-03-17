"use client";
import { useState } from "react";

const LANGS = [
  { code: "hi", label: "हिन्दी", name: "Hindi",     flag: "🇮🇳" },
  { code: "mr", label: "मराठी",  name: "Marathi",   flag: "🇮🇳" },
  { code: "gu", label: "ગુજરાતી", name: "Gujarati", flag: "🇮🇳" },
  { code: "ta", label: "தமிழ்", name: "Tamil",       flag: "🇮🇳" },
  { code: "te", label: "తెలుగు", name: "Telugu",     flag: "🇮🇳" },
  { code: "bn", label: "বাংলা",  name: "Bengali",   flag: "🇮🇳" },
];

export default function LanguageSelector({ clauses, summary, onTranslated }) {
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const translate = async (lang) => {
    setSelected(lang.code); setLoading(true); setDone(false);
    try {
      const res = await fetch("/api/translate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clauses, summary, language: lang.code }),
      });
      const data = await res.json();
      if (data.translated) { onTranslated(data.translated, lang.code, lang.name); setDone(true); }
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const reset = () => { setSelected(null); setDone(false); onTranslated(null, null, null); };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* Info */}
      <div style={{ background: "var(--gold-glow)", border: "1px solid rgba(240,165,0,0.25)", borderRadius: "var(--radius-lg)", padding: "14px 18px" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: "700", color: "var(--gold)", marginBottom: "3px" }}>🌐 Regional Language Output</div>
        <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>Translate the entire analysis — clause summaries, risk flags, and recommendations — into your preferred Indian language.</div>
      </div>

      {/* Language grid */}
      <div className="card" style={{ padding: "20px" }}>
        <div className="section-label">Select Language</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "10px", marginBottom: "16px" }}>
          {LANGS.map(lang => (
            <button key={lang.code} onClick={() => translate(lang)} disabled={loading}
              style={{
                background: selected === lang.code ? "var(--gold-glow)" : "var(--bg3)",
                border: `1px solid ${selected === lang.code ? "rgba(240,165,0,0.4)" : "var(--border2)"}`,
                borderRadius: "var(--radius)",
                padding: "14px",
                display: "flex", flexDirection: "column", alignItems: "center", gap: "6px",
                transition: "all 0.2s",
                cursor: loading ? "wait" : "pointer",
              }}
              onMouseEnter={e => { if (selected !== lang.code) e.currentTarget.style.borderColor = "var(--border3)"; }}
              onMouseLeave={e => { if (selected !== lang.code) e.currentTarget.style.borderColor = "var(--border2)"; }}
            >
              <div style={{ fontSize: "22px" }}>{lang.flag}</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "16px", fontWeight: "700", color: selected === lang.code ? "var(--gold)" : "var(--text)" }}>{lang.label}</div>
              <div style={{ fontSize: "11px", color: "var(--text-muted)" }}>{lang.name}</div>
              {selected === lang.code && loading && <div style={{ width: "14px", height: "14px", border: "2px solid var(--border)", borderTop: "2px solid var(--gold)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />}
              {selected === lang.code && done && <div style={{ fontSize: "12px", color: "var(--green)" }}>✓ Done</div>}
            </button>
          ))}
        </div>

        {done && (
          <div style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 16px", background: "var(--green-bg)", border: "1px solid var(--green-border)", borderRadius: "var(--radius)" }}>
            <span style={{ color: "var(--green)", fontSize: "16px" }}>✅</span>
            <span style={{ fontSize: "13px", color: "var(--text-muted)" }}>Analysis translated. Go to <strong style={{ color: "var(--text)" }}>Overview</strong> or <strong style={{ color: "var(--text)" }}>Clauses</strong> tab to see translated content.</span>
            <button onClick={reset} style={{ marginLeft: "auto", background: "transparent", border: "1px solid var(--border)", color: "var(--text-dim)", borderRadius: "6px", padding: "5px 10px", fontSize: "11px", fontFamily: "var(--font-display)" }}>Reset</button>
          </div>
        )}
      </div>
    </div>
  );
}