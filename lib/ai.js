import Groq from 'groq-sdk'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

// ─── Robust JSON extractor ────────────────────────────────────────────────────
export function extractJSON(raw, type = 'object') {
  let text = raw.replace(/```json\s*/gi, '').replace(/```\s*/gi, '').trim()
  try { return JSON.parse(text) } catch (_) {}
  const s = type === 'array' ? '[' : '{'
  const e = type === 'array' ? ']' : '}'
  const si = text.indexOf(s), ei = text.lastIndexOf(e)
  if (si !== -1 && ei !== -1 && ei > si) {
    try { return JSON.parse(text.slice(si, ei + 1)) } catch (_) {}
  }
  for (const [a, b] of [['[', ']'], ['{', '}']]) {
    const ai = text.indexOf(a), bi = text.lastIndexOf(b)
    if (ai !== -1 && bi !== -1 && bi > ai) {
      try { return JSON.parse(text.slice(ai, bi + 1)) } catch (_) {}
    }
  }
  throw new Error('Could not parse JSON from: ' + raw.substring(0, 200))
}

// ─── Base Groq call ───────────────────────────────────────────────────────────
export async function callGroq(userPrompt, maxTokens = 1024, temperature = 0.2, systemPrompt = null) {
  const messages = [
    {
      role: 'system',
      content: systemPrompt || 'You are a JSON-only API. Your ENTIRE response must be valid parseable JSON — no markdown, no backticks, no explanation, no text before or after the JSON.',
    },
    { role: 'user', content: userPrompt },
  ]
  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages,
    temperature,
    max_tokens: maxTokens,
  })
  return response.choices[0].message.content.trim()
}

// ─── Extract text from buffer ─────────────────────────────────────────────────
export async function extractTextFromBuffer(buffer, filename) {
  if (filename.endsWith('.pdf')) {
    const pdfParse = (await import('pdf-parse')).default
    const data = await pdfParse(buffer, { max: 0 })
    const text = data.text || ''
    if (text.trim().length < 50) throw new Error('PDF appears to be scanned or image-based. Please upload a text-based PDF or paste content into a .txt file.')
    return text
  } else if (filename.endsWith('.docx')) {
    const mammoth = await import('mammoth')
    const result = await mammoth.extractRawText({ buffer })
    return result.value
  } else {
    return buffer.toString('utf-8')
  }
}

// ─── Step 1: Extract clauses ──────────────────────────────────────────────────
export async function extractClauses(contractText) {
  const prompt =
    'You are a legal document analyzer specializing in Indian contract law.\n\n' +
    'Extract 6 to 10 of the most legally significant clauses from the contract below.\n' +
    'For each clause: id (number), title (3-6 words), category (Payment Terms / Liability / Termination / Penalties / IP / Dispute Resolution / Confidentiality / Indemnification / Non-Compete / Amendments / Governing Law), text (2-3 sentence summary).\n\n' +
    'CONTRACT TEXT:\n' + contractText.substring(0, 6000) +
    '\n\nJSON array only:\n[{"id":1,"title":"...","category":"...","text":"..."}]'
  const raw = await callGroq(prompt, 2500, 0.1)
  return extractJSON(raw, 'array')
}

// ─── Step 2: Analyze clause with benchmarking ─────────────────────────────────
export async function analyzeClause(clause) {
  const prompt =
    'You are LexaAI, an expert in Indian contract law (Indian Contract Act 1872, MSME Act 2006, Arbitration & Conciliation Act 1996).\n\n' +
    'Analyze this contract clause for an Indian SME. Return JSON with these keys:\n' +
    '- risk_level: "HIGH" / "MEDIUM" / "LOW"\n' +
    '- risk_score: 1-10 (10 = most risky for SME)\n' +
    '- plain_language: 2-3 sentences in simple English for a non-lawyer business owner\n' +
    '- red_flags: array of specific concerns (empty array if none)\n' +
    '- suggested_rewrite: fairer version in 1-3 sentences\n' +
    '- indian_law_note: relevant Indian law reference or null\n' +
    '- benchmark: object with keys: industry_standard (what is normal for this clause type in India), sme_position (how this clause compares: "Favorable" / "Neutral" / "Unfavorable"), benchmark_note (one sentence comparison)\n\n' +
    'CLAUSE TITLE: ' + clause.title + '\n' +
    'CATEGORY: ' + clause.category + '\n' +
    'CLAUSE TEXT: ' + clause.text + '\n\n' +
    'JSON only: {"risk_level":"HIGH","risk_score":8,"plain_language":"...","red_flags":["..."],"suggested_rewrite":"...","indian_law_note":"...","benchmark":{"industry_standard":"...","sme_position":"Unfavorable","benchmark_note":"..."}}'
  const raw = await callGroq(prompt, 1000, 0.2)
  return extractJSON(raw, 'object')
}

// ─── Step 3: Fairness score ───────────────────────────────────────────────────
export function calculateFairnessScore(analyzedClauses) {
  if (!analyzedClauses.length) return 5
  const total = analyzedClauses.reduce((s, c) => s + (c.analysis?.risk_score || 5), 0)
  const avg = total / analyzedClauses.length
  let score = 10 - avg
  const highCount = analyzedClauses.filter(c => c.analysis?.risk_level === 'HIGH').length
  score -= highCount * 0.3
  return Math.max(1, Math.min(10, Math.round(score * 10) / 10))
}

// ─── Step 4: Summary ─────────────────────────────────────────────────────────
export async function generateSummary(analyzedClauses, fairnessScore) {
  const clauseSummary = analyzedClauses
    .map(c => `- ${c.title} (${c.analysis?.risk_level} risk, score ${c.analysis?.risk_score}/10): ${c.analysis?.plain_language}`)
    .join('\n')
  const prompt =
    'You are LexaAI. Based on this Indian SME contract analysis, return JSON with:\n' +
    '- overall_verdict: one strong sentence verdict\n' +
    '- top_concerns: array of 3 most critical issues\n' +
    '- negotiation_tips: array of 3 practical tips\n' +
    '- risk_summary: one sentence describing the overall risk pattern\n\n' +
    'FAIRNESS SCORE: ' + fairnessScore + '/10\n' +
    'CLAUSES:\n' + clauseSummary + '\n\n' +
    'JSON only: {"overall_verdict":"...","top_concerns":["...","...","..."],"negotiation_tips":["...","...","..."],"risk_summary":"..."}'
  const raw = await callGroq(prompt, 800, 0.3)
  return extractJSON(raw, 'object')
}

// ─── Feature: Negotiation Letter ─────────────────────────────────────────────
export async function generateNegotiationLetter(analyzedClauses, fairnessScore, partyName = 'the other party') {
  const highRisk = analyzedClauses.filter(c => c.analysis?.risk_level === 'HIGH')
  const medRisk = analyzedClauses.filter(c => c.analysis?.risk_level === 'MEDIUM')
  const clauseDetails = [...highRisk, ...medRisk]
    .map(c => `Clause: ${c.title}\nConcern: ${c.analysis?.red_flags?.join('; ')}\nProposed rewrite: ${c.analysis?.suggested_rewrite}`)
    .join('\n\n')

  const prompt =
    'You are a professional Indian business lawyer drafting a contract negotiation letter for an SME client.\n\n' +
    'Write a formal but firm negotiation letter to ' + partyName + ' requesting amendments to the contract.\n' +
    'The letter should:\n' +
    '1. Open professionally acknowledging receipt of the contract\n' +
    '2. Reference the overall fairness concern (score: ' + fairnessScore + '/10)\n' +
    '3. List each problematic clause with the specific proposed rewrite, citing Indian law where relevant\n' +
    '4. Close constructively, expressing willingness to proceed once amendments are agreed\n' +
    '5. Use formal legal letter format with Subject, Dear Sir/Madam, numbered points, Yours faithfully\n\n' +
    'PROBLEMATIC CLAUSES:\n' + clauseDetails + '\n\n' +
    'Return a plain text letter (not JSON). Write the complete letter now:'

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      { role: 'system', content: 'You are a professional Indian business lawyer. Write formal, precise legal correspondence.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.4,
    max_tokens: 1500,
  })
  return response.choices[0].message.content.trim()
}

// ─── Feature: Clause Q&A ──────────────────────────────────────────────────────
export async function answerClauseQuestion(question, analyzedClauses, contractText) {
  const clauseContext = analyzedClauses
    .map(c => `[${c.title}]: ${c.text} | Risk: ${c.analysis?.risk_level} | ${c.analysis?.plain_language}`)
    .join('\n')

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: 'You are LexaAI, an expert in Indian contract law. Answer questions about the contract in plain, simple English that a non-lawyer Indian SME owner can understand. Be direct, practical, and cite specific clauses. Keep answers under 150 words.',
      },
      {
        role: 'user',
        content: 'CONTRACT CLAUSES ANALYZED:\n' + clauseContext + '\n\nQUESTION: ' + question,
      },
    ],
    temperature: 0.3,
    max_tokens: 400,
  })
  return response.choices[0].message.content.trim()
}

// ─── Feature: Multi-language translation ─────────────────────────────────────
export async function translateSummary(summary, analyzedClauses, language) {
  const langMap = { hindi: 'Hindi', marathi: 'Marathi', gujarati: 'Gujarati', tamil: 'Tamil', telugu: 'Telugu' }
  const langName = langMap[language] || 'Hindi'

  const content =
    'Overall: ' + summary.overall_verdict + '\n' +
    'Top Concerns: ' + summary.top_concerns?.join('; ') + '\n' +
    'Tips: ' + summary.negotiation_tips?.join('; ') + '\n\n' +
    'Clause Summaries:\n' +
    analyzedClauses.map(c => `- ${c.title}: ${c.analysis?.plain_language}`).join('\n')

  const response = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [
      {
        role: 'system',
        content: `You are a legal translator. Translate the following contract analysis into ${langName}. Keep legal terms accurate but use simple everyday language. Return JSON with keys: overall_verdict, top_concerns (array), negotiation_tips (array), clause_summaries (array of {title, summary}).`,
      },
      { role: 'user', content: content },
    ],
    temperature: 0.2,
    max_tokens: 2000,
  })
  const raw = response.choices[0].message.content.trim()
  return extractJSON(raw, 'object')
}

// ─── Feature: Contract Comparison ────────────────────────────────────────────
export async function compareContracts(clauses1, clauses2, score1, score2) {
  const summary1 = clauses1.map(c => `${c.title}: ${c.analysis?.risk_level} (${c.analysis?.risk_score}/10)`).join(', ')
  const summary2 = clauses2.map(c => `${c.title}: ${c.analysis?.risk_level} (${c.analysis?.risk_score}/10)`).join(', ')

  const prompt =
    'Compare these two versions of a contract for an Indian SME.\n\n' +
    'CONTRACT A (Score: ' + score1 + '/10):\n' + summary1 + '\n\n' +
    'CONTRACT B (Score: ' + score2 + '/10):\n' + summary2 + '\n\n' +
    'Return JSON with:\n' +
    '- winner: "A" or "B" or "Equal"\n' +
    '- winner_reason: one sentence why\n' +
    '- improvements: array of things that got better from A to B (or empty)\n' +
    '- regressions: array of things that got worse from A to B (or empty)\n' +
    '- unchanged_risks: array of risks that remain in both\n' +
    '- recommendation: one sentence advice for the SME\n\n' +
    'JSON only: {"winner":"B","winner_reason":"...","improvements":["..."],"regressions":["..."],"unchanged_risks":["..."],"recommendation":"..."}'
  const raw = await callGroq(prompt, 1000, 0.2)
  return extractJSON(raw, 'object')
}
