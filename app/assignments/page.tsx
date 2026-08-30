"use client";

import AppShell from "@/components/AppShell";

export default function AssignmentsPage() {
  const mockAssignments = [
    { id: 1, title: "Photosynthesis Worksheet", due: "2026-09-10" },
    { id: 2, title: "Algebra Practice", due: "2026-09-14" },
    { id: 3, title: "History Project", due: "2026-09-20" },
  ];

  return (
    <AppShell title={"Assignments"}>
      <div className="p-6 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-display font-extrabold">Assignments</h1>
            <p className="text-muted">Create, view and manage assignments (mock data)</p>
          </div>
          <div>
            <button className="px-4 py-2 bg-ink text-white rounded-full">New Assignment</button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mockAssignments.map((a) => (
            <div key={a.id} className="bg-white p-4 rounded-xl border border-border shadow-sm">
              <h3 className="font-semibold">{a.title}</h3>
              <p className="text-sm text-muted mt-1">Due: {a.due}</p>
              <div className="mt-3 flex gap-2">
                <button className="px-3 py-1 rounded-full bg-paper">View</button>
                <button className="px-3 py-1 rounded-full bg-ink text-white">Grade</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
