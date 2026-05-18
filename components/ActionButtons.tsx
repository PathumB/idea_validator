"use client";

import { useState } from "react";
import { FileDown, MessageCircle, Phone, ChevronDown, Loader2 } from "lucide-react";
import type { ValidationResult, FormData } from "@/lib/gemini";

interface Props {
  results: ValidationResult;
  formData: FormData;
}

export default function ActionButtons({ results, formData }: Props) {
  const [pdfLoading, setPdfLoading] = useState(false);

  const handlePDF = async () => {
    setPdfLoading(true);
    try {
      const { generatePDF } = await import("@/lib/pdfExport");
      await generatePDF(results, formData);
    } catch (e) {
      console.error("PDF error:", e);
      alert("PDF generation failed. Please try again.");
    } finally {
      setPdfLoading(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Hi Avyanco! I just validated my business idea "${results.ideaTitle}" on IdeaProof and got a score of ${results.overallScore}/100. I'd love to learn more about setting up in the UAE.`
  );
  const whatsappUrl = `https://wa.me/97145728800?text=${whatsappMessage}`;

  return (
    <div className="flex flex-col sm:flex-row gap-3 flex-wrap">
      {/* PDF Download */}
      <button
        id="pdf-download-btn"
        onClick={handlePDF}
        disabled={pdfLoading}
        className="flex-1 hover:cursor-pointer inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm transition-all border-2 hover:bg-gray-50 disabled:opacity-60"
        style={{ borderColor: "#2c3e7d", color: "#2c3e7d" }}
      >
        {pdfLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <FileDown size={16} />
        )}
        {pdfLoading ? "Generating..." : "Download PDF Report"}
      </button>

      {/* WhatsApp */}
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        id="whatsapp-share-btn"
        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-semibold text-sm text-white transition-all hover:opacity-90"
        style={{ background: "#25d366" }}
      >
        <MessageCircle size={16} />
        Share on WhatsApp
      </a>

      {/* Book Consultation */}
      <a
        href="https://avyanco.com/contact/"
        target="_blank"
        rel="noopener noreferrer"
        id="book-consultation-btn"
        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold text-sm text-white animate-pulse-ring transition-all"
        style={{
          background: "linear-gradient(135deg,#e05c4b,#c94535)",
        }}
      >
        <Phone size={16} />
        Book Free Consultation
      </a>
    </div>
  );
}
