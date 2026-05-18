"use client";

import { useState, useEffect } from "react";
import { Menu, X, Phone } from "lucide-react";

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? "bg-white shadow-md" : "bg-white/95 backdrop-blur-sm"
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <a href="/" className="flex items-baseline gap-1 select-none">
            <span
              className="text-2xl font-bold tracking-tight"
              style={{ color: "#2c3e7d" }}
            >
              avyanco
            </span>
            <span
              className="text-xs font-bold tracking-widest uppercase ml-1 px-1.5 py-0.5 rounded"
              style={{
                color: "#e05c4b",
                border: "1.5px solid #e05c4b",
                letterSpacing: "0.15em",
              }}
            >
              IDEAPROOF
            </span>
          </a>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6">
            <a
              href="#validate"
              className="text-sm font-medium text-gray-600 hover:text-avyanco-navy transition-colors"
            >
              Validate Idea
            </a>
            <a
              href="#history"
              className="text-sm font-medium text-gray-600 hover:text-avyanco-navy transition-colors"
            >
              History
            </a>
            <a
              href="https://avyanco.com/contact/"
              target="_blank"
              rel="noopener noreferrer"
              id="navbar-cta"
              className="inline-flex items-center gap-2 text-sm font-semibold text-white rounded-full px-5 py-2.5 transition-all"
              style={{
                background: "linear-gradient(135deg,#e05c4b,#c94535)",
                boxShadow: "0 4px 14px rgba(224,92,75,0.35)",
              }}
            >
              <Phone size={14} />
              Book Free Consultation
            </a>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-gray-700 hover:bg-gray-100"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile slide-down */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-300 ${
          menuOpen ? "max-h-64" : "max-h-0"
        } bg-white border-t border-gray-100`}
      >
        <div className="px-4 py-4 flex flex-col gap-4">
          <a
            href="#validate"
            className="text-sm font-medium text-gray-700"
            onClick={() => setMenuOpen(false)}
          >
            Validate Idea
          </a>
          <a
            href="#history"
            className="text-sm font-medium text-gray-700"
            onClick={() => setMenuOpen(false)}
          >
            History
          </a>
          <a
            href="https://avyanco.com/contact/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-white rounded-full px-5 py-3"
            style={{ background: "linear-gradient(135deg,#e05c4b,#c94535)" }}
          >
            <Phone size={14} />
            Book Free Consultation
          </a>
        </div>
      </div>
    </nav>
  );
}
