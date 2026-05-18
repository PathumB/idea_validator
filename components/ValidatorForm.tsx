"use client";

import { useState, useEffect } from "react";
import { Loader2, ChevronRight, AlertCircle, CheckCircle, MessageCircle, Phone } from "lucide-react";
import type { FormData } from "@/lib/gemini";

const EMIRATES = [
  "Dubai", "Abu Dhabi", "Sharjah", "Ajman",
  "Ras Al Khaimah", "Fujairah", "Umm Al Quwain",
];

const CATEGORIES = [
  "Technology", "F&B", "Retail", "Real Estate",
  "Healthcare", "Education", "Logistics", "Consulting",
  "Tourism", "Manufacturing", "E-Commerce", "Finance",
];

const BUDGETS = [
  "Under AED 20,000",
  "AED 20,000 – 50,000",
  "AED 50,000 – 150,000",
  "AED 150,000 – 500,000",
  "AED 500,000+",
];

const EXAMPLES = [
  {
    label: "🍕 Cloud Kitchen",
    data: {
      businessIdea:
        "A cloud kitchen concept offering authentic Italian pasta and pizza through delivery apps, targeting busy professionals and families in Dubai Marina area.",
      targetEmirate: "Dubai",
      category: ["F&B"],
      budget: "AED 50,000 – 150,000",
      targetAudience: "Busy professionals and families aged 25-45",
      uniqueValue:
        "Premium ingredients imported from Italy with 30-minute guaranteed delivery",
    },
  },
  {
    label: "💻 SaaS Platform",
    data: {
      businessIdea:
        "A B2B SaaS platform for UAE SMEs to automate their VAT filing, payroll, and compliance reporting in one dashboard.",
      targetEmirate: "Abu Dhabi",
      category: ["Technology", "Finance"],
      budget: "AED 150,000 – 500,000",
      targetAudience: "UAE SMEs with 10-100 employees",
      uniqueValue:
        "First Arabic-first accounting platform with built-in FTA integration and live CA support",
    },
  },
  {
    label: "🏋️ Fitness Studio",
    data: {
      businessIdea:
        "A boutique fitness studio combining HIIT training with traditional Arabic wellness practices, targeting expats and locals in Sharjah.",
      targetEmirate: "Sharjah",
      category: ["Healthcare"],
      budget: "AED 50,000 – 150,000",
      targetAudience: "Health-conscious residents aged 20-40",
      uniqueValue:
        "Fusion of modern fitness science with traditional Emirati wellness — unique positioning in the market",
    },
  },
];

const RATE_LIMIT_KEY = "ideaproof_daily_count";
const RATE_LIMIT_DATE_KEY = "ideaproof_date";
const MAX_DAILY = 3;

const LOADING_STEPS = [
  "🔍 Analysing your business idea...",
  "📊 Researching UAE market data...",
  "🏁 Mapping competitor landscape...",
  "📋 Identifying license requirements...",
  "✅ Compiling your report...",
];

interface Props {
  onResults: (results: unknown, formData: FormData) => void;
  onStart?: () => void;
}

export default function ValidatorForm({ onResults, onStart }: Props) {
  const [formData, setFormData] = useState<FormData>({
    businessIdea: "",
    targetEmirate: "",
    category: [],
    budget: "",
    targetAudience: "",
    uniqueValue: "",
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [rateCount, setRateCount] = useState(0);
  const [backendRateLimited, setBackendRateLimited] = useState(false);

  const isLimited = rateCount >= MAX_DAILY || backendRateLimited;

  // Sync rate limit from localStorage
  useEffect(() => {
    const today = new Date().toDateString();
    const savedDate = localStorage.getItem(RATE_LIMIT_DATE_KEY);
    if (savedDate !== today) {
      localStorage.setItem(RATE_LIMIT_DATE_KEY, today);
      localStorage.setItem(RATE_LIMIT_KEY, "0");
      setRateCount(0);
    } else {
      setRateCount(parseInt(localStorage.getItem(RATE_LIMIT_KEY) ?? "0", 10));
    }
  }, []);

  const setExample = (example: (typeof EXAMPLES)[0]) => {
    setFormData(example.data);
    setErrors({});
  };

  const toggleCategory = (cat: string) => {
    setFormData((prev) => ({
      ...prev,
      category: prev.category.includes(cat)
        ? prev.category.filter((c) => c !== cat)
        : [...prev.category, cat],
    }));
  };

  const validate = (): boolean => {
    const errs: Partial<Record<keyof FormData, string>> = {};
    if (!formData.businessIdea || formData.businessIdea.trim().length < 30)
      errs.businessIdea = "Please describe your idea in at least 30 characters.";
    if (!formData.targetEmirate) errs.targetEmirate = "Please select an emirate.";
    if (formData.category.length === 0)
      errs.category = "Please select at least one category.";
    if (!formData.budget) errs.budget = "Please select a budget range.";
    if (!formData.targetAudience || formData.targetAudience.trim().length < 10)
      errs.targetAudience = "Please describe your target audience.";
    if (!formData.uniqueValue || formData.uniqueValue.trim().length < 10)
      errs.uniqueValue = "Please describe your unique value proposition.";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    if (isLimited) {
      setSubmitError(
        `You've reached the daily limit of ${MAX_DAILY} validations. Please try again tomorrow.`
      );
      return;
    }

    if (onStart) onStart();

    setLoading(true);
    setSubmitError(null);
    setLoadingStep(0);
    setProgress(0);

    // Smooth scroll to the top of the form section to keep the loading card in view
    setTimeout(() => {
      document.getElementById("validate")?.scrollIntoView({ behavior: "smooth" });
    }, 50);

    // Animate loading steps
    const stepInterval = setInterval(() => {
      setLoadingStep((prev) => {
        const next = prev + 1;
        setProgress((next / LOADING_STEPS.length) * 100);
        if (next >= LOADING_STEPS.length - 1) clearInterval(stepInterval);
        return next;
      });
    }, 2000);

    try {
      const res = await fetch("/api/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const json = await res.json();
      clearInterval(stepInterval);

      if (!res.ok || json.error) {
        if (res.status === 429 || json.rateLimitExceeded) {
          localStorage.setItem(RATE_LIMIT_KEY, MAX_DAILY.toString());
          setRateCount(MAX_DAILY);
          setBackendRateLimited(true);
          const errorObj = new Error(json.message || "Rate limit exceeded");
          (errorObj as any).rateLimitExceeded = true;
          throw errorObj;
        }
        throw new Error(json.message ?? "Validation failed");
      }

      // Update rate limit
      const newCount = rateCount + 1;
      localStorage.setItem(RATE_LIMIT_KEY, newCount.toString());
      setRateCount(newCount);

      setProgress(100);
      setTimeout(() => {
        setLoading(false);
        onResults(json.data, formData);
      }, 400);
    } catch (err: unknown) {
      clearInterval(stepInterval);
      setLoading(false);

      const isRateLimit =
        (err as any).rateLimitExceeded ||
        (err instanceof Error &&
          (err.message.includes("limit") || err.message.includes("429")));

      if (isRateLimit) {
        setBackendRateLimited(true);
        setSubmitError(null);
      } else {
        const msg = err instanceof Error ? err.message : "Something went wrong";
        let finalMsg = msg;
        if (msg.includes("quota")) {
          finalMsg =
            "⏳ Google Gemini Free Tier Rate Limit Reached! Because this application is using a free Gemini API key from Google AI Studio, Google enforces standard limits (and occasionally asks to wait 30 seconds between calls). Please wait 30 seconds and click 'Validate My Idea' again — it will succeed!";
        }
        setSubmitError(finalMsg);
      }

      // Smooth scroll to the top of the form section to make the error banner visible
      setTimeout(() => {
        document.getElementById("validate")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }
  };

  return (
    <section
      id="validate"
      className="py-16 px-4 sm:px-6 lg:px-8"
      style={{ background: "#f4f7fc" }}
    >
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3" style={{ color: "#1a1f36" }}>
            Validate Your Business Idea
          </h2>
          <p className="text-gray-500 text-sm">
            Fill in the details below and get a comprehensive AI-powered report
            in under 60 seconds.
          </p>

          {/* Rate limit indicator */}
          <div className="mt-4 inline-flex items-center gap-2 text-xs text-gray-400 bg-white rounded-full px-4 py-1.5 border border-gray-100">
            <span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{ background: !isLimited ? "#22c55e" : "#ef4444" }}
            />
            {!isLimited
              ? `${MAX_DAILY - rateCount} free validation${MAX_DAILY - rateCount !== 1 ? "s" : ""} remaining today`
              : "0 free validations remaining today"}
          </div>
        </div>

        {/* Quick-fill examples */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          <span className="text-xs text-gray-400 self-center">Try an example:</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.label}
              type="button"
              onClick={() => setExample(ex)}
              id={`example-${ex.label.replace(/[^a-zA-Z]/g, "-")}`}
              className="text-xs font-medium px-3 py-1.5 rounded-full border transition-all hover:shadow-md"
              style={{
                cursor: isLimited ? "not-allowed" : "pointer",
                borderColor: "#4998ce",
                color: "#4998ce",
                background: "white",
              }}
            >
              {ex.label}
            </button>
          ))}
        </div>

        {/* Loading overlay */}
        {loading && (
          <div className="card p-8 mb-6">
            <div className="flex flex-col gap-5">
              <div className="flex items-center gap-3">
                <Loader2
                  size={22}
                  className="animate-spin flex-shrink-0"
                  style={{ color: "#2c3e7d" }}
                />
                <span className="font-semibold text-sm" style={{ color: "#2c3e7d" }}>
                  {LOADING_STEPS[loadingStep]}
                </span>
              </div>

              {/* Progress bar */}
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${progress}%`,
                    background: "linear-gradient(90deg,#2c3e7d,#4998ce)",
                  }}
                />
              </div>

              {/* Steps */}
              <div className="flex flex-col gap-2">
                {LOADING_STEPS.map((step, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-2 text-sm transition-all duration-300"
                    style={{
                      opacity: i <= loadingStep ? 1 : 0.3,
                      color: i < loadingStep ? "#22c55e" : i === loadingStep ? "#2c3e7d" : "#9ca3af",
                    }}
                  >
                    {i < loadingStep ? (
                      <CheckCircle size={14} />
                    ) : i === loadingStep ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <span className="w-3.5 h-3.5 rounded-full border-2 inline-block border-current" />
                    )}
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Error banner */}
        {submitError && (
          <div
            className="rounded-xl p-4 mb-6 flex items-start gap-3 text-sm"
            style={{ background: "#fee2e2", color: "#b91c1c" }}
          >
            <AlertCircle size={16} className="flex-shrink-0 mt-0.5" />
            {submitError}
          </div>
        )}

        {/* Form or Premium Lead Capture Block */}
        {!loading && (
          isLimited ? (
            <div
              className="card p-8 text-center flex flex-col items-center gap-6 shadow-xl border border-gray-100 animate-fade-in transition-all"
              style={{
                background: "linear-gradient(135deg, #1a2456 0%, #2C3E7D 100%)",
                borderRadius: "24px",
                border: "1px solid rgba(255,255,255,0.1)",
                boxShadow: "0 20px 40px rgba(26, 36, 86, 0.25)"
              }}
            >
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white animate-pulse"
                style={{
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(255,255,255,0.2)"
                }}
              >
                <AlertCircle size={32} style={{ color: "#e05c4b" }} />
              </div>

              <div className="max-w-xl">
                <h3 className="text-2xl font-bold mb-3 text-white">
                  You've Used Your {MAX_DAILY} Free Validations
                </h3>
                <p className="text-gray-300 text-sm leading-relaxed">
                  You've reached your daily validation quota. But your business setup journey doesn't have to wait! Take the next step with Avyanco's senior business setup experts for unlimited validations, custom legal guidance, and a tailored corporate setup roadmap.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 w-full justify-center mt-2 max-w-md">
                <a
                  href="https://avyanco.com/contact/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
                  style={{
                    background: "linear-gradient(135deg,#e05c4b,#c94535)",
                    boxShadow: "0 8px 25px rgba(224,92,75,0.4)"
                  }}
                >
                  <Phone size={16} />
                  Book Free Consultation
                </a>

                <a
                  href={`https://wa.me/97145728800?text=${encodeURIComponent("Hi Avyanco! I have used my daily validation limit on IdeaProof and would like to book a free business setup consultation to discuss my idea.")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02] border border-white/20 hover:bg-white/5 active:scale-[0.98]"
                  style={{ background: "#25d366" }}
                >
                  <MessageCircle size={16} />
                  Chat on WhatsApp
                </a>
              </div>

              <p className="text-xs text-gray-400 mt-2">
                Avyanco is the UAE's premier business setup advisory, helping 5,000+ entrepreneurs launch successfully.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="card p-6 sm:p-8 flex flex-col gap-6">
                {/* Business Idea */}
                <div>
                  <label
                    htmlFor="businessIdea"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "#1a1f36" }}
                  >
                    Business Idea *
                  </label>
                  <textarea
                    id="businessIdea"
                    rows={4}
                    maxLength={1000}
                    placeholder="Describe your business idea in detail. What problem does it solve? What product or service are you offering?"
                    value={formData.businessIdea}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, businessIdea: e.target.value }))
                    }
                    className="w-full rounded-xl border px-4 py-3 text-sm resize-none outline-none transition-all focus:border-avyanco-blue"
                    style={{
                      borderColor: errors.businessIdea ? "#ef4444" : "#dbe4f4",
                      background: "#fafbff",
                    }}
                  />
                  <div className="flex justify-between mt-1">
                    {errors.businessIdea ? (
                      <p className="text-xs text-red-500">{errors.businessIdea}</p>
                    ) : (
                      <span />
                    )}
                    <span className="text-xs text-gray-400">
                      {formData.businessIdea.length}/1000
                    </span>
                  </div>
                </div>

                {/* Emirate */}
                <div>
                  <label
                    htmlFor="targetEmirate"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "#1a1f36" }}
                  >
                    Target Emirate *
                  </label>
                  <select
                    id="targetEmirate"
                    value={formData.targetEmirate}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, targetEmirate: e.target.value }))
                    }
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all appearance-none"
                    style={{
                      borderColor: errors.targetEmirate ? "#ef4444" : "#dbe4f4",
                      background: "#fafbff",
                      color: formData.targetEmirate ? "#1a1f36" : "#9ca3af",
                    }}
                  >
                    <option value="">Select emirate...</option>
                    {EMIRATES.map((e) => (
                      <option key={e} value={e}>
                        {e}
                      </option>
                    ))}
                  </select>
                  {errors.targetEmirate && (
                    <p className="text-xs text-red-500 mt-1">{errors.targetEmirate}</p>
                  )}
                </div>

                {/* Category chips */}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: "#1a1f36" }}>
                    Business Category *
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const selected = formData.category.includes(cat);
                      return (
                        <button
                          key={cat}
                          type="button"
                          id={`cat-${cat.toLowerCase().replace(/[^a-z]/g, "-")}`}
                          onClick={() => toggleCategory(cat)}
                          className="text-xs font-medium px-3 py-1.5 rounded-full border transition-all"
                          style={{
                            cursor: isLimited ? "not-allowed" : "pointer",
                            background: selected ? "#2c3e7d" : "white",
                            color: selected ? "white" : "#4b5563",
                            borderColor: selected ? "#2c3e7d" : "#e5e7eb",
                          }}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>
                  {errors.category && (
                    <p className="text-xs text-red-500 mt-1">{errors.category}</p>
                  )}
                </div>

                {/* Budget */}
                <div>
                  <label className="block text-sm font-semibold mb-2" style={{ color: "#1a1f36" }}>
                    Investment Budget *
                  </label>
                  <div className="flex flex-col gap-2">
                    {BUDGETS.map((b) => {
                      const selected = formData.budget === b;
                      return (
                        <label
                          key={b}
                          className="flex items-center gap-3 cursor-pointer p-3 rounded-xl border transition-all"
                          style={{
                            borderColor: selected ? "#2c3e7d" : "#e5e7eb",
                            background: selected ? "#eef1fb" : "white",
                          }}
                        >
                          <div
                            className="w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0"
                            style={{
                              borderColor: selected ? "#2c3e7d" : "#d1d5db",
                              background: selected ? "#2c3e7d" : "transparent",
                            }}
                          >
                            {selected && (
                              <div className="w-1.5 h-1.5 rounded-full bg-white" />
                            )}
                          </div>
                          <input
                            type="radio"
                            name="budget"
                            value={b}
                            checked={selected}
                            onChange={() => setFormData((p) => ({ ...p, budget: b }))}
                            className="sr-only"
                          />
                          <span className="text-sm" style={{ color: selected ? "#2c3e7d" : "#4b5563" }}>
                            {b}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                  {errors.budget && (
                    <p className="text-xs text-red-500 mt-1">{errors.budget}</p>
                  )}
                </div>

                {/* Target Audience */}
                <div>
                  <label
                    htmlFor="targetAudience"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "#1a1f36" }}
                  >
                    Target Audience *
                  </label>
                  <input
                    id="targetAudience"
                    type="text"
                    placeholder="e.g. Expat families in Dubai, aged 30-45, middle-to-high income"
                    value={formData.targetAudience}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, targetAudience: e.target.value }))
                    }
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all"
                    style={{
                      borderColor: errors.targetAudience ? "#ef4444" : "#dbe4f4",
                      background: "#fafbff",
                    }}
                  />
                  {errors.targetAudience && (
                    <p className="text-xs text-red-500 mt-1">{errors.targetAudience}</p>
                  )}
                </div>

                {/* Unique Value */}
                <div>
                  <label
                    htmlFor="uniqueValue"
                    className="block text-sm font-semibold mb-1.5"
                    style={{ color: "#1a1f36" }}
                  >
                    Unique Value Proposition *
                  </label>
                  <input
                    id="uniqueValue"
                    type="text"
                    placeholder="e.g. First app to offer same-day organic grocery delivery in Abu Dhabi"
                    value={formData.uniqueValue}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, uniqueValue: e.target.value }))
                    }
                    className="w-full rounded-xl border px-4 py-3 text-sm outline-none transition-all"
                    style={{
                      borderColor: errors.uniqueValue ? "#ef4444" : "#dbe4f4",
                      background: "#fafbff",
                    }}
                  />
                  {errors.uniqueValue && (
                    <p className="text-xs text-red-500 mt-1">{errors.uniqueValue}</p>
                  )}
                </div>

                {/* Submit */}
                <button
                  id="validate-submit-btn"
                  type="submit"
                  disabled={isLimited}
                  className="w-full flex items-center justify-center gap-2 font-bold text-base text-white rounded-xl py-4 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  style={{
                    cursor: isLimited ? "not-allowed" : "pointer",
                    background:
                      isLimited
                        ? "#9ca3af"
                        : "linear-gradient(135deg,#e05c4b,#c94535)",
                    boxShadow:
                      isLimited
                        ? "none"
                        : "0 6px 20px rgba(224,92,75,0.35)",
                  }}
                >
                  {isLimited
                    ? "Daily Limit Reached"
                    : "Validate My Idea"}
                  {!isLimited && <ChevronRight size={18} />}
                </button>
              </div>
            </form>
          )
        )}

      </div>
    </section>
  );
}