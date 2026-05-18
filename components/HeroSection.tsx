"use client";

import { useEffect, useRef } from "react";
import { CheckCircle, ArrowDown } from "lucide-react";

const BADGES = [
  "🏆 2,400+ Ideas Validated",
  "⚡ Results in 60 Seconds",
  "🇦🇪 UAE Market Specialists",
];

export default function HeroSection() {
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const badgesRef = useRef<HTMLDivElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = [headlineRef, subRef, badgesRef, ctaRef];
    els.forEach((ref, i) => {
      if (ref.current) {
        ref.current.style.opacity = "0";
        ref.current.style.transform = "translateY(28px)";
        setTimeout(() => {
          if (ref.current) {
            ref.current.style.transition = "all 0.7s cubic-bezier(0.22,1,0.36,1)";
            ref.current.style.opacity = "1";
            ref.current.style.transform = "translateY(0)";
          }
        }, 150 + i * 150);
      }
    });
  }, []);

  return (
    <section
      className="relative flex flex-col items-center justify-center min-h-screen text-center px-4 pt-16 pb-12 overflow-hidden"
      style={{ background: "var(--gradient-hero)" }}
    >
      {/* Background decorative circles */}
      <div
        className="absolute top-20 left-10 w-64 h-64 rounded-full opacity-10 blur-3xl"
        style={{ background: "#4998ce" }}
      />
      <div
        className="absolute bottom-20 right-10 w-96 h-96 rounded-full opacity-10 blur-3xl"
        style={{ background: "#e05c4b" }}
      />

      {/* Content */}
      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Eyebrow */}
        <div className="inline-flex items-center gap-2 bg-white/10 text-white/90 text-xs font-semibold uppercase tracking-widest rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm border border-white/20">
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse inline-block" />
          AI-Powered • Free • Instant Report
        </div>

        {/* Headline */}
        <h1
          ref={headlineRef}
          className="text-4xl sm:text-5xl md:text-6xl font-bold text-white leading-tight mb-5"
        >
          Is Your UAE Business Idea
          <br />
          <span style={{ color: "#f9a68a" }}>Built to Succeed?</span>
        </h1>

        {/* Sub headline */}
        <p
          ref={subRef}
          className="text-lg sm:text-xl text-white/80 max-w-2xl mx-auto mb-8 leading-relaxed"
        >
          Get an AI-powered viability score, market insights, competitor
          analysis &amp; license recommendations — tailored for the UAE market
          in under 60 seconds.
        </p>

        {/* Trust badges */}
        <div
          ref={badgesRef}
          className="flex flex-wrap items-center justify-center gap-3 mb-10"
        >
          {BADGES.map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium rounded-full px-4 py-2"
            >
              {badge}
            </span>
          ))}
        </div>

        {/* CTA */}
        <div ref={ctaRef} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <a
            href="#validate"
            id="hero-validate-cta"
            className="inline-flex items-center gap-2 text-base font-bold text-white rounded-full px-8 py-4 transition-all shadow-xl"
            style={{
              background: "linear-gradient(135deg,#e05c4b,#c94535)",
              boxShadow: "0 8px 28px rgba(224,92,75,0.45)",
            }}
          >
            <CheckCircle size={18} />
            Validate My Idea — It&apos;s Free
          </a>
          <a
            href="https://avyanco.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm font-semibold text-white/80 hover:text-white transition-colors"
          >
            Learn about Avyanco →
          </a>
        </div>

        {/* Counter */}
        <p className="mt-8 text-white/60 text-sm">
          Join{" "}
          <span className="text-white font-semibold">2,400+ entrepreneurs</span>{" "}
          who validated their UAE business ideas
        </p>
      </div>

      {/* Scroll arrow */}
      <a
        href="#validate"
        className="absolute bottom-8 left-1/2 text-white/60 hover:text-white transition-colors"
        style={{ animation: "bounce-arrow 1.6s ease-in-out infinite" }}
        aria-label="Scroll to validator"
      >
        <ArrowDown size={28} />
      </a>
    </section>
  );
}
