/**
 * Real extraction pipeline (not wired up in this frontend-only preview).
 *
 * Suggested approach when you add the backend:
 *
 * 1. QUESTION EXTRACTION
 *    - Convert the question paper PDF to page images (pdf-lib / pdf-to-png, or
 *      send the PDF directly if your model supports PDF input).
 *    - Prompt a multimodal model (Gemini 1.5/2.0 Flash free tier, or Claude)
 *      to return strict JSON: an ordered array of
 *      { displayNumber, subLabel?, text, maxMarks }.
 *    - Sub-parts like "11 (a)" / "11 (b)" become separate entries sharing
 *      displayNumber "11" with subLabel "a" / "b".
 *
 * 2. ANSWER EXTRACTION + REGION DETECTION
 *    - Convert the answer sheet to page images.
 *    - Prompt the model to (a) transcribe handwriting per detected answer
 *      block, and (b) return a normalized bounding box [0..1] for each block
 *      on its page. Models like Gemini support grounded bounding-box output;
 *      alternatively run an OCR/layout model (e.g. Tesseract + heuristics,
 *      or a document layout model) to get boxes, then OCR text within them.
 *
 * 3. ANSWER MAPPING
 *    - Match each transcribed answer block to a question using the
 *      "Qn" / "Q n (a)" label the student wrote, falling back to semantic
 *      similarity between the transcribed answer and question text when no
 *      explicit label exists (embedding cosine similarity, or ask the LLM
 *      to do the matching directly with both lists in context).
 *    - Anything left unmatched above a confidence threshold becomes an
 *      "unmapped answer" rather than being force-matched.
 *
 * 4. GRADING
 *    - For each mapped question, prompt the model with the question text,
 *      max marks, and transcribed answer to return { scoredMarks, feedback }.
 *    - Aggregate into the GradingSummary (totals, counts, one overall
 *      feedback paragraph).
 *
 * This file intentionally contains no live network calls. Swap the body
 * of `runExtractionPipeline` for a real fetch() to your
 * /api/process route (see app/page.tsx `handleStart` for the hook point).
 */

import { ExamResult } from "./types";

export async function runExtractionPipeline(
  questionPaper: File,
  answerSheet: File
): Promise<ExamResult> {
  throw new Error(
    "runExtractionPipeline is a stub. Wire this up to your backend /api/process route."
  );
}
