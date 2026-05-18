"use client";

import { useState, useEffect } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ValidatorForm from "@/components/ValidatorForm";
import ResultsSection from "@/components/ResultsSection";
import IdeaHistory, { saveToHistory, type HistoryEntry } from "@/components/IdeaHistory";
import Footer from "@/components/Footer";
import type { ValidationResult, FormData } from "@/lib/gemini";
import { ArrowUp } from "lucide-react";

export default function Home() {
  const [results, setResults] = useState<ValidationResult | null>(null);
  const [formData, setFormData] = useState<FormData | null>(null);
  const [showExitBar, setShowExitBar] = useState(false);
  const [historyKey, setHistoryKey] = useState(0); // force IdeaHistory re-render

  // Sticky exit-intent bar at 80% scroll
  useEffect(() => {
    const onScroll = () => {
      const scrollPct =
        window.scrollY / (document.body.scrollHeight - window.innerHeight);
      setShowExitBar(scrollPct > 0.8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleResults = (data: unknown, fd: FormData) => {
    const typedData = data as ValidationResult;
    setResults(typedData);
    setFormData(fd);
    saveToHistory(fd, typedData);
    setHistoryKey((k) => k + 1);
  };

  const handleStart = () => {
    setResults(null);
    setFormData(null);
  };

  const handleRestore = (entry: HistoryEntry) => {
    setResults(entry.results);
    setFormData(entry.formData);
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => {
      document
        .getElementById("results")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 400);
  };

  const handleNewValidation = () => {
    setResults(null);
    setFormData(null);
    setTimeout(() => {
      document
        .getElementById("validate")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  return (
    <>
      <Navbar />

      <main className="flex-1">
        <HeroSection />

        {/* Validator Form — always visible */}
        <ValidatorForm onResults={handleResults} onStart={handleStart} />

        {/* Results — shown after validation */}
        {results && formData && (
          <div>
            <ResultsSection results={results} formData={formData} />

            {/* Validate again link */}
            <div className="text-center pb-8">
              <button
                onClick={handleNewValidation}
                className="text-sm font-semibold underline transition-colors"
                style={{ color: "#4998ce" }}
              >
                ← Validate Another Idea
              </button>
            </div>
          </div>
        )}

        {/* Idea History */}
        <IdeaHistory key={historyKey} onRestore={handleRestore} />
      </main>

      <Footer />

      {/* Back to top */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="fixed bottom-6 right-6 z-40 w-10 h-10 rounded-full flex items-center justify-center text-white shadow-lg transition-all hover:scale-110"
        style={{ background: "#2c3e7d" }}
        aria-label="Back to top"
      >
        <ArrowUp size={18} />
      </button>
    </>
  );
}
