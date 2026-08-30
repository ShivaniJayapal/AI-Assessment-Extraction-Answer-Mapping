import { Question, StudentAnswer } from "./types";
import { generateContentWithSDK } from "./gemini";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1/";

function safeApiKey() {
  if (!GEMINI_API_KEY) throw new Error("GEMINI_API_KEY not configured");
  return GEMINI_API_KEY;
}

async function callGenerateContent(model: string, contents: any) {
  const key = safeApiKey();
  const url = `${GEMINI_BASE}models/${model}:generateContent?key=${encodeURIComponent(key)}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model, contents }),
  });

  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${txt}`);
  }

  const data: any = await res.json();
  return data;
}

// Extract questions from a question paper buffer (PDF or image).
export async function extractQuestionsFromBuffer(buf: Buffer, mimeType = "application/pdf") : Promise<Question[]> {
  // Build contents: first part is the file inline, second part is the extraction instruction
  const fileBase64 = buf.toString("base64");

  const contents = [
    { parts: [ { inlineData: { mimeType, data: fileBase64 } } ] },
    {
      parts: [
        {
          text:
            "You are a document understanding model. Extract EVERY question from the provided question paper in printed order. Return a JSON array where each item is { id, displayNumber, text, maxMarks, pageNumber }. Treat sub-parts like 11(a) and 11(b) as separate items and preserve original order. Return only valid JSON."
        }
      ]
    }
  ];

  const model = "gemini-3.6-flash";
  const data: any = await generateContentWithSDK(model, contents);

  // Read textual output from candidates/content parts
  const dataAny: any = data;
  let outText = "";
  if (Array.isArray(dataAny?.candidates) && dataAny.candidates[0]) {
    const c = dataAny.candidates[0];
    if (c?.content?.parts && Array.isArray(c.content.parts)) {
      outText = c.content.parts.map((p: any) => p.text || "").join("");
    } else if (typeof c.output === "string") outText = c.output;
  }
  if (!outText && typeof dataAny.output_text === "string") outText = dataAny.output_text;

  // Parse JSON from the model output
  try {
    const parsed = tryParseModelJson(outText);
    if (!Array.isArray(parsed)) throw new Error("Expected JSON array");
    // Map to Question type, provide ids when missing
    return parsed.map((q: any, idx: number) => ({
      id: q.id ?? `q${idx + 1}`,
      displayNumber: String(q.displayNumber ?? q.number ?? idx + 1),
      text: String(q.text ?? ""),
      maxMarks: typeof q.maxMarks === "number" ? q.maxMarks : (q.marks ? Number(q.marks) : 0),
      pageNumber: typeof q.pageNumber === "number" ? q.pageNumber : (q.page ?? 1),
    })) as Question[];
  } catch (e: any) {
    throw new Error(`Failed to parse question extraction JSON: ${e?.message ?? String(e)}`);
  }
}

// Extract handwritten answers from a student's answer sheet buffer.
export async function extractStudentAnswersFromBuffer(buf: Buffer, mimeType = "application/pdf") : Promise<StudentAnswer[]> {
  const fileBase64 = buf.toString("base64");

  const contents = [
    { parts: [ { inlineData: { mimeType, data: fileBase64 } } ] },
    {
      parts: [
        {
          text:
            "You are a document understanding model. Detect every handwritten answer region in the provided student's answer sheet. For each handwritten answer return a JSON object with keys: id (unique), questionNumber (as student wrote it, may be null), text (transcribed handwriting), pageNumber, regions: an array of { pageIndex, box: { x, y, width, height } } where coordinates are normalized 0..1 relative to page. If an answer spans multiple pages return multiple regions. Return a JSON array of such objects and only valid JSON."
        }
      ]
    }
  ];

  const model = "gemini-3.6-flash";
  const data: any = await generateContentWithSDK(model, contents);

  const dataAny2: any = data;
  let outText = "";
  if (Array.isArray(dataAny2?.candidates) && dataAny2.candidates[0]) {
    const c = dataAny2.candidates[0];
    if (c?.content?.parts && Array.isArray(c.content.parts)) {
      outText = c.content.parts.map((p: any) => p.text || "").join("");
    } else if (typeof c.output === "string") outText = c.output;
  }
  if (!outText && typeof dataAny2.output_text === "string") outText = dataAny2.output_text;

  try {
    const parsed = tryParseModelJson(outText);
    if (!Array.isArray(parsed)) throw new Error("Expected JSON array");
    // Map to StudentAnswer type
    return parsed.map((a: any, idx: number) => ({
      id: a.id ?? `a${idx + 1}`,
      questionId: a.questionNumber ? String(a.questionNumber) : undefined,
      text: a.text ?? "",
      regions: Array.isArray(a.regions)
        ? a.regions.map((r: any) => ({
            pageIndex: typeof r.pageIndex === "number" ? r.pageIndex : (r.pageNumber ? r.pageNumber - 1 : 0),
            box: {
              x: Number(r.box?.x ?? 0),
              y: Number(r.box?.y ?? 0),
              width: Number(r.box?.width ?? 1),
              height: Number(r.box?.height ?? 1),
            },
          }))
        : [],
    })) as StudentAnswer[];
  } catch (e: any) {
    throw new Error(`Failed to parse student answer extraction JSON: ${e?.message ?? String(e)}`);
  }
}

// Attempt to parse JSON that may be wrapped in markdown/code-fences or have
// surrounding text. Strips common fences and extracts the first balanced
// JSON object/array from the text.
function tryParseModelJson(text: string): any {
  if (!text || typeof text !== "string") throw new Error("Empty model output");

  // Quick direct parse
  try {
    return JSON.parse(text);
  } catch (_) {
    // continue to cleaning
  }

  // Remove triple-backtick fences and language hints like ```json
  let cleaned = text.replace(/```(?:json|js|html)?\s*/gi, "").replace(/```/g, "");
  // Remove single backticks
  cleaned = cleaned.replace(/`+/g, "");

  // Find first JSON starting char
  const startIdx = Math.min(...[cleaned.indexOf("["), cleaned.indexOf("{")].filter(i => i >= 0));
  if (startIdx < 0) throw new Error("No JSON object or array found in model output");

  // Extract balanced JSON substring
  const openChar = cleaned[startIdx];
  const closeChar = openChar === "{" ? "}" : "]";
  let depth = 0;
  let inString = false;
  let escape = false;
  let endIdx = -1;
  for (let i = startIdx; i < cleaned.length; i++) {
    const ch = cleaned[i];
    if (escape) {
      escape = false;
      continue;
    }
    if (ch === "\\") {
      escape = true;
      continue;
    }
    if (ch === '"') {
      inString = !inString;
      continue;
    }
    if (inString) continue;
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) {
        endIdx = i;
        break;
      }
    }
  }
  if (endIdx < 0) throw new Error("Failed to locate end of JSON in model output");

  const candidate = cleaned.slice(startIdx, endIdx + 1).trim();
  try {
    return JSON.parse(candidate);
  } catch (e: any) {
    throw new Error(`Could not parse JSON excerpt from model output: ${e?.message ?? String(e)}; excerpt=${candidate.slice(0,400)}`);
  }
}

export default { extractQuestionsFromBuffer, extractStudentAnswersFromBuffer };
