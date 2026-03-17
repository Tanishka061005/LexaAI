// Clause benchmarks for Indian contracts
export const BENCHMARKS = {
  "Payment Terms": { standard: "30-45 days", law: "MSME Development Act 2006 mandates max 45 days for MSME suppliers", warningDays: 45 },
  "Termination": { standard: "30 days notice for both parties", law: "Indian Contract Act 1872 - unilateral termination rights should be equal" },
  "Penalties": { standard: "0.5-1% per week, capped at 10%", law: "Indian Contract Act S.74 - penalty must be reasonable pre-estimate of loss" },
  "Dispute Resolution": { standard: "Mutually appointed arbitrator under Arbitration & Conciliation Act 1996", law: "Arbitration and Conciliation Act 1996" },
  "Liability": { standard: "Mutual liability cap at total contract value", law: "Indian Contract Act 1872 - indemnity clauses must be reasonable" },
  "Intellectual Property": { standard: "IP vests in creator unless paid for separately", law: "Copyright Act 1957 - IP transfer requires explicit written assignment" },
  "Confidentiality": { standard: "2-3 years post-termination, mutual obligation", law: "Indian Contract Act 1872 - reasonable restriction on duration required" },
  "Non-Compete": { standard: "Max 1 year, specific geography, reasonable scope", law: "Indian Contract Act S.27 - restraint of trade is void unless reasonable" },
};

export function getBenchmark(category) {
  for (const [key, val] of Object.entries(BENCHMARKS)) {
    if (category.toLowerCase().includes(key.toLowerCase())) return { category: key, ...val };
  }
  return null;
}

export function calculateFairnessScore(analyzedClauses) {
  if (!analyzedClauses.length) return 5;
  const totalRisk = analyzedClauses.reduce((sum, c) => sum + (c.analysis?.risk_score || 5), 0);
  const avgRisk = totalRisk / analyzedClauses.length;
  let fairness = 10 - avgRisk;
  const highCount = analyzedClauses.filter(c => c.analysis?.risk_level === "HIGH").length;
  fairness -= highCount * 0.3;
  return Math.max(1, Math.min(10, Math.round(fairness * 10) / 10));
}

export function getScoreLabel(score) {
  if (score >= 8) return { label: "Fair Contract", color: "#10b981", desc: "This contract is reasonably balanced." };
  if (score >= 6) return { label: "Moderate Risk", color: "#f59e0b", desc: "Some clauses need attention before signing." };
  if (score >= 4) return { label: "High Risk", color: "#f97316", desc: "Several unfavorable clauses detected. Negotiate before signing." };
  return { label: "Predatory Contract", color: "#ef4444", desc: "This contract is heavily one-sided. Do not sign without legal review." };
}
