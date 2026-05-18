import { NextRequest } from "next/server";

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "YOUR_GEMINI_API_KEY_HERE" || apiKey.trim() === "") {
      return Response.json({ error: "Missing API key in .env.local" });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    const res = await fetch(url);
    if (!res.ok) {
      const err = await res.text();
      return Response.json({ status: res.status, error: err });
    }

    const data = await res.json();
    const models = data.models?.map((m: any) => m.name) ?? [];
    return Response.json({ success: true, models });
  } catch (err: any) {
    return Response.json({ error: err.message });
  }
}
