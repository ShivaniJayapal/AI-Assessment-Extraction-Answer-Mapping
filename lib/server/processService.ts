import { ExamResult as ServerExamResult, Question as ServerQuestion, StudentAnswer } from "./types";
import { ExamResult, AnswerSheetPage, BoundingBox, AnswerRegion, Question as FrontQuestion, UnmappedAnswer, GradingSummary } from "../types";
import { extractQuestionsFromBuffer, extractStudentAnswersFromBuffer } from "./visionService";
import { mapAnswersToQuestions } from "./mappingService";
import { evaluateAnswersWithGemini } from "./evaluationService";
import { callGemini } from "./gemini";

// Orchestrates the simulated processing pipeline using the service skeletons.


// Real vision-based processing using Gemini Vision. Accepts questionPaperBuffer and answerSheetBuffer (Buffers).
export async function processExamVision(input?: { questionPaper?: { data: Buffer; type?: string }; answerSheet?: { data: Buffer; type?: string } }): Promise<ExamResult> {
  if (!input?.questionPaper || !input.answerSheet) {
    throw new Error("Both questionPaper and answerSheet buffers must be provided for vision processing");
  }

  // 1) Extract questions from question paper via Gemini Vision
  const questions = await extractQuestionsFromBuffer(input.questionPaper.data, input.questionPaper.type ?? "application/pdf");

  // 2) Extract handwritten answers from student's sheets via Gemini Vision
  const studentAnswers = await extractStudentAnswersFromBuffer(input.answerSheet.data, input.answerSheet.type ?? "application/pdf");

  // 3) Map extracted student answers to questions and attach exact regions
  const { mapAnswersToQuestions } = await import("./mappingService");
  const mappedAnswers = await mapAnswersToQuestions(questions, studentAnswers);

  // 4) Evaluate answers using Gemini grader
  let evaluations = [] as any[];
  try {
    evaluations = await evaluateAnswersWithGemini(questions, mappedAnswers);
  } catch (e: any) {
    // surface grading errors to the caller
    throw new Error(`Grading failed: ${e?.message ?? String(e)}`);
  }

  // 4) Build frontend ExamResult shape (pages, questions with regions, unmapped, summary)
  const pages: AnswerSheetPage[] = [];

  // If the answer sheet is an image, provide a single page image data URL so frontend can display and overlay boxes.
  if (input.answerSheet) {
    const mime = input.answerSheet.type || "image/png";
    if (mime.startsWith("image/")) {
      const dataUrl = `data:${mime};base64,${input.answerSheet.data.toString("base64")}`;
      pages.push({ pageIndex: 0, imageUrl: dataUrl, width: 1000, height: 1400 });
    } else if (mime === "application/pdf") {
      // Render each PDF page to PNG and return per-page images so the frontend can overlay boxes.
      try {
        const { renderPdfToPngPages } = await import("./pdfRenderer");
        const rendered = await renderPdfToPngPages(input.answerSheet.data);
        for (const p of rendered) {
          const dataUrl = `data:image/png;base64,${p.pngBuffer.toString("base64")}`;
          pages.push({ pageIndex: p.pageIndex, imageUrl: dataUrl, width: p.width, height: p.height });
        }
      } catch (e: any) {
        // If rendering fails, fall back to returning the raw PDF as a single page dataUrl.
        const dataUrl = `data:application/pdf;base64,${input.answerSheet.data.toString("base64")}`;
        pages.push({ pageIndex: 0, imageUrl: dataUrl, width: 1000, height: 1400 });
      }
    }
  }

  // Map server questions to frontend questions
  const frontendQuestions: FrontQuestion[] = (questions || []).map((q: ServerQuestion) => {
    // attempt to split displayNumber into number and subLabel like '11(a)'
    let subLabel: string | undefined = undefined;
    let display = q.displayNumber ?? "";
    const m = String(display).match(/^(\d+)\s*\(?([a-zA-Z])?\)?$/);
    if (m) {
      display = m[1];
      if (m[2]) subLabel = m[2];
    }
    return {
      id: q.id,
      displayNumber: String(display),
      subLabel,
      text: q.text,
      maxMarks: q.maxMarks ?? 0,
      status: "unanswered",
      scoredMarks: null,
      aiFeedback: undefined,
      regions: [],
    } as FrontQuestion;
  });

  const unmapped: UnmappedAnswer[] = [];

  // Attach regions from mapped answers to questions
  for (const a of mappedAnswers) {
    if (a.matchStatus === "matched" || a.matchStatus === "uncertain") {
      if (a.questionId) {
        const q = frontendQuestions.find((x) => x.id === a.questionId);
        if (q) {
          // append all regions
          const regions: AnswerRegion[] = (a.regions || []).map((r) => ({ pageIndex: r.pageIndex, box: r.box }));
          q.regions = (q.regions || []).concat(regions);
          q.status = "answered";
        }
      }
    } else {
      // unmatched -> report as unmapped answers (use first region as bounding box)
      const r = a.regions?.[0];
      if (r) {
        const ua: UnmappedAnswer = {
          id: a.id,
          label: `Unmapped answer ${a.id}`,
          pageIndex: r.pageIndex,
          box: r.box,
        };
        unmapped.push(ua);
      }
    }
  }

  // Mark any question without regions as unanswered
  for (const q of frontendQuestions) {
    if (!q.regions || q.regions.length === 0) q.status = "unanswered";
  }

  // Attach evaluation results to frontend questions
  for (const ev of evaluations) {
    const q = frontendQuestions.find((x) => x.id === ev.questionId);
    if (!q) continue;
    q.scoredMarks = typeof ev.awardedMarks === "number" ? ev.awardedMarks : 0;
    q.aiFeedback = ev.feedback ?? q.aiFeedback;
    // If evaluator labels unanswered, ensure status reflects that
    if (ev.correctness === "unanswered" && (!q.regions || q.regions.length === 0)) {
      q.status = "unanswered";
      q.scoredMarks = 0;
    } else if (q.regions && q.regions.length > 0) {
      q.status = "answered";
    }
  }

  const totalMarks = frontendQuestions.reduce((s, q) => s + (q.maxMarks || 0), 0);
  const scored = frontendQuestions.reduce((s, q) => s + (q.scoredMarks ?? 0), 0);
  const summary: GradingSummary = {
    totalMarks,
    scoredMarks: scored,
    answeredCount: frontendQuestions.filter((q) => q.status === "answered").length,
    unansweredCount: frontendQuestions.filter((q) => q.status === "unanswered").length,
    unmappedCount: unmapped.length,
    overallFeedback: "",
  };

  // Generate brief overall feedback using Gemini (best-effort)
  try {
    const overallPrompt = `Provide a concise overall feedback (1-2 sentences) for this student's responses. Summary: total marks ${scored} out of ${totalMarks}. Provide constructive guidance.`;
    const overall = await callGemini(overallPrompt, { model: "gemini-3.6-flash" });
    summary.overallFeedback = String(overall).slice(0, 1000);
  } catch (e) {
    // non-fatal
  }

  const result: ExamResult = {
    questions: frontendQuestions,
    pages,
    unmapped,
    summary,
  };

  return result;
}
