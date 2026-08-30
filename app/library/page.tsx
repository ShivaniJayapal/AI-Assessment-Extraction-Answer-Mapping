"use client";

import AppShell from "@/components/AppShell";

export default function LibraryPage() {
  const files = ["student_1_answer_sheet.pdf", "class10_math_question_paper.pdf"];

  return (
    <AppShell title={"My Library"}>
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-3xl font-display font-extrabold mb-4">My Library</h1>
        <p className="text-muted mb-6">All uploaded assets and processed sheets (mock)</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {files.map((f) => (
            <div key={f} className="bg-white p-3 rounded-lg border border-border flex items-center justify-between">
              <div>
                <div className="font-medium">{f}</div>
                <div className="text-xs text-muted">8MB • 6 pages</div>
              </div>
              <div className="flex gap-2">
                <button className="px-3 py-1 rounded-full bg-paper">Download</button>
                <button className="px-3 py-1 rounded-full bg-ink text-white">Open</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
