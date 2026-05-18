/**
 * lib/pdfExport.ts
 * Generates a branded PDF report using jsPDF.
 * jsPDF and jspdf-autotable are loaded via dynamic import (client-only).
 */

import type { ValidationResult, FormData } from "./gemini";

export async function generatePDF(
  results: ValidationResult,
  formData: FormData
): Promise<void> {
  // Dynamically import to avoid SSR bundling issues with jsPDF / core-js
  const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();

  const navy: [number, number, number] = [44, 62, 125];
  const coral: [number, number, number] = [224, 92, 75];
  const light: [number, number, number] = [244, 247, 252];
  const dark: [number, number, number] = [26, 31, 54];
  const white: [number, number, number] = [255, 255, 255];

  // ── Header bar ────────────────────────────────────────────
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageW, 28, "F");

  doc.setTextColor(...white);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("avyanco", 14, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("IDEAPROOF", 14, 20);

  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("UAE Business Idea Validation Report", pageW - 14, 13, {
    align: "right",
  });
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    new Date().toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    }),
    pageW - 14,
    20,
    { align: "right" }
  );

  let y = 36;

  // ── Idea title & score ────────────────────────────────────
  doc.setFillColor(...light);
  doc.roundedRect(14, y, pageW - 28, 28, 3, 3, "F");

  doc.setTextColor(...navy);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text(results.ideaTitle, 20, y + 10);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...dark);
  doc.text(
    formData.targetEmirate + " | " + formData.category.join(", "),
    20,
    y + 17
  );
  doc.text("Budget: " + formData.budget, 20, y + 23);

  // Score circle
  doc.setFillColor(...coral);
  doc.circle(pageW - 34, y + 14, 12, "F");
  doc.setTextColor(...white);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(String(results.overallScore), pageW - 34, y + 15.5, {
    align: "center",
  });
  doc.setFontSize(7);
  doc.text("/100", pageW - 34, y + 21, { align: "center" });

  y += 36;

  // ── Verdict ───────────────────────────────────────────────
  const verdictColor: [number, number, number] =
    results.overallScore >= 70
      ? [34, 197, 94]
      : results.overallScore >= 50
      ? [245, 158, 11]
      : [239, 68, 68];
  doc.setFillColor(...verdictColor);
  doc.roundedRect(14, y, 60, 8, 2, 2, "F");
  doc.setTextColor(...white);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.text(results.verdict.toUpperCase(), 44, y + 5.5, { align: "center" });

  y += 14;

  // ── Executive Summary ─────────────────────────────────────
  doc.setTextColor(...navy);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Executive Summary", 14, y);
  y += 6;
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...dark);
  const summaryLines = doc.splitTextToSize(
    results.executiveSummary,
    pageW - 28
  );
  doc.text(summaryLines, 14, y);
  y += summaryLines.length * 5 + 6;

  // ── Metrics ───────────────────────────────────────────────
  doc.setTextColor(...navy);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Market Metrics", 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [["Metric", "Value"]],
    body: [
      ["Market Size", results.metrics.marketSize],
      ["Growth Rate", results.metrics.growthRate],
      ["Target Audience", results.metrics.targetAudience],
      ["Setup Timeline", results.metrics.setupTimeline],
    ],
    theme: "grid",
    headStyles: { fillColor: navy, textColor: white, fontSize: 9 },
    bodyStyles: { fontSize: 9, textColor: dark },
    alternateRowStyles: { fillColor: light },
    margin: { left: 14, right: 14 },
  });

  y = (doc as any).lastAutoTable.finalY + 8;

  // ── Competitors ───────────────────────────────────────────
  if (y > pageH - 60) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(...navy);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Competitor Analysis", 14, y);
  y += 4;

  autoTable(doc, {
    startY: y,
    head: [["Competitor", "Strength", "Weakness", "Market Gap"]],
    body: results.competitors.map((c) => [
      c.name,
      c.strength + "/100",
      c.weakness,
      c.gap,
    ]),
    theme: "grid",
    headStyles: { fillColor: navy, textColor: white, fontSize: 9 },
    bodyStyles: { fontSize: 8, textColor: dark },
    alternateRowStyles: { fillColor: light },
    margin: { left: 14, right: 14 },
    columnStyles: { 0: { cellWidth: 40 }, 1: { cellWidth: 22 } },
  });

  y = (doc as any).lastAutoTable.finalY + 8;

  // ── License ───────────────────────────────────────────────
  if (y > pageH - 60) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(...navy);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Recommended License", 14, y);
  y += 6;

  doc.setFillColor(...light);
  doc.roundedRect(14, y, pageW - 28, 26, 3, 3, "F");
  doc.setTextColor(...navy);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(results.license.primary, 20, y + 8);
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...dark);
  doc.text(
    "Cost: " +
      results.license.estimatedCost +
      "  |  Timeline: " +
      results.license.timeline,
    20,
    y + 15
  );
  doc.text("Alternatives: " + results.license.alternatives.join(", "), 20, y + 21);
  y += 32;

  // ── Opportunities & Red Flags ─────────────────────────────
  if (y > pageH - 80) {
    doc.addPage();
    y = 20;
  }

  const halfW = (pageW - 36) / 2;

  doc.setTextColor(34, 197, 94);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  doc.text("Opportunities", 14, y);
  doc.setTextColor(239, 68, 68);
  doc.text("Red Flags", 14 + halfW + 8, y);
  y += 6;

  const oppLines = results.opportunities.map((o) => "✓ " + o);
  const flagLines = results.redFlags.map((f) => `[${f.severity}] ${f.issue}`);
  const maxLen = Math.max(oppLines.length, flagLines.length);

  for (let i = 0; i < maxLen; i++) {
    if (y > pageH - 20) {
      doc.addPage();
      y = 20;
    }
    if (oppLines[i]) {
      doc.setTextColor(34, 197, 94);
      doc.setFontSize(8);
      doc.setFont("helvetica", "normal");
      const wrapped = doc.splitTextToSize(oppLines[i], halfW);
      doc.text(wrapped, 14, y);
    }
    if (flagLines[i]) {
      doc.setTextColor(239, 68, 68);
      doc.setFontSize(8);
      const wrapped = doc.splitTextToSize(flagLines[i], halfW);
      doc.text(wrapped, 14 + halfW + 8, y);
    }
    y += 8;
  }

  y += 4;

  // ── Next Steps ────────────────────────────────────────────
  if (y > pageH - 60) {
    doc.addPage();
    y = 20;
  }

  doc.setTextColor(...navy);
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("Next Steps", 14, y);
  y += 6;

  results.nextSteps.forEach((step) => {
    if (y > pageH - 30) {
      doc.addPage();
      y = 20;
    }
    doc.setFillColor(...navy);
    doc.circle(20, y + 3, 5, "F");
    doc.setTextColor(...white);
    doc.setFontSize(8);
    doc.setFont("helvetica", "bold");
    doc.text(step.step, 20, y + 4.5, { align: "center" });

    doc.setTextColor(...navy);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(step.title, 28, y + 4);
    doc.setFontSize(8);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(...dark);
    const desc = doc.splitTextToSize(step.description, pageW - 44);
    doc.text(desc, 28, y + 10);
    y += 18;
  });

  // ── CTA ───────────────────────────────────────────────────
  if (y > pageH - 40) {
    doc.addPage();
    y = 20;
  }
  y += 4;
  doc.setFillColor(...navy);
  doc.roundedRect(14, y, pageW - 28, 22, 3, 3, "F");
  doc.setTextColor(...white);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text(
    "Ready to start? Book a free consultation with Avyanco",
    pageW / 2,
    y + 9,
    { align: "center" }
  );
  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text(
    "www.avyanco.com  |  +971 4 572 8800  |  info@avyanco.com",
    pageW / 2,
    y + 17,
    { align: "center" }
  );

  // ── Page footers ──────────────────────────────────────────
  const totalPages = (doc.internal as any).getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(...navy);
    doc.rect(0, pageH - 10, pageW, 10, "F");
    doc.setTextColor(...white);
    doc.setFontSize(7);
    doc.text(
      `IdeaProof by Avyanco © ${new Date().getFullYear()}  |  Confidential  |  Page ${i} of ${totalPages}`,
      pageW / 2,
      pageH - 4,
      { align: "center" }
    );
  }

  doc.save(`IdeaProof-${results.ideaTitle.replace(/\s+/g, "-")}.pdf`);
}
