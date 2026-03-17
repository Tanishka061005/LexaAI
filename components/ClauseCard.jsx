"use client";
import { useState } from "react";

const RISK = {
  HIGH:   { color:"var(--red)",   bg:"var(--red-bg)",   border:"var(--red-border)",   emoji:"🔴" },
  MEDIUM: { color:"var(--amber)", bg:"var(--amber-bg)", border:"var(--amber-border)", emoji:"🟡" },
  LOW:    { color:"var(--green)", bg:"var(--green-bg)", border:"var(--green-border)", emoji:"🟢" },
};

export default function ClauseCard({ clause, index, translated }) {
  const [open, setOpen] = useState(false);
  const risk = RISK[clause.analysis?.risk_level] || RISK.MEDIUM;
  const a = clause.analysis || {};
  const t = translated || {};
  const bench = clause.benchmark;

  return (
    <div style={{ background:"var(--bg2)", border:`1px solid ${open ? risk.border : "var(--border)"}`, borderLeft:`3px solid ${risk.color}`, borderRadius:"var(--radius)", overflow:"hidden", transition:"border-color 0.2s", animation:`fadeUp 0.4s ease ${index * 0.06}s both` }}>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", cursor:"pointer", userSelect:"none" }} onClick={() => setOpen(!open)}>
        <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
          <span style={{ fontSize:"16px" }}>{risk.emoji}</span>
          <div>
            <div style={{ fontFamily:"var(--font-display)", fontWeight:"600", fontSize:"14px" }}>{t.title || clause.title}</div>
            <div style={{ color:"var(--text-muted)", fontSize:"11px", marginTop:"1px" }}>{clause.category}</div>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
          {bench && (
            <div style={{ background:"var(--accent-glow)", border:"1px solid rgba(79,124,255,0.25)", borderRadius:"5px", padding:"3px 8px", fontSize:"10px", color:"var(--accent)", fontFamily:"var(--font-display)", letterSpacing:"0.3px" }}>
              ⚖ BENCHMARKED
            </div>
          )}
          <div style={{ background:risk.bg, border:`1px solid ${risk.border}`, color:risk.color, borderRadius:"5px", padding:"3px 9px", fontSize:"11px", fontFamily:"var(--font-display)", fontWeight:"600" }}>
            {a.risk_score}/10
          </div>
          <span style={{ color:"var(--text-dim)", fontSize:"14px" }}>{open ? "▲" : "▼"}</span>
        </div>
      </div>

      {open && (
        <div style={{ padding:"0 18px 18px", borderTop:"1px solid var(--border)" }}>
          <div style={{ marginTop:"14px", background:"var(--bg3)", borderRadius:"8px", padding:"12px 14px" }}>
            <div style={{ fontSize:"10px", color:"var(--text-dim)", textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:"6px", fontFamily:"var(--font-display)" }}>💬 Plain Language</div>
            <div style={{ fontSize:"14px", color:"var(--text)", lineHeight:"1.65" }}>{t.plain_language || a.plain_language}</div>
          </div>

          {bench && (
            <div style={{ marginTop:"10px", background:"var(--accent-glow)", border:"1px solid rgba(79,124,255,0.2)", borderRadius:"8px", padding:"10px 14px" }}>
              <div style={{ fontSize:"10px", color:"var(--accent)", textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:"4px", fontFamily:"var(--font-display)" }}>⚖ Industry Benchmark</div>
              <div style={{ fontSize:"13px", color:"#a5b8ff" }}><strong>Standard:</strong> {bench.standard}</div>
              {a.benchmark_comparison && <div style={{ fontSize:"13px", color:"#a5b8ff", marginTop:"4px" }}>{a.benchmark_comparison}</div>}
              <div style={{ fontSize:"12px", color:"var(--text-muted)", marginTop:"4px" }}>📜 {bench.law}</div>
            </div>
          )}

          {(t.red_flags || a.red_flags)?.length > 0 && (
            <div style={{ marginTop:"10px" }}>
              <div style={{ fontSize:"10px", color:"var(--text-dim)", textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:"6px", fontFamily:"var(--font-display)" }}>⚠ Red Flags</div>
              <div style={{ display:"flex", flexDirection:"column", gap:"5px" }}>
                {(t.red_flags || a.red_flags).map((flag, i) => (
                  <div key={i} style={{ background:"var(--red-bg)", border:"1px solid var(--red-border)", borderRadius:"5px", padding:"7px 11px", fontSize:"13px", color:"#ffaaaa" }}>• {flag}</div>
                ))}
              </div>
            </div>
          )}

          {(t.suggested_rewrite || a.suggested_rewrite) && (
            <div style={{ marginTop:"10px" }}>
              <div style={{ fontSize:"10px", color:"var(--text-dim)", textTransform:"uppercase", letterSpacing:"0.8px", marginBottom:"6px", fontFamily:"var(--font-display)" }}>✏ Suggested Rewrite</div>
              <div style={{ background:"var(--green-bg)", border:"1px solid var(--green-border)", borderRadius:"8px", padding:"10px 12px", fontSize:"13px", color:"#80e8c8", lineHeight:"1.6" }}>
                {t.suggested_rewrite || a.suggested_rewrite}
              </div>
            </div>
          )}

          {a.indian_law_note && (
            <div style={{ marginTop:"10px", background:"rgba(79,124,255,0.06)", border:"1px solid rgba(79,124,255,0.15)", borderRadius:"7px", padding:"8px 12px", fontSize:"12px", color:"#a5b8ff", display:"flex", gap:"7px" }}>
              <span>🇮🇳</span><span>{a.indian_law_note}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
