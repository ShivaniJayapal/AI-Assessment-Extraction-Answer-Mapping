"use client";

import { ChevronDown, FileWarning, Layers } from "lucide-react";
import { Question, UnmappedAnswer } from "@/lib/types";
import { scoreTone, toneClasses } from "@/lib/scoreColor";

function QuestionNumberBadge({ q }: { q: Question }) {
  return (
    <span
      className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
        q.status === "unanswered" ? "bg-bad-bg text-bad" : "bg-ink text-white"
      }`}
    >
      {q.displayNumber}
    </span>
  );
}

export default function QuestionList({
  questions,
  unmapped,
  selectedId,
  expandedIds,
  onSelect,
  onToggleExpand,
  onExpandAll,
  allExpanded,
}: {
  questions: Question[];
  unmapped: UnmappedAnswer[];
  selectedId: string | null;
  expandedIds: Set<string>;
  onSelect: (id: string, kind: "question" | "unmapped") => void;
  onToggleExpand: (id: string) => void;
  onExpandAll: () => void;
  allExpanded: boolean;
}) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
        <h2 className="font-semibold text-[15px]">
          Extracted <span className="underline decoration-brand decoration-2 underline-offset-2">Questions</span>{" "}
          <span className="text-muted font-normal">(from question paper)</span>
        </h2>
        <button onClick={onExpandAll} className="text-sm font-medium text-ink hover:text-brand shrink-0">
          {allExpanded ? "Collapse All" : "Expand All"}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3">
        {questions.map((q) => {
          const isSelected = selectedId === q.id;
          const isExpanded = expandedIds.has(q.id) || allExpanded;
          const tone = scoreTone(q.scoredMarks, q.maxMarks);
          const tc = toneClasses[tone];
          const multiPage = (q.regions?.length ?? 0) > 1;

          return (
            <div
              key={q.id}
              className={`rounded-xl border transition ${
                isSelected ? "border-brand shadow-card" : "border-border"
              } ${q.status === "unanswered" ? "bg-paper/60" : "bg-white"}`}
            >
              <button
                onClick={() => onSelect(q.id, "question")}
                className="w-full flex items-center gap-3 px-4 py-3 text-left"
              >
                <QuestionNumberBadge q={q} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-ink leading-snug">
                    {q.subLabel && <span className="font-semibold mr-1">({q.subLabel})</span>}
                    {q.text}
                  </p>
                  {q.status === "unanswered" && (
                    <span className="inline-block mt-1 text-xs font-medium text-bad">Not answered</span>
                  )}
                  {multiPage && q.status === "answered" && (
                    <span className="inline-flex items-center gap-1 mt-1 text-xs text-muted">
                      <Layers size={12} /> Spans {q.regions!.length} pages
                    </span>
                  )}
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${tc.bg} ${tc.text}`}>
                  {q.scoredMarks === null ? "—" : `${q.scoredMarks}/${q.maxMarks}`}
                </span>
                {q.aiFeedback && (
                  <ChevronDown
                    size={16}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleExpand(q.id);
                    }}
                    className={`text-muted transition-transform shrink-0 ${isExpanded ? "rotate-180" : ""}`}
                  />
                )}
              </button>

              {isExpanded && q.aiFeedback && (
                <div className="mx-4 mb-4 -mt-1 rounded-lg bg-paper px-4 py-3 animate-floatUp">
                  <p className="text-xs font-bold text-ink mb-1">AI Feedback</p>
                  <p className="text-sm text-muted leading-relaxed">{q.aiFeedback}</p>
                </div>
              )}
            </div>
          );
        })}

        {unmapped.length > 0 && (
          <div className="mt-2 pt-4 border-t border-dashed border-border">
            <p className="text-xs font-bold text-muted uppercase tracking-wide mb-2 flex items-center gap-1.5">
              <FileWarning size={13} /> Unmatched answers on sheet
            </p>
            {unmapped.map((u) => (
              <button
                key={u.id}
                onClick={() => onSelect(u.id, "unmapped")}
                className={`w-full text-left px-4 py-3 rounded-xl border mb-2 transition ${
                  selectedId === u.id ? "border-warn shadow-card bg-warn-bg/40" : "border-border bg-white"
                }`}
              >
                <p className="text-sm text-ink">{u.label}</p>
                <p className="text-xs text-muted mt-0.5">Page {u.pageIndex + 1} · doesn&apos;t match any extracted question</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
