import { NextResponse } from "next/server";
import { callGroqText } from "@/lib/groq";

export async function POST(req) {
  try {
    const { clauses, fileName, fairnessScore, recipientName, senderName, senderDesignation } = await req.json();
    const highRiskClauses = clauses.filter(c => c.analysis?.risk_level === "HIGH" || c.analysis?.risk_level === "MEDIUM");
    const clauseDetails = highRiskClauses.map(c =>
      "- Clause: " + c.title + "\n  Issue: " + c.analysis.red_flags?.join(", ") + "\n  Suggested: " + c.analysis.suggested_rewrite
    ).join("\n\n");

    const system = "You are a senior Indian corporate lawyer drafting professional negotiation correspondence. Write formal, assertive but respectful legal letters in the style of Indian corporate law firms.";
    const user = "Draft a professional negotiation letter for an Indian SME regarding the following contract issues.\n\n" +
      "SENDER: " + (senderName || "[SME Representative]") + ", " + (senderDesignation || "Authorized Signatory") + "\n" +
      "RECIPIENT: " + (recipientName || "[Other Party]") + "\n" +
      "CONTRACT FAIRNESS SCORE: " + fairnessScore + "/10\n\n" +
      "CLAUSES TO NEGOTIATE:\n" + clauseDetails + "\n\n" +
      "Write a formal letter that: (1) Acknowledges the contract, (2) Professionally raises each concern with legal grounding under Indian law, (3) Proposes specific amendments, (4) Maintains a cooperative tone. Include proper salutation, body paragraphs per clause, and closing. Use Indian legal letter format with subject line.";

    const letter = await callGroqText(system, user, 2000, 0.4);
    return NextResponse.json({ success: true, letter });
  } catch (error) {
    return NextResponse.json({ error: "Letter generation failed: " + error.message }, { status: 500 });
  }
}
