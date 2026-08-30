"use client";

import { useEffect, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { ProcessingStep } from "@/lib/types";

const STEPS: ProcessingStep[] = [
  { key: "upload", label: "Uploading files", done: false },
  { key: "questions", label: "Extracting questions from paper", done: false },
  { key: "answers", label: "Reading handwritten answers", done: false },
  { key: "mapping", label: "Mapping answers to questions", done: false },
  { key: "grading", label: "Grading & generating feedback", done: false },
];

export default function ProcessingScreen({ onDone, waitForResult }: { onDone: () => void; waitForResult?: boolean }) {
  const [steps, setSteps] = useState(STEPS);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (activeIndex >= steps.length) {
      if (!waitForResult) {
        const t = setTimeout(onDone, 450);
        return () => clearTimeout(t);
      }
      return;
    }
    const t = setTimeout(() => {
      setSteps((prev) => prev.map((s, i) => (i === activeIndex ? { ...s, done: true } : s)));
      setActiveIndex((i) => i + 1);
    }, 850);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, waitForResult]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6">
      <div className="relative w-24 h-24 flex items-center justify-center mb-8">
        <div className="absolute inset-0 rounded-full bg-brand-light animate-pulseSlow" />
        <Sparkles size={40} className="text-brand relative" />
      </div>
      <h2 className="font-display text-2xl font-extrabold">Extracting…</h2>
      <p className="text-muted mt-1 mb-10">This may take a while</p>

      <ul className="flex flex-col gap-3 w-full max-w-sm">
        {steps.map((s, i) => {
          const isActive = i === activeIndex;
          return (
            <li
              key={s.key}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition ${
                s.done
                  ? "border-good/30 bg-good/5"
                  : isActive
                  ? "border-brand/30 bg-brand-light/40"
                  : "border-border bg-white opacity-60"
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  s.done ? "bg-good text-white" : isActive ? "bg-brand text-white animate-pulseSlow" : "bg-border text-muted"
                }`}
              >
                {s.done ? <Check size={14} /> : <span className="w-2 h-2 rounded-full bg-current" />}
              </span>
              <span className={`text-sm ${s.done ? "text-ink" : isActive ? "text-ink font-medium" : "text-muted"}`}>
                {s.label}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
