"use client";

import { MapPin, Phone, Mail, Globe } from "lucide-react";

export default function Footer() {
  return (
    <footer
      className="mt-auto"
      style={{ background: "#1a2456", color: "white" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div>
            <div className="flex items-baseline gap-1 mb-4">
              <span className="text-2xl font-bold tracking-tight" style={{ color: "#a5b4fc" }}>
                avyanco
              </span>
              <span
                className="text-xs font-bold tracking-widest uppercase ml-1 px-1.5 py-0.5 rounded"
                style={{ color: "#e05c4b", border: "1.5px solid #e05c4b" }}
              >
                IDEAPROOF
              </span>
            </div>
            <p className="text-white/60 text-sm leading-relaxed">
              AI-powered UAE business idea validation, built for entrepreneurs
              by Avyanco Business Setup Consultancy — your trusted partner for
              company formation in the UAE.
            </p>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-widest text-white/50 mb-4">
              Contact
            </h3>
            <ul className="flex flex-col gap-3">
              <li className="flex items-start gap-2.5 text-sm text-white/70">
                <MapPin size={15} className="flex-shrink-0 mt-0.5" style={{ color: "#e05c4b" }} />
                Level 36, Burj Al Salam Tower, Trade Center First, Sheikh Zayed Road, Dubai, UAE
              </li>
              <li className="flex items-center gap-2.5 text-sm text-white/70">
                <Phone size={15} style={{ color: "#e05c4b" }} />
                <a href="tel:+97145728800" className="hover:text-white transition-colors">
                  +971 4 572 8800
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-white/70">
                <Mail size={15} style={{ color: "#e05c4b" }} />
                <a href="mailto:info@avyanco.com" className="hover:text-white transition-colors">
                  info@avyanco.com
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-sm text-white/70">
                <Globe size={15} style={{ color: "#e05c4b" }} />
                <a href="https://avyanco.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                  www.avyanco.com
                </a>
              </li>
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-bold text-sm uppercase tracking-widest text-white/50 mb-4">
              Services
            </h3>
            <ul className="flex flex-col gap-2.5">
              {[
                ["Business Setup UAE", "https://avyanco.com/business-setup-uae/"],
                ["Free Zone Company", "https://avyanco.com/free-zone-business-setup/"],
                ["Mainland Company", "https://avyanco.com/mainland-business-setup/"],
                ["PRO Services", "https://avyanco.com/pro-services/"],
                ["Visa Services", "https://avyanco.com/uae-visa-services/"],
                ["Book Consultation", "https://avyanco.com/contact/"],
              ].map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-white/60 hover:text-white transition-colors"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-10 pt-6" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
            <p className="text-white/40 text-xs text-center sm:text-left">
              © 2026 Avyanco Business Setup Consultancy. All rights reserved.
            </p>
            <p className="text-white/30 text-xs text-center">
              Disclaimer: IdeaProof reports are AI-generated estimates and do not constitute
              legal or financial advice. Always consult a licensed professional before
              making business decisions.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
