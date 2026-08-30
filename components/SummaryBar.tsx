"use client";

import { CheckCircle2, CircleSlash, HelpCircle } from "lucide-react";
import { GradingSummary } from "@/lib/types";

export default function SummaryBar({ summary }: { summary: GradingSummary }) {
  const pct = summary.totalMarks === 0 ? 0 : Math.round((summary.scoredMarks / summary.totalMarks) * 100);

  return (
    <div className="grid grid-cols-[auto_1fr] gap-5 px-5 py-4 border-b border-border bg-white shrink-0">
      <div className="flex flex-col items-center justify-center px-2">
        <div className="relative w-16 h-16">
          <svg viewBox="0 0 36 36" className="w-16 h-16 -rotate-90">
            <circle cx="18" cy="18" r="15.5" fill="none" stroke="#E4E4E7" strokeWidth="4" />
            <circle
              cx="18"
              cy="18"
              r="15.5"
              fill="none"
              stroke="#E8622C"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray={`${(pct / 100) * 97.4} 97.4`}
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{pct}%</div>
        </div>
        <p className="text-xs text-muted mt-1">
          {summary.scoredMarks}/{summary.totalMarks} marks
        </p>
      </div>

      <div className="flex flex-col justify-center gap-1.5 min-w-0">
        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1.5 text-good font-medium">
            <CheckCircle2 size={13} /> {summary.answeredCount} answered
          </span>
          <span className="flex items-center gap-1.5 text-bad font-medium">
            <CircleSlash size={13} /> {summary.unansweredCount} unanswered
          </span>
          {summary.unmappedCount > 0 && (
            <span className="flex items-center gap-1.5 text-warn font-medium">
              <HelpCircle size={13} /> {summary.unmappedCount} unmatched
            </span>
          )}
        </div>
        <p className="text-xs text-muted leading-relaxed line-clamp-2">{summary.overallFeedback}</p>
      </div>
    </div>
  );
}
