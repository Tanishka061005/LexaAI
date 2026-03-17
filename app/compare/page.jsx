"use client";
import { useState, useRef } from "react";

export default function ComparePage() {
  const [files, setFiles] = useState([null, null]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const refs = [useRef(), useRef()];

  const setFile = (i, f) => { const nf = [...files]; nf[i] = f; setFiles(nf); };

  const compare = async () => {
    if (!files[0] || !files[1]) { setError("Please upload both contracts."); return; }
    setLoading(true); setError(null); setResults(null);
    try {
      const fd = new FormData();
      fd.append("contract1", files[0]);
      fd.append("contract2", files[1]);
      const res = await fetch("/api/compare", { method:"POST", body:fd });
      const data = await res.json();
      if (data.error) { setError(data.error); } else { setResults(data); }
    } catch(e) { setError(e.message); }
    setLoading(false);
  };

  const getScoreColor = s => s >= 7 ? "var(--green)" : s >= 5 ? "var(--amber)" : "var(--red)";
  const REC = { ACCEPT_B:{ color:"var(--green)", label:"✅ Accept Version B" }, REJECT_B:{ color:"var(--red)", label:"❌ Reject Version B" }, NEGOTIATE_FURTHER:{ color:"var(--amber)", label:"🤝 Negotiate Further" } };

  return (
    <main style={{ minHeight:"100vh", padding:"28px 20px", maxWidth:"820px", margin:"0 auto" }}>
      <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"32px" }}>
        <a href="/" style={{ display:"flex", alignItems:"center", gap:"10px", textDecoration:"none" }}>
          <div style={{ width:"38px", height:"38px", background:"linear-gradient(135deg,#4f7cff,#3d63e0)", borderRadius:"10px", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"18px" }}>⚖️</div>
          <span style={{ fontFamily:"var(--font-display)", fontSize:"22px", fontWeight:"800", background:"linear-gradient(135deg,#dde3f0,#8aaff8)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>LexaAI</span>
        </a>
        <span style={{ color:"var(--text-dim)" }}>/</span>
        <span style={{ fontFamily:"var(--font-display)", fontSize:"16px", color:"var(--text-muted)", fontWeight:"600" }}>Contract Comparison</span>
      </div>

      <h2 style={{ fontFamily:"var(--font-display)", fontSize:"26px", fontWeight:"800", marginBottom:"6px" }}>Compare Two Contract Versions</h2>
      <p style={{ color:"var(--text-muted)", fontSize:"14px", marginBottom:"28px" }}>Upload the original and revised contract to see what changed, what improved, and whether to accept the new version.</p>

      {error && <div style={{ background:"var(--red-bg)", border:"1px solid var(--red-border)", borderRadius:"var(--radius)", padding:"12px 16px", color:"#ffaaaa", fontSize:"13px", marginBottom:"16px" }}>⚠ {error}</div>}

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"20px" }}>
        {["Version A (Original)", "Version B (Revised)"].map((label, i) => (
          <div key={i} style={{ background:"var(--bg2)", border:`1px solid ${files[i] ? "var(--border2)" : "var(--border)"}`, borderRadius:"var(--radius-lg)", padding:"20px", textAlign:"center", cursor:"pointer" }} onClick={() => refs[i].current.click()}>
            <div style={{ fontSize:"28px", marginBottom:"10px" }}>{files[i] ? "✅" : "📄"}</div>
            <div style={{ fontFamily:"var(--font-display)", fontSize:"14px", fontWeight:"600", marginBottom:"5px" }}>{label}</div>
            <div style={{ color:"var(--text-muted)", fontSize:"12px", marginBottom:"14px" }}>{files[i] ? files[i].name : "Click to upload"}</div>
            <button style={{ background:"var(--bg3)", border:"1px solid var(--border2)", color:"var(--text-muted)", borderRadius:"7px", padding:"7px 16px", fontFamily:"var(--font-display)", fontSize:"12px", fontWeight:"600" }}>
              {files[i] ? "Change File" : "Upload"}
            </button>
            <input ref={refs[i]} type="file" accept=".pdf,.docx,.txt" style={{ display:"none" }} onChange={e => { const f = e.target.files[0]; if(f) setFile(i, f); }} />
          </div>
        ))}
      </div>

      <button onClick={compare} disabled={loading || !files[0] || !files[1]}
        style={{ width:"100%", background:"linear-gradient(135deg,#4f7cff,#3d63e0)", color:"#fff", border:"none", borderRadius:"10px", padding:"14px", fontFamily:"var(--font-display)", fontSize:"16px", fontWeight:"700", boxShadow:"0 4px 20px rgba(79,124,255,0.3)", opacity:(loading||!files[0]||!files[1])?0.5:1, marginBottom:"28px" }}>
        {loading ? "⏳ Comparing contracts..." : "🔄 Compare Contracts"}
      </button>

      {results && (
        <div style={{ animation:"fadeUp 0.5s ease" }}>
          {/* Score comparison */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginBottom:"20px" }}>
            {[results.contractA, results.contractB].map((c, i) => (
              <div key={i} style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:"var(--radius-lg)", padding:"20px", textAlign:"center" }}>
                <div style={{ fontFamily:"var(--font-display)", fontSize:"12px", color:"var(--text-dim)", textTransform:"uppercase", letterSpacing:"1px", marginBottom:"6px" }}>Version {i===0?"A":"B"}</div>
                <div style={{ fontFamily:"var(--font-display)", fontSize:"42px", fontWeight:"800", color:getScoreColor(c.fairnessScore), lineHeight:1, textShadow:`0 0 20px ${getScoreColor(c.fairnessScore)}50` }}>{c.fairnessScore.toFixed(1)}</div>
                <div style={{ color:"var(--text-muted)", fontSize:"12px", marginTop:"4px" }}>{c.fileName}</div>
                <div style={{ marginTop:"8px", display:"flex", gap:"8px", justifyContent:"center", fontSize:"12px" }}>
                  {["HIGH","MEDIUM","LOW"].map(lv => (
                    <span key={lv} style={{ color: lv==="HIGH"?"var(--red)":lv==="MEDIUM"?"var(--amber)":"var(--green)" }}>
                      {c.clauses.filter(cl=>cl.analysis?.risk_level===lv).length} {lv.toLowerCase()}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Diff arrow */}
          <div style={{ textAlign:"center", marginBottom:"20px" }}>
            {(() => {
              const diff = results.contractB.fairnessScore - results.contractA.fairnessScore;
              const color = diff > 0 ? "var(--green)" : diff < 0 ? "var(--red)" : "var(--text-muted)";
              return <span style={{ fontFamily:"var(--font-display)", fontSize:"18px", color, fontWeight:"700" }}>
                {diff > 0 ? "▲" : diff < 0 ? "▼" : "="} {Math.abs(diff).toFixed(1)} points {diff > 0 ? "better" : diff < 0 ? "worse" : "no change"}
              </span>;
            })()}
          </div>

          {/* Comparison verdict */}
          {results.comparison && (
            <div style={{ background:"var(--bg2)", border:"1px solid var(--border)", borderRadius:"var(--radius-lg)", padding:"22px", marginBottom:"20px" }}>
              <div style={{ fontFamily:"var(--font-display)", fontSize:"11px", color:"var(--text-dim)", textTransform:"uppercase", letterSpacing:"1px", marginBottom:"10px" }}>Comparison Analysis</div>
              <p style={{ fontSize:"15px", color:"var(--text)", lineHeight:"1.65", marginBottom:"16px" }}>{results.comparison.verdict}</p>
              <div style={{ marginBottom:"10px" }}>
                {(REC[results.comparison.recommendation] || REC.NEGOTIATE_FURTHER) && (
                  <span style={{ background:"var(--bg3)", border:`1px solid var(--border2)`, borderRadius:"8px", padding:"7px 16px", fontFamily:"var(--font-display)", fontSize:"14px", fontWeight:"700", color:(REC[results.comparison.recommendation]||REC.NEGOTIATE_FURTHER).color }}>
                    {(REC[results.comparison.recommendation]||REC.NEGOTIATE_FURTHER).label}
                  </span>
                )}
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"16px", marginTop:"16px" }}>
                <div>
                  <div style={{ fontFamily:"var(--font-display)", fontSize:"11px", color:"var(--green)", textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:"8px" }}>✅ Improvements in B</div>
                  {results.comparison.improvements?.length ? results.comparison.improvements.map((t,i)=>(
                    <div key={i} style={{ fontSize:"13px", color:"var(--text-muted)", marginBottom:"6px", paddingLeft:"10px", borderLeft:"2px solid var(--green-border)" }}>{t}</div>
                  )) : <div style={{ fontSize:"13px", color:"var(--text-dim)" }}>None detected</div>}
                </div>
                <div>
                  <div style={{ fontFamily:"var(--font-display)", fontSize:"11px", color:"var(--red)", textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:"8px" }}>⚠ Regressions in B</div>
                  {results.comparison.regressions?.length ? results.comparison.regressions.map((t,i)=>(
                    <div key={i} style={{ fontSize:"13px", color:"var(--text-muted)", marginBottom:"6px", paddingLeft:"10px", borderLeft:"2px solid var(--red-border)" }}>{t}</div>
                  )) : <div style={{ fontSize:"13px", color:"var(--text-dim)" }}>None detected</div>}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </main>
  );
}
