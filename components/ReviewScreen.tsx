"use client";

import { useMemo, useState } from "react";
import { ExamResult } from "@/lib/types";
import QuestionList from "./QuestionList";
import AnswerSheetViewer from "./AnswerSheetViewer";
import SummaryBar from "./SummaryBar";

export default function ReviewScreen({ result }: { result: ExamResult }) {
  const [selected, setSelected] = useState<{ id: string; kind: "question" | "unmapped" } | null>(
    result.questions.find((q) => q.status === "answered")
      ? { id: result.questions.find((q) => q.status === "answered")!.id, kind: "question" }
      : null
  );
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [allExpanded, setAllExpanded] = useState(false);

  const selection = useMemo(() => {
    if (!selected) return null;
    if (selected.kind === "question") {
      const q = result.questions.find((q) => q.id === selected.id);
      if (!q || !q.regions || q.regions.length === 0) return null;
      return { regions: q.regions.map((r) => ({ pageIndex: r.pageIndex, box: r.box })), tone: "brand" as const };
    }
    const u = result.unmapped.find((u) => u.id === selected.id);
    if (!u) return null;
    return { regions: [{ pageIndex: u.pageIndex, box: u.box }], tone: "warn" as const };
  }, [selected, result]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  if (!result) {
    return <div className="flex-1 flex items-center justify-center">No result to display</div>;
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      <div className="w-[460px] shrink-0 border-r border-border bg-white flex flex-col overflow-hidden">
        <SummaryBar summary={result.summary} />
        <div className="flex-1 overflow-hidden">
          <QuestionList
            questions={result.questions}
            unmapped={result.unmapped}
            selectedId={selected?.id ?? null}
            expandedIds={expandedIds}
            onSelect={(id, kind) => setSelected({ id, kind })}
            onToggleExpand={toggleExpand}
            onExpandAll={() => setAllExpanded((v) => !v)}
            allExpanded={allExpanded}
          />
        </div>
      </div>

      <div className="flex-1 overflow-hidden">
        <AnswerSheetViewer pages={result.pages} selection={selection} />
      </div>
    </div>
  );
}
