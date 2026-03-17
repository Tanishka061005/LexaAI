"use client";
import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";

const STEPS = [
  { icon: "📄", text: "Parsing document structure..." },
  { icon: "🔍", text: "Extracting legal clauses..." },
  { icon: "⚖️", text: "Analyzing risk under Indian Contract Act..." },
  { icon: "📊", text: "Benchmarking against industry standards..." },
  { icon: "🧮", text: "Computing Fairness Index Score..." },
  { icon: "📝", text: "Generating summary & recommendations..." },
];

const FEATURES = [
  { icon: "📊", label: "Fairness Score /10", desc: "Weighted risk scoring model" },
  { icon: "⚖️", label: "Clause Benchmarking", desc: "vs Indian Contract Act 1872" },
  { icon: "🔴", label: "Risk Flags", desc: "HIGH / MEDIUM / LOW per clause" },
  { icon: "📨", label: "Negotiation Letter", desc: "Auto-drafted legal correspondence" },
  { icon: "💬", label: "Ask Your Contract", desc: "Plain-language Q&A chat" },
  { icon: "🌐", label: "6 Indian Languages", desc: "Hindi, Marathi, Gujarati & more" },
  { icon: "📄", label: "PDF Report", desc: "Download full analysis" },
  { icon: "🔄", label: "Contract Comparison", desc: "Compare two versions" },
];

export default function Home() {
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [error, setError] = useState(null);
  const [fileName, setFileName] = useState(null);
  const inputRef = useRef();
  const router = useRouter();

  const analyze = async (file) => {
    setError(null);
    setLoading(true);
    setFileName(file.name);
    setStepIdx(0);
    const iv = setInterval(() => setStepIdx(p => Math.min(p + 1, STEPS.length - 1)), 5500);
    try {
      const fd = new FormData();
      fd.append("contract", file);
      const res = await fetch("/api/analyze", { method: "POST", body: fd });
      const data = await res.json();
      clearInterval(iv);
      if (data.error) { setError(data.error); setLoading(false); return; }
      sessionStorage.setItem("lexaai_results", JSON.stringify(data));
      router.push("/results");
    } catch (e) {
      clearInterval(iv);
      setError(e.message);
      setLoading(false);
    }
  };

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) analyze(f);
  }, []);

  return (
    <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Nav */}
      <nav style={{ padding: "18px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--border)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100, background: "rgba(5,8,16,0.8)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <div style={{ width: "34px", height: "34px", background: "linear-gradient(135deg,#4f7cff,#3a64e8)", borderRadius: "9px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px", boxShadow: "0 0 20px rgba(79,124,255,0.4)", animation: "float 3s ease-in-out infinite" }}>⚖️</div>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: "800", background: "linear-gradient(135deg,#e2e8f8,#8aaff8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>LexaAI</span>
        </div>
        <a href="/compare" style={{ display: "flex", alignItems: "center", gap: "6px", color: "var(--text-muted)", fontSize: "13px", fontFamily: "var(--font-display)", fontWeight: "600", padding: "7px 14px", border: "1px solid var(--border2)", borderRadius: "8px", transition: "all 0.2s" }}>
          🔄 Compare Contracts
        </a>
      </nav>

      {/* Hero */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 24px 40px" }}>
        {!loading ? (
          <>
            {/* Badge */}
            <div style={{ display: "inline-flex", alignItems: "center", gap: "7px", background: "var(--accent-glow)", border: "1px solid var(--accent-glow2)", borderRadius: "20px", padding: "6px 14px", marginBottom: "28px", fontSize: "12px", color: "#8aaff8", fontFamily: "var(--font-display)", fontWeight: "600", animation: "fadeUp 0.5s ease" }}>
              <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "var(--accent)", animation: "pulse 2s ease infinite" }} />
              Grounded in Indian Contract Act 1872 · MSME Act
            </div>

            {/* Headline */}
            <h1 style={{ fontFamily: "var(--font-display)", fontSize: "clamp(36px,6vw,68px)", fontWeight: "800", lineHeight: "1.05", letterSpacing: "-2px", textAlign: "center", maxWidth: "800px", marginBottom: "20px", animation: "fadeUp 0.5s ease 0.05s both" }}>
              Know what you&apos;re<br />
              <span style={{ background: "linear-gradient(135deg,#4f7cff 0%,#a78bfa 50%,#10d9a0 100%)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>signing.</span>
            </h1>

            <p style={{ color: "var(--text-muted)", fontSize: "18px", maxWidth: "500px", textAlign: "center", marginBottom: "40px", lineHeight: "1.65", animation: "fadeUp 0.5s ease 0.1s both" }}>
              Upload any business contract. Get an AI-powered Fairness Score, clause-by-clause risk analysis, and a negotiation letter — in under 60 seconds.
            </p>

            {/* Error */}
            {error && (
              <div style={{ background: "var(--red-bg)", border: "1px solid var(--red-border)", borderRadius: "var(--radius)", padding: "12px 16px", color: "#ffaaaa", fontSize: "13px", maxWidth: "560px", width: "100%", marginBottom: "16px", animation: "slideDown 0.3s ease" }}>
                ⚠ {error}
              </div>
            )}

            {/* Drop zone */}
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              onClick={() => inputRef.current.click()}
              style={{
                width: "100%", maxWidth: "580px",
                border: `2px dashed ${dragging ? "var(--accent)" : "var(--border3)"}`,
                borderRadius: "var(--radius-xl)",
                padding: "52px 32px",
                textAlign: "center",
                cursor: "pointer",
                background: dragging ? "var(--accent-glow)" : "var(--bg2)",
                transition: "all 0.25s ease",
                transform: dragging ? "scale(1.02)" : "scale(1)",
                animation: "fadeUp 0.5s ease 0.15s both",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* Glow effect when dragging */}
              {dragging && <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at center, rgba(79,124,255,0.1), transparent 70%)", pointerEvents: "none" }} />}
              <div style={{ fontSize: "44px", marginBottom: "16px", animation: "float 3s ease-in-out infinite" }}>📄</div>
              <div style={{ fontFamily: "var(--font-display)", fontSize: "20px", fontWeight: "700", marginBottom: "8px" }}>
                {dragging ? "Drop it!" : "Drop your contract here"}
              </div>
              <div style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "24px" }}>
                PDF · DOCX · TXT &nbsp;·&nbsp; Up to 10MB
              </div>
              <button
                onClick={e => { e.stopPropagation(); inputRef.current.click(); }}
                className="glow-btn"
                style={{ background: "linear-gradient(135deg,#4f7cff,#3a64e8)", color: "#fff", border: "none", borderRadius: "10px", padding: "13px 32px", fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: "700", boxShadow: "0 4px 24px rgba(79,124,255,0.35)" }}
              >
                Choose File
              </button>
              <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" onChange={e => { const f = e.target.files[0]; if (f) analyze(f); }} style={{ display: "none" }} />
            </div>

            {/* Story */}
            <div style={{ maxWidth: "580px", width: "100%", marginTop: "20px", background: "var(--bg2)", border: "1px solid var(--border)", borderLeft: "3px solid var(--gold)", borderRadius: "var(--radius)", padding: "14px 18px", animation: "fadeUp 0.5s ease 0.2s both" }}>
              <div style={{ color: "var(--gold)", fontFamily: "var(--font-display)", fontSize: "10px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "5px" }}>⚠ Real Story</div>
              <div style={{ color: "var(--text-muted)", fontSize: "13px", lineHeight: "1.6" }}>
                Ramesh, a textile supplier from Surat, signed a vendor agreement without reading the liability clause. A hidden penalty of 3× invoice value cost him <strong style={{ color: "var(--text)" }}>₹4.2 lakhs</strong> in year one. LexaAI would have flagged it in seconds.
              </div>
            </div>

            {/* Features grid */}
            <div style={{ maxWidth: "580px", width: "100%", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "8px", marginTop: "32px", animation: "fadeUp 0.5s ease 0.25s both" }}>
              {FEATURES.map(f => (
                <div key={f.label} style={{ background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius)", padding: "12px 10px", textAlign: "center", transition: "all 0.2s" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = "var(--border3)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "var(--border)"; e.currentTarget.style.transform = "translateY(0)"; }}
                >
                  <div style={{ fontSize: "18px", marginBottom: "4px" }}>{f.icon}</div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: "10px", fontWeight: "700", color: "var(--text)", marginBottom: "2px" }}>{f.label}</div>
                  <div style={{ fontSize: "9px", color: "var(--text-dim)" }}>{f.desc}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* Loading state */
          <div style={{ textAlign: "center", maxWidth: "480px", width: "100%", animation: "fadeIn 0.4s ease" }}>
            <div style={{ width: "72px", height: "72px", margin: "0 auto 28px", position: "relative" }}>
              <div style={{ position: "absolute", inset: 0, border: "2px solid var(--border)", borderTop: "2px solid var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
              <div style={{ position: "absolute", inset: "8px", border: "2px solid var(--border)", borderBottom: "2px solid var(--purple)", borderRadius: "50%", animation: "spin 1.5s linear infinite reverse" }} />
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "24px" }}>⚖️</div>
            </div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: "700", marginBottom: "6px" }}>Analyzing {fileName}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "14px", marginBottom: "32px" }}>Powered by Groq · Indian Contract Act 1872</div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {STEPS.map((s, i) => (
                <div key={i} style={{
                  display: "flex", alignItems: "center", gap: "12px",
                  padding: "11px 16px", borderRadius: "var(--radius)",
                  background: i === stepIdx ? "var(--accent-glow)" : i < stepIdx ? "var(--green-bg)" : "var(--bg2)",
                  border: `1px solid ${i === stepIdx ? "var(--accent-glow2)" : i < stepIdx ? "var(--green-border)" : "var(--border)"}`,
                  transition: "all 0.4s ease",
                  animation: i === stepIdx ? "slideRight 0.3s ease" : "none",
                }}>
                  <span style={{ fontSize: "16px" }}>{i < stepIdx ? "✅" : s.icon}</span>
                  <span style={{ fontSize: "13px", color: i === stepIdx ? "var(--text)" : i < stepIdx ? "var(--text-muted)" : "var(--text-dim)" }}>{s.text}</span>
                  {i === stepIdx && <div style={{ marginLeft: "auto", width: "16px", height: "16px", border: "2px solid var(--border2)", borderTop: "2px solid var(--accent)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}