/**
 * lib/gemini.ts
 * Builds the Gemini prompt and calls the REST API via the @google/generative-ai SDK.
 * This file is imported ONLY from server-side API routes — never from client components.
 */

export interface FormData {
  businessIdea: string;
  targetEmirate: string;
  category: string[];
  budget: string;
  targetAudience: string;
  uniqueValue: string;
}

export interface ValidationResult {
  ideaTitle: string;
  overallScore: number;
  verdict: string;
  executiveSummary: string;
  metrics: {
    marketSize: string;
    growthRate: string;
    targetAudience: string;
    setupTimeline: string;
  };
  competitors: Array<{
    name: string;
    strength: number;
    weakness: string;
    gap: string;
  }>;
  license: {
    primary: string;
    alternatives: string[];
    estimatedCost: string;
    timeline: string;
    bestMatch: string;
    avyancoLink: string;
  };
  opportunities: string[];
  redFlags: Array<{
    severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
    issue: string;
  }>;
  avyancoServices: string[];
  nextSteps: Array<{
    step: string;
    title: string;
    description: string;
  }>;
}

export function buildValidationPrompt(data: FormData): string {
  return `You are an expert UAE business consultant and market analyst. Analyze the following business idea for the UAE market and provide a comprehensive validation report.

BUSINESS IDEA: ${data.businessIdea}
TARGET EMIRATE: ${data.targetEmirate}
BUSINESS CATEGORY: ${data.category.join(", ")}
INVESTMENT BUDGET: ${data.budget}
TARGET AUDIENCE: ${data.targetAudience}
UNIQUE VALUE PROPOSITION: ${data.uniqueValue}

Return ONLY a valid JSON object (no markdown, no extra text) with EXACTLY this structure:

{
  "ideaTitle": "Short catchy name for this business (3-6 words)",
  "overallScore": <integer 1-100>,
  "verdict": "<one of: Highly Viable|Viable|Needs Refinement|High Risk>",
  "executiveSummary": "<2-3 sentence summary of the business viability in UAE>",
  "metrics": {
    "marketSize": "<e.g. AED 2.4B>",
    "growthRate": "<e.g. 12.4% CAGR>",
    "targetAudience": "<e.g. 180,000 potential customers>",
    "setupTimeline": "<e.g. 3-4 weeks>"
  },
  "competitors": [
    {
      "name": "<competitor name>",
      "strength": <integer 1-100>,
      "weakness": "<their main weakness>",
      "gap": "<the market gap you can exploit>"
    }
  ],
  "license": {
    "primary": "<recommended license type e.g. Professional License - DMCC>",
    "alternatives": ["<alt license 1>", "<alt license 2>"],
    "estimatedCost": "<e.g. AED 15,000 - 25,000>",
    "timeline": "<e.g. 2-3 weeks>",
    "bestMatch": "<one sentence on why this license fits best>",
    "avyancoLink": "https://avyanco.com/business-setup-uae/"
  },
  "opportunities": [
    "<opportunity 1>",
    "<opportunity 2>",
    "<opportunity 3>",
    "<opportunity 4>"
  ],
  "redFlags": [
    {
      "severity": "<CRITICAL|HIGH|MEDIUM|LOW>",
      "issue": "<specific risk or concern>"
    }
  ],
  "avyancoServices": [
    "Business Setup & Licensing",
    "PRO Services",
    "Visa Processing",
    "Bank Account Opening",
    "Office Space Solutions",
    "Trademark Registration"
  ],
  "nextSteps": [
    {
      "step": "01",
      "title": "<action title>",
      "description": "<1-sentence description>"
    },
    {
      "step": "02",
      "title": "<action title>",
      "description": "<1-sentence description>"
    },
    {
      "step": "03",
      "title": "<action title>",
      "description": "<1-sentence description>"
    }
  ]
}

Be specific and realistic about the UAE market. Include 3 competitors, 4 opportunities, and 3-4 red flags. All monetary values in AED.`;
}

export async function callGemini(prompt: string): Promise<ValidationResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.7,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 4096,
      },
    }),
  });

  if (!response.ok) {
    // Try to parse the error JSON for a more specific message
    let errBody = "";
    try {
      const errJson = await response.json();
      errBody = errJson?.error?.message ?? JSON.stringify(errJson);
    } catch {
      errBody = await response.text().catch(() => "Unknown error");
    }
    throw new Error(`Gemini API error ${response.status}: ${errBody}`);
  }

  const data = await response.json();
  const text: string =
    data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

  // Extract JSON — strip possible markdown code fences
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("No valid JSON found in Gemini response");
  }

  const parsed: ValidationResult = JSON.parse(jsonMatch[0]);
  return parsed;
}
