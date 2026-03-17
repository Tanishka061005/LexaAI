"use client";
import { useState, useRef, useEffect } from "react";

const SUGGESTIONS = [
  "Can they terminate me without paying for work done?",
  "What happens if I miss delivery due to a flood?",
  "Is the payment term legal under Indian law?",
  "Can I supply to other clients under this contract?",
  "What is my maximum penalty exposure?",
];

export default function QAChat({ contractText, clauses }) {
  const [msgs, setMsgs] = useState([
    { role: "ai", content: "Hi! I'm LexaAI. Ask me anything about your contract — I'll answer in plain language with Indian law references." }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef();

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [msgs]);

  const ask = async (q) => {
    const question = q || input.trim();
    if (!question || loading) return;
    setInput("");
    setMsgs(prev => [...prev, { role: "user", content: question }]);
    setLoading(true);
    try {
      const res = await fetch("/api/qa", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question, contractText, clauses, history: msgs.slice(-6) }),
      });
      const data = await res.json();
      setMsgs(prev => [...prev, { role: "ai", content: data.answer || data.error || "Sorry, couldn't answer that." }]);
    } catch (e) { setMsgs(prev => [...prev, { role: "ai", content: "Error: " + e.message }]); }
    setLoading(false);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* Info */}
      <div style={{ background: "var(--green-bg)", border: "1px solid var(--green-border)", borderRadius: "var(--radius-lg)", padding: "14px 18px" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: "700", color: "var(--green)", marginBottom: "3px" }}>💬 Ask Your Contract</div>
        <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>Ask any question about this contract in plain English. I'll give you a direct answer grounded in Indian law.</div>
      </div>

      {/* Suggestions */}
      <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
        {SUGGESTIONS.map((s, i) => (
          <button key={i} onClick={() => ask(s)}
            style={{ background: "var(--bg2)", border: "1px solid var(--border2)", color: "var(--text-muted)", borderRadius: "20px", padding: "6px 13px", fontSize: "12px", fontFamily: "var(--font-body)", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--accent)"; e.currentTarget.style.color = "var(--text)"; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border2)"; e.currentTarget.style.color = "var(--text-muted)"; }}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat */}
      <div className="card" style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ height: "360px", overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
          {msgs.map((m, i) => (
            <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", animation: "fadeUp 0.3s ease" }}>
              <div style={{ maxWidth: "78%", background: m.role === "user" ? "var(--accent2)" : "var(--bg3)", border: `1px solid ${m.role === "user" ? "rgba(79,124,255,0.3)" : "var(--border)"}`, borderRadius: m.role === "user" ? "16px 16px 4px 16px" : "16px 16px 16px 4px", padding: "11px 15px", fontSize: "13px", color: "var(--text)", lineHeight: "1.65" }}>
                {m.role === "ai" && <div style={{ color: "var(--green)", fontSize: "10px", fontFamily: "var(--font-display)", fontWeight: "700", marginBottom: "4px", letterSpacing: "0.5px" }}>⚖ LEXAAI</div>}
                {m.content}
              </div>
            </div>
          ))}
          {loading && (
            <div style={{ display: "flex", gap: "5px", padding: "11px 15px", background: "var(--bg3)", border: "1px solid var(--border)", borderRadius: "16px 16px 16px 4px", width: "fit-content" }}>
              {[0, 1, 2].map(i => <div key={i} style={{ width: "7px", height: "7px", borderRadius: "50%", background: "var(--accent)", animation: `pulse 1s ease ${i * 0.2}s infinite` }} />)}
            </div>
          )}
          <div ref={bottomRef} />
        </div>
        <div style={{ padding: "12px 14px", borderTop: "1px solid var(--border)", display: "flex", gap: "8px" }}>
          <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && ask()} placeholder="Ask anything about your contract..."
            style={{ flex: 1, background: "var(--bg3)", border: "1px solid var(--border2)", borderRadius: "9px", padding: "10px 14px", color: "var(--text)", fontSize: "13px", fontFamily: "var(--font-body)", outline: "none", transition: "border-color 0.2s" }}
            onFocus={e => e.target.style.borderColor = "var(--accent)"}
            onBlur={e => e.target.style.borderColor = "var(--border2)"}
          />
          <button onClick={() => ask()} disabled={loading || !input.trim()} className="glow-btn"
            style={{ background: "var(--accent2)", color: "#fff", border: "none", borderRadius: "9px", padding: "10px 18px", fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: "700", opacity: (!input.trim() || loading) ? 0.4 : 1 }}>
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}