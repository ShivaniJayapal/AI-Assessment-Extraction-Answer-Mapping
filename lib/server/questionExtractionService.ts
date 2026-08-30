import { Question } from "./types";
import { callGemini } from "./gemini";

// Question extraction skeleton — returns simulated extracted questions.
export async function extractQuestionsSimulation(_input?: { file?: unknown }): Promise<Question[]> {
  await new Promise((r) => setTimeout(r, 60));

  return [
    { id: "q1", displayNumber: "1", text: "Which gas do plants absorb from the atmosphere?", maxMarks: 2 },
    { id: "q2", displayNumber: "2", text: "Explain photosynthesis in two to three sentences.", maxMarks: 3 },
    { id: "q3", displayNumber: "3", text: "Describe the flow of blood through the human heart.", maxMarks: 5 },
  ];
}

// Attempt to use Gemini to extract questions from a provided text blob. Falls back to simulation on error.
export async function extractQuestionsWithGemini(text?: string): Promise<Question[]> {
  try {
    if (!text) throw new Error("No input text provided for extraction");

    const prompt = `Extract the questions from the following question paper text as a JSON array of objects with keys id, displayNumber, text, maxMarks. Return only valid JSON.\n\nQUESTION_PAPER:\n${text}`;
    const out = await callGemini(prompt, { model: "gpt-4o-mini" });

    // Try parse JSON
    const parsed = JSON.parse(out);
    if (Array.isArray(parsed)) return parsed as Question[];
    // if parsed has a field, try to find it
    if (parsed.questions && Array.isArray(parsed.questions)) return parsed.questions as Question[];
    throw new Error("Unexpected Gemini response shape for question extraction");
  } catch (err) {
    // On any error, emit a warning and fall back to simulation
    // eslint-disable-next-line no-console
    console.warn("extractQuestionsWithGemini failed, falling back to simulation:", (err as any)?.message ?? err);
    return extractQuestionsSimulation();
  }
}
