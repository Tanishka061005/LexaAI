import { NextResponse } from "next/server";
import { extractText } from "@/lib/extract";
import { callGroq, extractJSON } from "@/lib/groq";
import { calculateFairnessScore, getBenchmark } from "@/lib/scoring";

async function extractClauses(contractText) {
  const prompt =
    "You are a legal document analyzer specializing in Indian contract law.\n" +
    "Extract 6 to 10 of the most legally significant clauses from the contract below.\n" +
    "For each clause provide: id (number), title (3-6 words), category (Payment Terms/Liability/Termination/Penalties/Intellectual Property/Dispute Resolution/Confidentiality/Non-Compete/Indemnification/Governing Law/Amendments/Supply Obligations), text (1-3 sentence summary).\n\n" +
    "CONTRACT:\n" + contractText.substring(0, 7000) +
    '\n\nJSON array only: [{"id":1,"title":"...","category":"...","text":"..."}]';
  const raw = await callGroq(prompt, 2500, 0.1);
  return extractJSON(raw, "array");
}

async function analyzeClause(clause) {
  const benchmark = getBenchmark(clause.category);
  const benchmarkNote = benchmark
    ? "\nINDUSTRY BENCHMARK for " + benchmark.category + ": " + benchmark.standard + ". Law: " + benchmark.law
    : "";
  const prompt =
    "You are LexaAI, expert in Indian contract law.\n" +
    "Analyze this clause for an Indian SME. Return JSON with keys:\n" +
    "risk_level (HIGH/MEDIUM/LOW), risk_score (1-10), plain_language (2-3 sentences), " +
    "red_flags (array), suggested_rewrite (fairer version), indian_law_note (or null), " +
    "benchmark_comparison (1 sentence comparing to industry standard, or null).\n\n" +
    "CLAUSE: " + clause.title + "\nCATEGORY: " + clause.category + "\nTEXT: " + clause.text + benchmarkNote +
    '\n\nJSON only: {"risk_level":"HIGH","risk_score":8,"plain_language":"...","red_flags":["..."],"suggested_rewrite":"...","indian_law_note":"...","benchmark_comparison":"..."}';
  const raw = await callGroq(prompt, 900, 0.2);
  return extractJSON(raw, "object");
}

async function generateSummary(analyzedClauses, fairnessScore) {
  const clauseSummary = analyzedClauses.map(c =>
    "- " + c.title + " (" + c.analysis.risk_level + " risk): " + c.analysis.plain_language
  ).join("\n");
  const prompt =
    "You are LexaAI. Return JSON with:\n" +
    "overall_verdict (1 sentence), top_concerns (array of 3), negotiation_tips (array of 3), " +
    "sme_impact (financial impact estimate if negative clauses triggered), " +
    "sign_recommendation (SIGN/NEGOTIATE/REJECT).\n\n" +
    "SCORE: " + fairnessScore + "/10\nCLAUSES:\n" + clauseSummary +
    '\n\nJSON only: {"overall_verdict":"...","top_concerns":["..."],"negotiation_tips":["..."],"sme_impact":"...","sign_recommendation":"NEGOTIATE"}';
  const raw = await callGroq(prompt, 900, 0.3);
  return extractJSON(raw, "object");
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("contract");
    if (!file) return NextResponse.json({ error: "No file uploaded" }, { status: 400 });

    const buffer = Buffer.from(await file.arrayBuffer());
    let contractText;
    try { contractText = await extractText(buffer, file.name); }
    catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }

    if (!contractText || contractText.trim().length < 100)
      return NextResponse.json({ error: "File appears empty." }, { status: 400 });

    let clauses;
    try { clauses = await extractClauses(contractText); }
    catch (e) { return NextResponse.json({ error: "Failed to extract clauses: " + e.message }, { status: 500 }); }

    const analyzedClauses = await Promise.all(clauses.map(async (clause) => {
      try {
        const analysis = await analyzeClause(clause);
        const benchmark = getBenchmark(clause.category);
        return { ...clause, analysis, benchmark };
      } catch (e) {
        return { ...clause, analysis: { risk_level: "MEDIUM", risk_score: 5, plain_language: "Analysis unavailable.", red_flags: [], suggested_rewrite: "Consult a lawyer.", indian_law_note: null, benchmark_comparison: null }, benchmark: null };
      }
    }));

    const fairnessScore = calculateFairnessScore(analyzedClauses);
    let summary;
    try { summary = await generateSummary(analyzedClauses, fairnessScore); }
    catch (e) { summary = { overall_verdict: "Review complete.", top_concerns: ["Review high-risk clauses", "Consult a lawyer", "Negotiate terms"], negotiation_tips: ["Request balanced liability", "MSME Act compliance", "Mutual arbitration"], sme_impact: "Significant financial risk possible.", sign_recommendation: "NEGOTIATE" }; }

    return NextResponse.json({ success: true, fileName: file.name, fairnessScore, clauses: analyzedClauses, summary, wordCount: contractText.split(" ").length, contractText: contractText.substring(0, 8000) });
  } catch (error) {
    return NextResponse.json({ error: "Analysis failed: " + error.message }, { status: 500 });
  }
}
