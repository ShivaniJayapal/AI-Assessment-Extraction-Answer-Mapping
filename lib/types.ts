// Normalized bounding box: all values 0..1 relative to the page image size.
export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

// One highlighted region of an answer. An answer can span multiple regions
// across multiple pages (e.g. a long answer that continues onto page 2).
export interface AnswerRegion {
  pageIndex: number; // index into AnswerSheetPage[]
  box: BoundingBox;
}

export type QuestionStatus = "answered" | "unanswered" | "unmapped";

export interface Question {
  id: string; // stable id, e.g. "q11b"
  displayNumber: string; // "1", "11", "11" (sub-part uses subLabel)
  subLabel?: string; // "a", "b" for sub-parts like 11(a), 11(b)
  text: string;
  maxMarks: number;
  status: QuestionStatus;
  scoredMarks: number | null; // null when unanswered
  aiFeedback?: string;
  regions?: AnswerRegion[]; // where the answer lives on the sheet
}

// An answer written on the sheet that could not be matched to any
// extracted question (e.g. stray notes, or a question not in the paper).
export interface UnmappedAnswer {
  id: string;
  label: string; // best-guess label, e.g. "Unlabelled answer near Q14"
  pageIndex: number;
  box: BoundingBox;
}

export interface AnswerSheetPage {
  pageIndex: number;
  imageUrl: string;
  width: number;
  height: number;
}

export interface GradingSummary {
  totalMarks: number;
  scoredMarks: number;
  answeredCount: number;
  unansweredCount: number;
  unmappedCount: number;
  overallFeedback: string;
}

export interface ExamResult {
  questions: Question[];
  pages: AnswerSheetPage[];
  unmapped: UnmappedAnswer[];
  summary: GradingSummary;
}

export type AppStage = "upload" | "processing" | "review";

export interface ProcessingStep {
  key: string;
  label: string;
  done: boolean;
}
