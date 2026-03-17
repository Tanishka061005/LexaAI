"use client";
import { useState, useEffect } from "react";
import { getScoreLabel } from "@/lib/scoring";

export default function ScoreGauge({ score }) {
  const [displayed, setDisplayed] = useState(0);
  const radius = 85;
  const circ = 2 * Math.PI * radius;
  const progress = (displayed / 10) * circ;
  const offset = circ - progress;
  const { label, color } = getScoreLabel(score);

  useEffect(() => {
    let cur = 0;
    const step = score / 60;
    const iv = setInterval(() => {
      cur = Math.min(cur + step, score);
      setDisplayed(Math.round(cur * 10) / 10);
      if (cur >= score) clearInterval(iv);
    }, 20);
    return () => clearInterval(iv);
  }, [score]);

  return (
    <div style={{ position: "relative", width: "220px", height: "220px" }}>
      <svg width="220" height="220" viewBox="0 0 220 220" style={{ transform: "rotate(-90deg)" }}>
        {/* Track */}
        <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth="14" />
        {/* Glow layer */}
        <circle cx="110" cy="110" r={radius} fill="none" stroke={color} strokeWidth="14"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ filter: `blur(6px)`, opacity: 0.4, transition: "stroke-dashoffset 0.03s" }} />
        {/* Main arc */}
        <circle cx="110" cy="110" r={radius} fill="none" stroke={color} strokeWidth="10"
          strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.03s" }} />
      </svg>
      {/* Center text */}
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "48px", fontWeight: "800", color, lineHeight: 1, textShadow: `0 0 32px ${color}60` }}>
          {displayed.toFixed(1)}
        </div>
        <div style={{ color: "var(--text-muted)", fontSize: "13px", marginTop: "2px" }}>out of 10</div>
        <div style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: "700", color, marginTop: "6px" }}>{label}</div>
      </div>
    </div>
  );
}