import { Evaluation, Question, StudentAnswer } from "./types";
import { callGemini, generateContentWithSDK } from "./gemini";

// Simple simulation used only as a last-resort developer helper. Production
// grading must use Gemini; we will not silently return simulated grades.
export async function evaluateAnswersSimulation(
  questions: Question[],
  answers: StudentAnswer[]
): Promise<Evaluation[]> {
  const evals: Evaluation[] = answers.map((a) => {
    const q = questions.find((qq) => qq.id === a.questionId);
    const awarded = a.text && q ? q.maxMarks : null;
    return {
      questionId: a.questionId ?? "unmapped",
      awardedMarks: awarded,
      feedback: awarded ? "Auto-graded (simulated)" : "No answer detected",
    };
  });

  await new Promise((r) => setTimeout(r, 40));
  return evals;
}

// Parse model text output for JSON robustly (handles code fences).
function extractJsonFromModelOutput(text: string): any {
  if (!text || typeof text !== "string") throw new Error("Empty model output");
  // try direct parse first
  try {
    return JSON.parse(text);
  } catch (_) {}
  // strip ``` fences and backticks
  let cleaned = text.replace(/```(?:json|js)?\s*/gi, "").replace(/```/g, "");
  cleaned = cleaned.replace(/`+/g, "");
  // find first { or [ and extract balanced
  const sIdx = (() => {
    const i1 = cleaned.indexOf("[");
    const i2 = cleaned.indexOf("{");
    if (i1 === -1) return i2;
    if (i2 === -1) return i1;
    return Math.min(i1, i2);
  })();
  if (sIdx === -1) throw new Error("No JSON found in model output");
  const openChar = cleaned[sIdx];
  const closeChar = openChar === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escape = false;
  let end = -1;
  for (let i = sIdx; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escape) { escape = false; continue; }
    if (ch === "\\") { escape = true; continue; }
    if (ch === '"') { inString = !inString; continue; }
    if (inString) continue;
    if (ch === openChar) depth++;
    if (ch === closeChar) { depth--; if (depth === 0) { end = i; break; } }
  }
  if (end === -1) throw new Error("Unbalanced JSON in model output");
  const snippet = cleaned.slice(sIdx, end + 1);
  try { return JSON.parse(snippet); } catch (e:any) { throw new Error("Failed to parse JSON snippet: " + (e?.message ?? String(e))); }
}

// Use Gemini to grade answers. Throws on any failure — do not silently return simulated grades.
export async function evaluateAnswersWithGemini(
  questions: Question[],
  answers: StudentAnswer[]
): Promise<Evaluation[]> {
  // Build a clear instruction asking the model to return strict JSON.
  const model = "gemini-3.6-flash";
  const parts: any[] = [];
  parts.push({ text: "You are an objective exam grader. For each provided question and the student's corresponding answer, return a JSON array where each item has: questionId (string), awardedMarks (number), maxMarks (number), correctness (one of \"correct\", \"partially correct\", \"incorrect\", \"unanswered\"), feedback (short string). Use numeric marks only; do not include any additional commentary outside the JSON." });
  parts.push({ text: "QUESTIONS:" });
  for (const q of questions) {
    parts.push({ text: JSON.stringify({ id: q.id, maxMarks: q.maxMarks, text: q.text }) });
  }
  parts.push({ text: "ANSWERS:" });
  for (const a of answers) {
    parts.push({ text: JSON.stringify({ id: a.id, questionId: a.questionId ?? null, text: a.text ?? "", regions: a.regions || [] }) });
  }

  try {
    // Use SDK for richer multimodal calls if needed; fallback to callGemini for text-only.
    let outText = "";
    try {
      const resp: any = await generateContentWithSDK(model, parts.map((p) => ({ text: p.text })));
      if (resp && typeof resp.text === "string") outText = resp.text;
      else if (resp?.candidates && Array.isArray(resp.candidates) && resp.candidates[0]) {
        const c = resp.candidates[0];
        if (c?.content?.parts && Array.isArray(c.content.parts)) outText = c.content.parts.map((pp:any) => pp.text || "").join("");
        else if (typeof c.output === "string") outText = c.output;
      }
    } catch (e) {
      // fallback to simpler callGemini text API
      outText = await callGemini(parts.map((p) => p.text).join("\n"), { model });
    }

    const parsed = extractJsonFromModelOutput(outText);
    if (!Array.isArray(parsed)) throw new Error("Expected JSON array from grader");

    // Normalize and validate each evaluation item
    const evals: Evaluation[] = parsed.map((it: any) => ({
      questionId: String(it.questionId ?? it.id ?? ""),
      awardedMarks: typeof it.awardedMarks === "number" ? it.awardedMarks : (typeof it.awarded === "number" ? it.awarded : (typeof it.marks === "number" ? it.marks : null)),
      feedback: String(it.feedback ?? it.comment ?? "").trim(),
      correctness: (it.correctness as any) ?? (it.result as any) ?? undefined,
      maxMarks: typeof it.maxMarks === "number" ? it.maxMarks : (typeof it.max === "number" ? it.max : undefined),
    }));

    return evals;
  } catch (err: any) {
    // surface error — do not silently fallback
    // eslint-disable-next-line no-console
    console.error("evaluateAnswersWithGemini failed:", err?.message ?? err);
    throw new Error("Grading failed: " + (err?.message ?? String(err)));
  }
}
