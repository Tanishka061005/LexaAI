"use client";

export default function PDFReport({ results }) {
  const generate = async () => {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;
    const { fairnessScore, fileName, clauses, summary, wordCount } = results;

    const doc = new jsPDF({ orientation:"portrait", unit:"mm", format:"a4" });
    const W = doc.internal.pageSize.getWidth();

    const addPage = () => { doc.addPage(); return 20; };

    // Header
    doc.setFillColor(7, 9, 15);
    doc.rect(0, 0, W, 40, "F");
    doc.setTextColor(221, 227, 240);
    doc.setFontSize(22); doc.setFont("helvetica","bold");
    doc.text("LexaAI", 14, 18);
    doc.setFontSize(10); doc.setFont("helvetica","normal");
    doc.setTextColor(104, 117, 143);
    doc.text("Contract Intelligence for Indian SMEs", 14, 26);
    doc.text("Generated: " + new Date().toLocaleDateString("en-IN"), 14, 33);
    doc.setTextColor(221, 227, 240);
    doc.setFontSize(10);
    doc.text("File: " + fileName + "  |  Words: " + wordCount, W - 14, 22, { align:"right" });

    // Score
    let y = 52;
    doc.setFontSize(13); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,50);
    doc.text("FAIRNESS INDEX SCORE", 14, y);
    const scoreColor = fairnessScore >= 7 ? [45,212,160] : fairnessScore >= 5 ? [240,144,10] : [240,79,79];
    doc.setFontSize(36); doc.setFont("helvetica","bold");
    doc.setTextColor(...scoreColor);
    doc.text(fairnessScore.toFixed(1) + " / 10", 14, y + 14);
    doc.setFontSize(11); doc.setFont("helvetica","normal"); doc.setTextColor(80,80,100);
    doc.text("Recommendation: " + (summary?.sign_recommendation || "NEGOTIATE"), 14, y + 22);
    doc.setFontSize(10);
    doc.text(summary?.overall_verdict || "", 14, y + 30, { maxWidth: W - 28 });

    y += 45;
    // Risk breakdown
    const high = clauses.filter(c => c.analysis?.risk_level==="HIGH").length;
    const med  = clauses.filter(c => c.analysis?.risk_level==="MEDIUM").length;
    const low  = clauses.filter(c => c.analysis?.risk_level==="LOW").length;

    doc.setFontSize(11); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,50);
    doc.text("RISK BREAKDOWN", 14, y);
    y += 6;
    autoTable(doc, {
      startY: y, margin:{ left:14, right:14 },
      head:[["Risk Level","Count","Clauses"]],
      body:[
        ["🔴 HIGH", high, clauses.filter(c=>c.analysis?.risk_level==="HIGH").map(c=>c.title).join(", ")||"-"],
        ["🟡 MEDIUM", med, clauses.filter(c=>c.analysis?.risk_level==="MEDIUM").map(c=>c.title).join(", ")||"-"],
        ["🟢 LOW", low, clauses.filter(c=>c.analysis?.risk_level==="LOW").map(c=>c.title).join(", ")||"-"],
      ],
      styles:{ fontSize:9, cellPadding:4 },
      headStyles:{ fillColor:[17,21,32], textColor:[221,227,240], fontStyle:"bold" },
      alternateRowStyles:{ fillColor:[245,246,250] },
    });

    y = doc.lastAutoTable.finalY + 12;
    // Top concerns
    if (summary?.top_concerns?.length) {
      doc.setFontSize(11); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,50);
      doc.text("TOP CONCERNS", 14, y); y += 6;
      summary.top_concerns.forEach((c, i) => {
        doc.setFontSize(9); doc.setFont("helvetica","normal"); doc.setTextColor(60,60,80);
        doc.text((i+1) + ". " + c, 16, y, { maxWidth: W-30 }); y += 7;
      });
    }

    y += 4;
    // Negotiation tips
    if (summary?.negotiation_tips?.length) {
      doc.setFontSize(11); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,50);
      doc.text("NEGOTIATION TIPS", 14, y); y += 6;
      summary.negotiation_tips.forEach((t, i) => {
        doc.setFontSize(9); doc.setFont("helvetica","normal"); doc.setTextColor(60,60,80);
        doc.text((i+1) + ". " + t, 16, y, { maxWidth: W-30 }); y += 7;
      });
    }

    // Clause details
    doc.addPage(); y = 20;
    doc.setFontSize(13); doc.setFont("helvetica","bold"); doc.setTextColor(30,30,50);
    doc.text("CLAUSE-BY-CLAUSE ANALYSIS", 14, y); y += 8;

    clauses.forEach((clause) => {
      if (y > 250) { y = addPage(); }
      const a = clause.analysis || {};
      const rColor = a.risk_level==="HIGH" ? [240,79,79] : a.risk_level==="MEDIUM" ? [240,144,10] : [45,212,160];

      doc.setFontSize(10); doc.setFont("helvetica","bold");
      doc.setTextColor(...rColor);
      doc.text(clause.title + "  [" + a.risk_level + " — " + a.risk_score + "/10]", 14, y); y += 5;

      doc.setFontSize(8); doc.setFont("helvetica","normal"); doc.setTextColor(80,80,100);
      const lines = doc.splitTextToSize(a.plain_language || "", W - 28);
      doc.text(lines, 14, y); y += lines.length * 4 + 2;

      if (a.suggested_rewrite) {
        doc.setTextColor(20,130,90);
        const rlines = doc.splitTextToSize("Suggested: " + a.suggested_rewrite, W - 28);
        doc.text(rlines, 14, y); y += rlines.length * 4 + 2;
      }

      if (clause.benchmark) {
        doc.setTextColor(60,90,200);
        doc.text("Benchmark: " + clause.benchmark.standard, 14, y); y += 4;
      }

      doc.setTextColor(200,200,200);
      doc.line(14, y, W-14, y); y += 5;
    });

    // Footer on all pages
    const totalPages = doc.internal.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      doc.setPage(i);
      doc.setFontSize(8); doc.setTextColor(150,150,170);
      doc.text("LexaAI — Not a substitute for legal advice. Grounded in Indian Contract Act 1872.", 14, 290);
      doc.text("Page " + i + " of " + totalPages, W-14, 290, { align:"right" });
    }

    doc.save("LexaAI-Report-" + fileName.replace(/\.[^.]+$/,"") + ".pdf");
  };

  return (
    <button onClick={generate}
      style={{ display:"flex", alignItems:"center", gap:"8px", background:"var(--bg2)", border:"1px solid var(--border2)", color:"var(--text)", borderRadius:"8px", padding:"10px 18px", fontFamily:"var(--font-display)", fontSize:"13px", fontWeight:"600", transition:"all 0.2s" }}>
      📄 Download PDF Report
    </button>
  );
}
