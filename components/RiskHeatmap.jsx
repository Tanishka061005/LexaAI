"use client";
export default function RiskHeatmap({ clauses }) {
  if (!clauses?.length) return null;
  const getColor = (impact, prob) => {
    const score = impact * prob;
    if (score >= 15) return { bg: "var(--red-bg)", border: "var(--red-border)", dot: "var(--red)" };
    if (score >= 6) return { bg: "var(--amber-bg)", border: "var(--amber-border)", dot: "var(--amber)" };
    return { bg: "var(--green-bg)", border: "var(--green-border)", dot: "var(--green)" };
  };
  const mapped = clauses.map(c => {
    const rs = c.analysis?.risk_score || 5;
    const impact = Math.min(5, Math.ceil(rs / 2));
    const rf = c.analysis?.red_flags?.length || 0;
    const prob = Math.min(5, rf + 1);
    return { ...c, impact, prob };
  });

  return (
    <div>
      <div style={{ fontFamily:"var(--font-display)", fontSize:"11px", color:"var(--text-dim)", textTransform:"uppercase", letterSpacing:"1px", marginBottom:"12px" }}>
        Risk Heatmap — Impact vs Probability
      </div>
      <div style={{ background:"var(--bg3)", borderRadius:"var(--radius-lg)", border:"1px solid var(--border)", padding:"16px", position:"relative", overflowX:"auto" }}>
        <div style={{ display:"grid", gridTemplateColumns:"32px repeat(5,1fr)", gridTemplateRows:"repeat(5,40px) 32px", gap:"3px", minWidth:"320px" }}>
          {[5,4,3,2,1].map(impact =>
            [0,...[1,2,3,4,5]].map((prob, pi) => {
              if (pi === 0) return (
                <div key={"y"+impact} style={{ display:"flex", alignItems:"center", justifyContent:"center", color:"var(--text-dim)", fontSize:"11px" }}>{impact}</div>
              );
              const cellClauses = mapped.filter(c => c.impact === impact && c.prob === prob);
              const { bg, border, dot } = getColor(impact, prob);
              return (
                <div key={impact+"-"+prob} style={{ background: cellClauses.length ? bg : "var(--bg2)", border:`1px solid ${cellClauses.length ? border : "var(--border)"}`, borderRadius:"6px", display:"flex", flexWrap:"wrap", gap:"3px", padding:"4px", alignItems:"center", justifyContent:"center", minHeight:"40px", position:"relative" }}
                  title={cellClauses.map(c => c.title).join(", ")}>
                  {cellClauses.map((c,i) => (
                    <div key={i} style={{ width:"8px", height:"8px", borderRadius:"50%", background:dot, boxShadow:`0 0 6px ${dot}` }} title={c.title} />
                  ))}
                </div>
              );
            })
          )}
          <div style={{ gridColumn:"1", display:"flex", alignItems:"center", justifyContent:"center" }} />
          {[1,2,3,4,5].map(p => (
            <div key={"x"+p} style={{ display:"flex", alignItems:"center", justifyContent:"center", color:"var(--text-dim)", fontSize:"11px" }}>{p}</div>
          ))}
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:"8px", fontSize:"11px", color:"var(--text-dim)" }}>
          <span>↑ Impact</span><span>Probability →</span>
        </div>
        <div style={{ display:"flex", gap:"16px", marginTop:"12px", flexWrap:"wrap" }}>
          {clauses.slice(0,8).map((c,i) => {
            const mc = mapped[i];
            const { dot } = mc ? getColor(mc.impact, mc.prob) : { dot: "var(--text-dim)" };
            return (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:"6px", fontSize:"12px", color:"var(--text-muted)" }}>
                <div style={{ width:"8px", height:"8px", borderRadius:"50%", background:dot, flexShrink:0 }} />
                <span>{c.title}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
