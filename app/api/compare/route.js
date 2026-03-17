import { NextResponse } from "next/server";
import { extractText } from "@/lib/extract";
import { callGroq, extractJSON } from "@/lib/groq";
import { calculateFairnessScore, getBenchmark } from "@/lib/scoring";

async function extractClauses(contractText) {
  const prompt =
    "Extract 6-10 key legal clauses from this Indian contract.\n" +
    "For each: id (number), title (3-6 words), category, text (1-3 sentence summary).\n\n" +
    "CONTRACT:\n" + contractText.substring(0, 6000) +
    '\n\nJSON array only: [{"id":1,"title":"...","category":"...","text":"..."}]';
  const raw = await callGroq(prompt, 2000, 0.1);
  return extractJSON(raw, "array");
}

async function analyzeClause(clause) {
  const prompt =
    "Analyze this Indian SME contract clause. Return JSON:\n" +
    "risk_level (HIGH/MEDIUM/LOW), risk_score (1-10), plain_language (2 sentences), red_flags (array), suggested_rewrite (1 sentence).\n\n" +
    "CLAUSE: " + clause.title + "\nTEXT: " + clause.text +
    '\n\nJSON only: {"risk_level":"MEDIUM","risk_score":5,"plain_language":"...","red_flags":[],"suggested_rewrite":"..."}';
  const raw = await callGroq(prompt, 600, 0.2);
  return extractJSON(raw, "object");
}

async function generateComparison(clauses1, clauses2, score1, score2) {
  const prompt =
    "Compare two versions of an Indian SME contract.\n" +
    "CONTRACT A score: " + score1 + "/10, clauses: " + clauses1.map(c => c.title + "(" + c.analysis.risk_level + ")").join(", ") + "\n" +
    "CONTRACT B score: " + score2 + "/10, clauses: " + clauses2.map(c => c.title + "(" + c.analysis.risk_level + ")").join(", ") + "\n\n" +
    "Return JSON: verdict (which is better and why, 2 sentences), improvements (array of what got better in B), regressions (array of what got worse in B), recommendation (ACCEPT_B/REJECT_B/NEGOTIATE_FURTHER).\n\n" +
    'JSON only: {"verdict":"...","improvements":["..."],"regressions":["..."],"recommendation":"ACCEPT_B"}';
  const raw = await callGroq(prompt, 800, 0.3);
  return extractJSON(raw, "object");
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file1 = formData.get("contract1");
    const file2 = formData.get("contract2");
    if (!file1 || !file2) return NextResponse.json({ error: "Two contracts required" }, { status: 400 });

    const [buf1, buf2] = await Promise.all([
      file1.arrayBuffer().then(Buffer.from),
      file2.arrayBuffer().then(Buffer.from)
    ]);
    const [text1, text2] = await Promise.all([
      extractText(buf1, file1.name),
      extractText(buf2, file2.name)
    ]);

    const [rawClauses1, rawClauses2] = await Promise.all([extractClauses(text1), extractClauses(text2)]);

    const [analyzed1, analyzed2] = await Promise.all([
      Promise.all(rawClauses1.map(async c => { try { return { ...c, analysis: await analyzeClause(c), benchmark: getBenchmark(c.category) }; } catch { return { ...c, analysis: { risk_level:"MEDIUM", risk_score:5, plain_language:"N/A", red_flags:[], suggested_rewrite:"" }, benchmark: null }; } })),
      Promise.all(rawClauses2.map(async c => { try { return { ...c, analysis: await analyzeClause(c), benchmark: getBenchmark(c.category) }; } catch { return { ...c, analysis: { risk_level:"MEDIUM", risk_score:5, plain_language:"N/A", red_flags:[], suggested_rewrite:"" }, benchmark: null }; } }))
    ]);

    const score1 = calculateFairnessScore(analyzed1);
    const score2 = calculateFairnessScore(analyzed2);
    let comparison;
    try { comparison = await generateComparison(analyzed1, analyzed2, score1, score2); }
    catch (e) { comparison = { verdict: "Comparison complete.", improvements: [], regressions: [], recommendation: "NEGOTIATE_FURTHER" }; }

    return NextResponse.json({ success: true, contractA: { fileName: file1.name, fairnessScore: score1, clauses: analyzed1 }, contractB: { fileName: file2.name, fairnessScore: score2, clauses: analyzed2 }, comparison });
  } catch (error) {
    return NextResponse.json({ error: "Comparison failed: " + error.message }, { status: 500 });
  }
}
