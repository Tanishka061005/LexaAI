import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

// Robust JSON extractor
export function extractJSON(raw, type = "object") {
  let text = raw.replace(/```json\s*/gi, "").replace(/```\s*/gi, "").trim();
  try { return JSON.parse(text); } catch (_) {}
  const s = type === "array" ? "[" : "{";
  const e = type === "array" ? "]" : "}";
  const si = text.indexOf(s), ei = text.lastIndexOf(e);
  if (si !== -1 && ei !== -1 && ei > si) {
    try { return JSON.parse(text.slice(si, ei + 1)); } catch (_) {}
  }
  for (const [a, b] of [["[","]"],["{","}"]]) {
    const ai = text.indexOf(a), bi = text.lastIndexOf(b);
    if (ai !== -1 && bi !== -1 && bi > ai) {
      try { return JSON.parse(text.slice(ai, bi + 1)); } catch (_) {}
    }
  }
  throw new Error("JSON parse failed: " + raw.substring(0, 200));
}

export async function callGroq(userPrompt, maxTokens = 1500, temperature = 0.2) {
  const response = await groq.chat.completions.create({
    model: "llama-3.1-8b-instant",
    messages: [
      { role: "system", content: "You are a JSON-only API. Your ENTIRE response must be valid parseable JSON — no markdown, no backticks, no explanation, no text before or after the JSON." },
      { role: "user", content: userPrompt }
    ],
    temperature,
    max_tokens: maxTokens,
  });
  const raw = response.choices[0].message.content.trim();
  console.log("[Groq]", raw.substring(0, 150));
  return raw;
}

export async function callGroqText(systemPrompt, userPrompt, maxTokens = 1500, temperature = 0.4) {
  const response = await groq.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    temperature,
    max_tokens: maxTokens,
  });
  return response.choices[0].message.content.trim();
}
