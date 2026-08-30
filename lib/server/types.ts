// Server-side TypeScript types for backend processing

export interface AnswerRegion {
  pageIndex: number;
  box: { x: number; y: number; width: number; height: number };
}

export interface Question {
  id: string;
  displayNumber: string;
  text: string;
  maxMarks: number;
}

export interface StudentAnswer {
  id: string;
  questionId?: string; // may be undefined if unmapped
  text?: string; // OCR'd text (not implemented yet)
  regions: AnswerRegion[];
  // Mapping metadata
  matchStatus?: "matched" | "uncertain" | "unmatched";
  matchScore?: number; // 0..1, higher is better
  candidateQuestionId?: string; // best candidate when uncertain
}

export interface Evaluation {
  questionId: string;
  awardedMarks: number | null; // null if not graded yet
  feedback?: string;
  correctness?: "correct" | "partially correct" | "incorrect" | "unanswered";
  maxMarks?: number;
}

export interface ExamResult {
  questions: Question[];
  studentAnswers: StudentAnswer[];
  evaluations?: Evaluation[];
}
