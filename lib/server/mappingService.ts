import { Question, StudentAnswer } from "./types";

function tokenize(text: string) {
  return Array.from(
    new Set(
      text
        .toLowerCase()
        .replace(/[\p{P}$+<=>^`|~]/gu, " ")
        .split(/\s+/)
        .filter((w) => w.length > 1)
    )
  );
}

function jaccard(a: string[], b: string[]) {
  const A = new Set(a);
  const B = new Set(b);
  const inter = Array.from(A).filter((x) => B.has(x)).length;
  const uni = new Set([...A, ...B]).size;
  return uni === 0 ? 0 : inter / uni;
}

// Map student answers to questions using student-written question numbers, text similarity, and spatial ordering fallbacks.
export async function mapAnswersToQuestions(
  questions: Question[],
  answers: StudentAnswer[]
): Promise<StudentAnswer[]> {
  const mapped = answers.map((a) => ({ ...a }));

  const byId = new Map<string, Question>();
  const byDisplay = new Map<string, Question>();
  const qTokens: Record<string, string[]> = {};
  for (const q of questions) {
    byId.set(q.id, q);
    // normalize display number (e.g. "11(a)" -> "11a", "1." -> "1") so student labels match
    const normDisplay = String(q.displayNumber).toLowerCase().replace(/[^a-z0-9]/g, "");
    byDisplay.set(normDisplay, q);
    qTokens[q.id] = tokenize(q.text || q.displayNumber || "");
  }

  const assignedQuestions = new Set<string>();

  // First pass: trust explicit questionId written by student when it unambiguously matches
  for (const a of mapped) {
    a.matchStatus = "unmatched";
    a.matchScore = 0;
    a.candidateQuestionId = undefined;

    if (a.questionId) {
      const qid = String(a.questionId);
      // try direct id (student may write stable id)
      if (byId.has(qid)) {
        a.matchStatus = "matched";
        a.matchScore = 1;
        assignedQuestions.add(qid);
        continue;
      }
      // try normalized display number match (student may write '11', '11(a)', '1.)', 'Q11')
      const normalized = qid.toLowerCase().replace(/[^a-z0-9]/g, "");
      if (byDisplay.has(normalized)) {
        const q = byDisplay.get(normalized)!;
        a.questionId = q.id;
        a.matchStatus = "matched";
        a.matchScore = 1;
        assignedQuestions.add(q.id);
        continue;
      }
    }
  }

  // Second pass: use text similarity when transcribed text exists
  for (const a of mapped) {
    if (a.matchStatus === "matched") continue;
    const ansText = (a.text || "").trim();
    if (ansText.length > 10) {
      const atokens = tokenize(ansText);
      let bestScore = 0;
      let bestQ: Question | null = null;
      for (const q of questions) {
        if (assignedQuestions.has(q.id)) continue;
        const score = jaccard(atokens, qTokens[q.id] || []);
        if (score > bestScore) {
          bestScore = score;
          bestQ = q;
        }
      }
      if (bestQ && bestScore >= 0.35) {
        a.questionId = bestQ.id;
        a.matchStatus = "matched";
        a.matchScore = bestScore;
        assignedQuestions.add(bestQ.id);
        continue;
      }
      if (bestQ && bestScore >= 0.18) {
        // uncertain candidate
        a.candidateQuestionId = bestQ.id;
        a.matchStatus = "uncertain";
        a.matchScore = bestScore;
        continue;
      }
    }
  }

  // Third pass: spatial/ordering fallback — assign remaining answers to remaining questions in page/visual order
  const remainingQs = questions.filter((q) => !assignedQuestions.has(q.id));
  const remainingAnswers = mapped.filter((a) => a.matchStatus !== "matched");

  // Sort answers by first region (pageIndex asc, y asc)
  remainingAnswers.sort((a, b) => {
    const ra = a.regions?.[0];
    const rb = b.regions?.[0];
    if (!ra && !rb) return 0;
    if (!ra) return 1;
    if (!rb) return -1;
    if (ra.pageIndex !== rb.pageIndex) return ra.pageIndex - rb.pageIndex;
    return ra.box.y - rb.box.y;
  });

  // Assign sequentially but mark as uncertain
  for (let i = 0; i < Math.min(remainingAnswers.length, remainingQs.length); i++) {
    const a = remainingAnswers[i];
    const q = remainingQs[i];
    if (!a.questionId) {
      a.questionId = q.id;
      a.matchStatus = "uncertain";
      a.matchScore = 0.0;
      assignedQuestions.add(q.id);
    }
  }

  // Any answers still unmatched remain matchStatus 'unmatched'
  return mapped;
}

// Keep the old simulation export for tests
export async function mapAnswersToQuestionsSimulation(
  questions: Question[],
  answers: StudentAnswer[]
): Promise<StudentAnswer[]> {
  return mapAnswersToQuestions(questions, answers);
}
