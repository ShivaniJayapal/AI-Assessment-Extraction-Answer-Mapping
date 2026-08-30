"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutGrid, MonitorPlay, PieChart, FileText, Settings, Sparkles } from "lucide-react";

const NAV = [
  { icon: LayoutGrid, label: "Home", href: "/" },
  { icon: MonitorPlay, label: "My Classroom", href: "/classroom" },
  { icon: FileText, label: "Assignments", href: "/assignments" },
  { icon: ClipboardList, label: "Exams", href: "/exams" },
  { icon: PieChart, label: "My Library", href: "/library" },
];

export default function Sidebar({ className = "" }: { className?: string }) {
  const pathname = usePathname() ?? "/";

  return (
    <aside className={`w-[260px] shrink-0 bg-white border-r border-border h-full flex flex-col px-4 py-5 ${className}`}>
      <div className="flex items-center gap-2 px-2 mb-6">
        <div className="w-8 h-8 rounded-lg bg-ink flex items-center justify-center text-white font-bold text-sm">V</div>
        <span className="font-display font-extrabold text-lg tracking-tight">VedaAI</span>
      </div>

      <button className="flex items-center justify-center gap-2 bg-ink text-white text-sm font-semibold rounded-full py-2.5 mb-6 hover:bg-black transition">
        <Sparkles size={15} className="text-brand" />
        AI Teacher&apos;s Toolkit
      </button>

      <nav className="flex flex-col gap-1">
        {NAV.map(({ icon: Icon, label, href }) => {
          const active = pathname === href || (href !== "/" && pathname?.startsWith(href));
          return (
            <Link key={label} href={href} className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition ${active ? "bg-paper text-ink font-semibold" : "text-muted hover:bg-paper/70"}`}>
              <Icon size={18} />
              <span className="truncate">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-1">
        <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:bg-paper/70 cursor-pointer">
          <Settings size={18} />
          Settings
        </div>
        <div className="flex items-center gap-3 px-3 py-3 rounded-lg bg-paper mt-2">
          <div className="w-9 h-9 rounded-full bg-white border border-border flex items-center justify-center text-[10px] font-bold text-good">
            DPS
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Delhi Public School</p>
            <p className="text-xs text-muted leading-tight">Bokaro Steel City</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
