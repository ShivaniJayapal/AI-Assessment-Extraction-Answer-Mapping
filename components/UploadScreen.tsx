"use client";

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import DropZone, { UploadedFile } from "./DropZone";

export default function UploadScreen({
  onStart,
}: {
  onStart: (questionPaper: UploadedFile, answerSheet: UploadedFile) => void;
}) {
  const [questionPaper, setQuestionPaper] = useState<UploadedFile | null>(null);
  const [answerSheet, setAnswerSheet] = useState<UploadedFile | null>(null);

  const ready = !!questionPaper && !!answerSheet;

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 py-10">
      <div className="w-full max-w-3xl flex flex-col items-center text-center">
        <h1 className="font-display text-4xl font-extrabold leading-tight">
          Upload <span className="text-brand">Question Paper &amp; Answer Sheets</span>
        </h1>
        <p className="text-muted mt-3">Upload both files to get started</p>

        <div className="relative w-36 h-36 my-8">
          <div className="absolute inset-0 rounded-full bg-brand-light" />
          <div className="absolute inset-3 rounded-full bg-brand/25" />
          <div className="absolute inset-7 rounded-full bg-white shadow-card overflow-hidden flex items-center justify-center text-3xl">
            🧑‍🏫
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-5 w-full">
          <DropZone
            label="Upload"
            accentLabel="Question Paper"
            file={questionPaper}
            onChange={setQuestionPaper}
          />
          <DropZone
            label="Upload"
            accentLabel="Answer Sheet"
            file={answerSheet}
            onChange={setAnswerSheet}
          />
        </div>

        <button
          disabled={!ready}
          onClick={() => ready && onStart(questionPaper!, answerSheet!)}
          className={`mt-8 flex items-center gap-2 px-8 py-3.5 rounded-full font-semibold text-white transition ${
            ready ? "bg-ink hover:bg-black shadow-pop" : "bg-ink/30 cursor-not-allowed"
          }`}
        >
          Start Mapping
          <ArrowRight size={16} />
        </button>
        <p className="text-sm text-muted mt-4">
          Once both files are uploaded, you&apos;ll be able to map answers with questions
        </p>
      </div>
    </div>
  );
}
