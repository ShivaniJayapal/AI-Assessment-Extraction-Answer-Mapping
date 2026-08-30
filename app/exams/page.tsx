"use client";

import AppShell from "@/components/AppShell";
import Link from "next/link";

export default function ExamsPage() {
  const mockExams = [
    { id: "exam1", title: "Unit Test - Class 10 (Math)", created: "2 pages" },
    { id: "exam2", title: "Midterm - Science", created: "4 pages" },
  ];

  return (
    <AppShell title={"Exams"}>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-display font-extrabold">Exams</h1>
            <p className="text-muted">Upload question papers and review student answer sheets</p>
          </div>
          <div className="flex gap-3">
            <Link href="/" className="px-4 py-2 rounded-full bg-ink text-white">Upload Files</Link>
            <button className="px-4 py-2 rounded-full bg-paper">Settings</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockExams.map((e) => (
            <div key={e.id} className="bg-white p-4 rounded-xl border border-border shadow-sm flex flex-col">
              <h3 className="font-semibold">{e.title}</h3>
              <p className="text-sm text-muted mt-1">{e.created}</p>
              <div className="mt-4 flex gap-2">
                <button className="px-3 py-1 rounded-full bg-paper">View</button>
                <button className="px-3 py-1 rounded-full bg-ink text-white">Process</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
