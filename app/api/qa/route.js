import { NextResponse } from "next/server";
import { callGroqText } from "@/lib/groq";

export async function POST(req) {
  try {
    const { question, contractText, clauses, history } = await req.json();
    const clauseSummary = clauses?.map(c =>
      c.title + " (" + c.category + ", " + c.analysis?.risk_level + " risk): " + c.text
    ).join("\n") || "";

    const historyText = history?.slice(-6).map(h => (h.role === "user" ? "User: " : "LexaAI: ") + h.content).join("\n") || "";

    const system = "You are LexaAI, an expert in Indian contract law. Answer questions about contracts in simple, clear English that a non-lawyer Indian business owner can understand. Always cite relevant Indian law when applicable. Be direct and practical.";
    const user = "CONTRACT CLAUSES ANALYZED:\n" + clauseSummary +
      "\n\nCONTRACT EXCERPT:\n" + (contractText || "").substring(0, 3000) +
      (historyText ? "\n\nCONVERSATION HISTORY:\n" + historyText : "") +
      "\n\nQUESTION: " + question +
      "\n\nAnswer in 2-4 sentences. Be specific to this contract. Cite Indian law where relevant.";

    const answer = await callGroqText(system, user, 600, 0.3);
    return NextResponse.json({ success: true, answer });
  } catch (error) {
    return NextResponse.json({ error: "QA failed: " + error.message }, { status: 500 });
  }
}
