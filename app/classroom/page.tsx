"use client";

import AppShell from "@/components/AppShell";

export default function ClassroomPage() {
  const mockClasses = ["Class 10 - A", "Class 10 - B", "Class 9 - A"];

  return (
    <AppShell title={"My Classroom"}>
      <div className="p-6 max-w-7xl mx-auto">
        <h1 className="text-3xl font-display font-extrabold mb-4">My Classroom</h1>
        <p className="text-muted mb-6">Overview of classes and students (mock data)</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mockClasses.map((c) => (
            <div key={c} className="bg-white rounded-xl p-4 shadow-sm border border-border">
              <h3 className="font-semibold">{c}</h3>
              <p className="text-sm text-muted mt-2">Students: 34</p>
              <div className="mt-4 flex items-center gap-2">
                <button className="px-3 py-2 bg-ink text-white rounded-full text-sm">View</button>
                <button className="px-3 py-2 bg-paper rounded-full text-sm">Manage</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
