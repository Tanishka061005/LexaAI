"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ScoreGauge from "@/components/ScoreGauge";
import ClauseCard from "@/components/ClauseCard";
import RiskHeatmap from "@/components/RiskHeatmap";
import NegotiationLetter from "@/components/NegotiationLetter";
import QAChat from "@/components/QAChat";
import PDFReport from "@/components/PDFReport";

const TABS = [
  { id: "overview",  icon: "📊", label: "Overview" },
  { id: "clauses",   icon: "📋", label: "Clauses" },
  { id: "negotiate", icon: "📨", label: "Negotiate" },
  { id: "chat",      icon: "💬", label: "Ask AI" },
];

const REC = {
  SIGN:              { bg: "var(--green-bg)",  border: "var(--green-border)",  color: "var(--green)",  label: "✅ SIGN",      desc: "This contract is safe to sign." },
  NEGOTIATE:         { bg: "var(--amber-bg)",  border: "var(--amber-border)",  color: "var(--amber)",  label: "🤝 NEGOTIATE", desc: "Negotiate key clauses before signing." },
  REJECT:            { bg: "var(--red-bg)",    border: "var(--red-border)",    color: "var(--red)",    label: "❌ REJECT",    desc: "Do not sign without major revisions." },
  NEGOTIATE_FURTHER: { bg: "var(--amber-bg)",  border: "var(--amber-border)",  color: "var(--amber)",  label: "🤝 NEGOTIATE", desc: "Negotiate key clauses before signing." },
};

function StatCard({ icon, label, value, color, delay = 0 }) {
  return (
    <div className="stat-card" style={{ animation: `fadeUp 0.5s ease ${delay}s both` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "12px" }}>
        <div style={{ fontSize: "22px" }}>{icon}</div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "11px", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "0.8px" }}>{label}</div>
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontSize: "38px", fontWeight: "800", color, lineHeight: 1 }}>{value}</div>
    </div>
  );
}

function OverviewTab({ results }) {
  const { fairnessScore, clauses, summary } = results;
  const high = clauses.filter(c => c.analysis?.risk_level === "HIGH").length;
  const med  = clauses.filter(c => c.analysis?.risk_level === "MEDIUM").length;
  const low  = clauses.filter(c => c.analysis?.risk_level === "LOW").length;
  const rec  = REC[summary?.sign_recommendation] || REC.NEGOTIATE;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Top row: gauge + stats */}
      <div style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "16px" }}>
        {/* Gauge card */}
        <div className="card" style={{ padding: "28px", display: "flex", flexDirection: "column", alignItems: "center", animation: "fadeUp 0.5s ease" }}>
          <div className="section-label">Fairness Index</div>
          <ScoreGauge score={fairnessScore} />
          <div style={{ marginTop: "16px", background: rec.bg, border: `1px solid ${rec.border}`, borderRadius: "10px", padding: "10px 22px", textAlign: "center" }}>
            <div style={{ fontFamily: "var(--font-display)", fontSize: "15px", fontWeight: "800", color: rec.color }}>{rec.label}</div>
            <div style={{ color: "var(--text-muted)", fontSize: "11px", marginTop: "3px" }}>{rec.desc}</div>
          </div>
        </div>

        {/* Right column */}
        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          {/* Risk stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: "10px" }}>
            <StatCard icon="🔴" label="High Risk"   value={high} color="var(--red)"   delay={0.05} />
            <StatCard icon="🟡" label="Medium Risk" value={med}  color="var(--amber)" delay={0.1}  />
            <StatCard icon="🟢" label="Low Risk"    value={low}  color="var(--green)" delay={0.15} />
          </div>

          {/* Financial impact */}
          {summary?.sme_impact && (
            <div style={{ background: "var(--red-bg)", border: "1px solid var(--red-border)", borderRadius: "var(--radius-lg)", padding: "16px 18px", animation: "fadeUp 0.5s ease 0.2s both" }}>
              <div className="section-label" style={{ color: "var(--red)", marginBottom: "6px" }}>💰 Financial Risk Estimate</div>
              <div style={{ fontSize: "14px", color: "#ffcccc", lineHeight: "1.6" }}>{summary.sme_impact}</div>
            </div>
          )}

          {/* Verdict */}
          <div className="card" style={{ padding: "16px 18px", animation: "fadeUp 0.5s ease 0.25s both" }}>
            <div className="section-label">Overall Verdict</div>
            <div style={{ fontSize: "14px", color: "var(--text)", lineHeight: "1.65" }}>{summary?.overall_verdict}</div>
          </div>
        </div>
      </div>

      {/* Heatmap */}
      <div className="card" style={{ padding: "20px", animation: "fadeUp 0.5s ease 0.3s both" }}>
        <RiskHeatmap clauses={clauses} />
      </div>

      {/* Concerns + tips */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div className="card" style={{ padding: "20px", animation: "fadeUp 0.5s ease 0.35s both" }}>
          <div className="section-label" style={{ color: "var(--red)" }}>⚠ Top Concerns</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {summary?.top_concerns?.map((c, i) => (
              <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "var(--red-bg)", border: "1px solid var(--red-border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "var(--red)", flexShrink: 0, marginTop: "1px" }}>{i + 1}</div>
                <div style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: "1.5" }}>{c}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card" style={{ padding: "20px", animation: "fadeUp 0.5s ease 0.4s both" }}>
          <div className="section-label" style={{ color: "var(--green)" }}>💡 Negotiation Tips</div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {summary?.negotiation_tips?.map((t, i) => (
              <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "var(--green-bg)", border: "1px solid var(--green-border)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "var(--green)", flexShrink: 0, marginTop: "1px" }}>{i + 1}</div>
                <div style={{ fontSize: "13px", color: "var(--text-muted)", lineHeight: "1.5" }}>{t}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function ClausesTab({ clauses }) {
  const [filter, setFilter] = useState("ALL");
  const FILTERS = ["ALL", "HIGH", "MEDIUM", "LOW"];
  const filtered = filter === "ALL" ? clauses : clauses.filter(c => c.analysis?.risk_level === filter);

  return (
    <div>
      {/* Filter bar */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap" }}>
        {FILTERS.map(f => {
          const counts = {
            ALL:    clauses.length,
            HIGH:   clauses.filter(c => c.analysis?.risk_level === "HIGH").length,
            MEDIUM: clauses.filter(c => c.analysis?.risk_level === "MEDIUM").length,
            LOW:    clauses.filter(c => c.analysis?.risk_level === "LOW").length,
          };
          const colors  = { ALL: "var(--accent)", HIGH: "var(--red)", MEDIUM: "var(--amber)", LOW: "var(--green)" };
          const bgs     = { ALL: "var(--accent-glow)", HIGH: "var(--red-bg)", MEDIUM: "var(--amber-bg)", LOW: "var(--green-bg)" };
          const borders = { ALL: "var(--accent-glow2)", HIGH: "var(--red-border)", MEDIUM: "var(--amber-border)", LOW: "var(--green-border)" };
          return (
            <button key={f} onClick={() => setFilter(f)}
              style={{ background: filter === f ? bgs[f] : "var(--bg2)", border: `1px solid ${filter === f ? borders[f] : "var(--border)"}`, color: filter === f ? colors[f] : "var(--text-muted)", borderRadius: "8px", padding: "7px 14px", fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: "600", transition: "all 0.2s", cursor: "pointer" }}>
              {f} ({counts[f]})
            </button>
          );
        })}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        {filtered.map((clause, i) => (
          <ClauseCard key={clause.id || i} clause={clause} index={i} />
        ))}
      </div>
    </div>
  );
}

export default function Results() {
  const [results, setResults] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const router = useRouter();

  useEffect(() => {
    const raw = sessionStorage.getItem("lexaai_results");
    if (!raw) { router.push("/"); return; }
    setResults(JSON.parse(raw));
  }, []);

  if (!results) return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <div style={{ width: "40px", height: "40px", border: "2px solid var(--border)", borderTop: "2px solid var(--accent)", borderRadius: "50%", animation: "spin 1s linear infinite" }} />
    </div>
  );

  const { fileName, wordCount, clauses } = results;

  const renderTab = () => {
    switch (activeTab) {
      case "overview":  return <OverviewTab results={results} />;
      case "clauses":   return <ClausesTab clauses={clauses} />;
      case "negotiate": return <div style={{ animation: "fadeUp 0.4s ease" }}><NegotiationLetter clauses={clauses} fileName={fileName} fairnessScore={results.fairnessScore} /></div>;
      case "chat":      return <div style={{ animation: "fadeUp 0.4s ease" }}><QAChat contractText={results.contractText} clauses={clauses} /></div>;
      default: return null;
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Top nav */}
      <nav style={{ padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", borderBottom: "1px solid var(--border)", backdropFilter: "blur(12px)", position: "sticky", top: 0, zIndex: 100, background: "rgba(5,8,16,0.85)" }}>
        <a href="/" style={{ display: "flex", alignItems: "center", gap: "9px" }}>
          <div style={{ width: "30px", height: "30px", background: "linear-gradient(135deg,#4f7cff,#3a64e8)", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "15px" }}>⚖️</div>
          <span style={{ fontFamily: "var(--font-display)", fontSize: "18px", fontWeight: "800", background: "linear-gradient(135deg,#e2e8f8,#8aaff8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>LexaAI</span>
        </a>

        {/* File info */}
        <div style={{ display: "flex", gap: "16px", fontSize: "12px", color: "var(--text-muted)" }}>
          <span>📄 {fileName}</span>
          <span>📊 {wordCount?.toLocaleString()} words</span>
          <span>🔍 {clauses.length} clauses</span>
        </div>

        <div style={{ display: "flex", gap: "8px" }}>
          <PDFReport results={results} />
          <a href="/" style={{ background: "var(--bg2)", border: "1px solid var(--border2)", color: "var(--text-muted)", borderRadius: "8px", padding: "8px 14px", fontFamily: "var(--font-display)", fontSize: "12px", fontWeight: "600" }}>← New</a>
        </div>
      </nav>

      {/* Dashboard layout */}
      <div style={{ display: "flex", flex: 1, minHeight: 0 }}>
        {/* Sidebar */}
        <aside style={{ width: "220px", flexShrink: 0, borderRight: "1px solid var(--border)", padding: "24px 16px", display: "flex", flexDirection: "column", gap: "4px", position: "sticky", top: "61px", height: "calc(100vh - 61px)", overflowY: "auto" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: "10px", color: "var(--text-dim)", textTransform: "uppercase", letterSpacing: "1px", padding: "0 8px", marginBottom: "8px" }}>Dashboard</div>
          {TABS.map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 12px", borderRadius: "var(--radius)", border: "none", background: activeTab === tab.id ? "var(--accent-glow)" : "transparent", color: activeTab === tab.id ? "var(--text)" : "var(--text-muted)", fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: activeTab === tab.id ? "600" : "400", cursor: "pointer", transition: "all 0.2s", textAlign: "left", width: "100%", borderLeft: `2px solid ${activeTab === tab.id ? "var(--accent)" : "transparent"}` }}>
              <span style={{ fontSize: "16px" }}>{tab.icon}</span>
              {tab.label}
              {activeTab === tab.id && <span style={{ marginLeft: "auto", width: "6px", height: "6px", borderRadius: "50%", background: "var(--accent)" }} />}
            </button>
          ))}

          {/* Score mini in sidebar */}
          <div style={{ marginTop: "auto", background: "var(--bg2)", border: "1px solid var(--border)", borderRadius: "var(--radius-lg)", padding: "14px", textAlign: "center" }}>
            <div style={{ fontSize: "10px", color: "var(--text-dim)", fontFamily: "var(--font-display)", textTransform: "uppercase", letterSpacing: "0.8px", marginBottom: "4px" }}>Score</div>
            {(() => {
              const s = results.fairnessScore;
              const c = s >= 7 ? "var(--green)" : s >= 5 ? "var(--amber)" : "var(--red)";
              return <div style={{ fontFamily: "var(--font-display)", fontSize: "32px", fontWeight: "800", color: c }}>{s.toFixed(1)}<span style={{ fontSize: "14px", color: "var(--text-muted)" }}>/10</span></div>;
            })()}
          </div>
        </aside>

        {/* Main content */}
        <main style={{ flex: 1, padding: "28px", overflowY: "auto", minWidth: 0 }}>
          {/* Tab header */}
          <div style={{ marginBottom: "24px" }}>
            <h2 style={{ fontFamily: "var(--font-display)", fontSize: "22px", fontWeight: "800", marginBottom: "4px" }}>
              {TABS.find(t => t.id === activeTab)?.icon} {TABS.find(t => t.id === activeTab)?.label}
            </h2>
            <div style={{ width: "40px", height: "3px", background: "linear-gradient(90deg,#4f7cff,#a78bfa)", borderRadius: "2px" }} />
          </div>
          {renderTab()}
        </main>
      </div>
    </div>
  );
}