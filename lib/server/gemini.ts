// Gemini API client configuration placeholder

import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

if (!GEMINI_API_KEY) {
  // eslint-disable-next-line no-console
  console.warn("GEMINI_API_KEY is not set. Gemini calls will fail until configured.");
}

// Initialize SDK client server-side only. Keep the API key strictly server-side.
const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function callGenerateContentWithRetries(args: any, maxRetries = 3) {
  let attempt = 0;
  let lastErr: any = null;
  while (attempt <= maxRetries) {
    try {
      return await ai.models.generateContent(args);
    } catch (e: any) {
      lastErr = e;
      attempt++;
      const msg = String(e?.message ?? e).toLowerCase();
      // If quota/exhausted/rate limit, surface after retries
      if (msg.includes("quota") || msg.includes("rate limit") || msg.includes("resource_exhausted") || (e?.status === 429)) {
        if (attempt > maxRetries) break;
        // exponential backoff with jitter
        const backoff = Math.pow(2, attempt) * 1000 + Math.floor(Math.random() * 500);
        // eslint-disable-next-line no-console
        console.warn(`Gemini generateContent retry ${attempt}/${maxRetries} after ${backoff}ms: ${e?.message ?? e}`);
        await sleep(backoff);
        continue;
      }
      // non-retryable
      throw e;
    }
  }
  throw lastErr;
}

// Helper to call Gemini via the official SDK. Returns text output or throws.
export async function callGemini(prompt: string, opts?: { model?: string; maxTokens?: number }) {
  if (!GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY not configured");
  }

  const model = opts?.model ?? "gemini-3.6-flash";

  try {
    const args = { model, contents: Array.isArray(prompt) ? prompt : [{ text: String(prompt) }] };
    const response: any = await callGenerateContentWithRetries(args, 2);

    if (response && typeof response.text === "string") return response.text;

    if (response?.candidates && Array.isArray(response.candidates) && response.candidates[0]) {
      const c = response.candidates[0];
      if (c?.content?.parts && Array.isArray(c.content.parts)) {
        return c.content.parts.map((p: any) => p.text || "").join("");
      }
      if (typeof c.output === "string") return c.output;
    }

    return JSON.stringify(response);
  } catch (e: any) {
    const msg = e?.message ?? String(e);
    // Provide clearer guidance for quota errors
    if (String(msg).toLowerCase().includes("quota") || String(msg).toLowerCase().includes("resource_exhausted") || e?.status === 429) {
      throw new Error(`Gemini quota error: ${msg}`);
    }
    throw new Error(msg);
  }
}

export async function generateContentWithSDK(model: string, contents: any) {
  if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not configured");
  try {
    const args = { model, contents };
    const response: any = await callGenerateContentWithRetries(args, 2);
    return response;
  } catch (e: any) {
    const msg = e?.message ?? String(e);
    if (String(msg).toLowerCase().includes("quota") || String(msg).toLowerCase().includes("resource_exhausted") || e?.status === 429) {
      throw new Error(`Gemini quota error: ${msg}`);
    }
    throw new Error(msg);
  }
}

export default { callGemini };
