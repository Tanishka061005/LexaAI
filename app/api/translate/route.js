import { NextResponse } from "next/server";
import { callGroqText } from "@/lib/groq";

const LANGUAGES = {
  hi: "Hindi",
  mr: "Marathi",
  gu: "Gujarati",
  ta: "Tamil",
  te: "Telugu",
  bn: "Bengali",
};

export async function POST(req) {
  try {
    const { clauses, summary, language } = await req.json();
    const langName = LANGUAGES[language] || language;

    const contentToTranslate = {
      overall_verdict: summary?.overall_verdict,
      sign_recommendation: summary?.sign_recommendation,
      clauses: clauses.map(c => ({
        title: c.title,
        plain_language: c.analysis?.plain_language,
        red_flags: c.analysis?.red_flags,
        suggested_rewrite: c.analysis?.suggested_rewrite,
      }))
    };

    const system = "You are a professional translator specializing in Indian legal documents. Translate accurately into " + langName + " while keeping legal terms clear for non-lawyers. Keep all JSON keys in English, only translate the values.";
    const user = "Translate all text values in this JSON to " + langName + ". Keep JSON structure identical, only translate string values. Keep numbers, HIGH/MEDIUM/LOW, SIGN/NEGOTIATE/REJECT as-is.\n\n" + JSON.stringify(contentToTranslate);

    const raw = await callGroqText(system, user, 3000, 0.2);
    let translated;
    try {
      const clean = raw.replace(/```json\s*/gi,"").replace(/```\s*/gi,"").trim();
      const si = clean.indexOf("{"), ei = clean.lastIndexOf("}");
      translated = JSON.parse(si !== -1 ? clean.slice(si, ei+1) : clean);
    } catch(e) {
      return NextResponse.json({ error: "Translation parsing failed" }, { status: 500 });
    }
    return NextResponse.json({ success: true, translated, language, languageName: langName });
  } catch (error) {
    return NextResponse.json({ error: "Translation failed: " + error.message }, { status: 500 });
  }
}
