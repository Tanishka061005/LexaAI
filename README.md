# ⚖️ LexaAI v2 — Contract Intelligence for Indian SMEs

## Features
- 📊 Fairness Index Score /10
- ⚖ Clause Benchmarking (Indian Contract Act 1872, MSME Act)
- 🔴🟡🟢 Risk flags per clause with suggested rewrites
- 📨 Negotiation Letter Generator
- 💬 Ask Your Contract (Q&A chat)
- 🌐 6 Regional Languages (Hindi, Marathi, Gujarati, Tamil, Telugu, Bengali)
- 📄 PDF Report Download
- 🔄 Contract Comparison (two versions)
- 📈 Risk Heatmap

## Setup

### 1. Install dependencies
```
npm install
```

### 2. Create .env.local
```
copy .env.local.example .env.local
notepad .env.local
```
Add your Groq API key:
```
GROQ_API_KEY=gsk_xxxxxxxxxxxx
```

### 3. Run
```
npm run dev
```
Open http://localhost:3000

## Pages
- `/` — Upload contract
- `/results` — Full analysis
- `/compare` — Compare two contracts
