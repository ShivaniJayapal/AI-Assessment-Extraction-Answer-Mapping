"use client";

import { useState } from "react";
import { AppStage, ExamResult } from "@/lib/types";
import { UploadedFile } from "@/components/DropZone";
import AppShell from "@/components/AppShell";
import UploadScreen from "@/components/UploadScreen";
import ProcessingScreen from "@/components/ProcessingScreen";
import ReviewScreen from "@/components/ReviewScreen";

export default function Home() {
  const [stage, setStage] = useState<AppStage>("upload");
  const [result, setResult] = useState<ExamResult | null>(null);
  const [waitingForResult, setWaitingForResult] = useState(false);
  const [processingError, setProcessingError] = useState<string | null>(null);

  const handleStart = async (questionPaper: UploadedFile, answerSheet: UploadedFile) => {
    setStage("processing");
    setWaitingForResult(true);
    setProcessingError(null);
    // Call the server-side processing endpoint with the uploaded files.
    try {
      const form = new FormData();
      form.append("questionPaper", questionPaper.file);
      form.append("answerSheet", answerSheet.file);

      const res = await fetch("/api/process", { method: "POST", body: form });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(`Processing failed: ${res.status} ${txt}`);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        const txt = await res.text();
        throw new Error(`Server returned non-JSON response: ${txt.slice(0, 200)}`);
      }
      const payload = await res.json();
      // debug log
      // eslint-disable-next-line no-console
      console.log("/api/process payload:", payload);
      // API returns { ok: true, result }
      const resultData: ExamResult = payload.result ?? payload;
      // Basic validation: ensure pages exists and is an array
      if (!resultData || !Array.isArray((resultData as any).pages)) {
        throw new Error("Invalid processing result: missing pages array");
      }
      setResult(resultData);
      setWaitingForResult(false);
      setStage("review");
    } catch (e) {
      // Surface error and return to upload screen. Do not fallback to mock data.
      // eslint-disable-next-line no-console
      console.error("Processing error:", e);
      const errAny: any = e;
      const msg = errAny?.message ?? String(e);
      setProcessingError(msg);
      setWaitingForResult(false);
      setStage("upload");
      // minimal user-visible error
      alert(`Processing failed: ${msg}`);
    }
  };

  const handleProcessingDone = () => {
    // Only advance to review when the server result is available
    if (waitingForResult) return;
    setStage("review");
  };

  const handleBack = () => {
    setStage("upload");
    setResult(null);
  };

  return (
    <AppShell title={"Home"} onBack={stage !== "upload" ? handleBack : undefined}>
      {stage === "upload" && <UploadScreen onStart={handleStart} />}
      {stage === "processing" && (
        <ProcessingScreen onDone={handleProcessingDone} waitForResult={waitingForResult} />
      )}
      {stage === "review" && result && <ReviewScreen result={result} />}
    </AppShell>
  );
}
