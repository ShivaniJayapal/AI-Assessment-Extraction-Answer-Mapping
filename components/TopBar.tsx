"use client";

import { ArrowLeft, Bell, HelpCircle, Menu, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";

export default function TopBar({
  onBack,
  title,
  onMenu,
}: {
  onBack?: () => void;
  title?: string;
  onMenu?: () => void;
}) {
  const pathname = usePathname() ?? "/";

  return (
    <header className="flex items-center justify-between h-16 px-4 sm:px-6 bg-white border-b border-border shrink-0">
      <div className="flex items-center gap-3 text-muted">
        <button
          onClick={onMenu}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-paper transition md:hidden"
          aria-label="Open menu"
        >
          <Menu size={18} />
        </button>

        <button
          onClick={onBack}
          disabled={!onBack}
          className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-paper disabled:opacity-40 disabled:hover:bg-transparent transition hidden md:flex"
          aria-label="Go back"
        >
          <ArrowLeft size={18} />
        </button>

        <span className="hidden md:flex items-center gap-2 text-[15px] font-medium">
          {pathname === "/" ? "Home" : title ?? pathname.replace("/", "").replace("-", " ")}
        </span>
      </div>

      <div className="flex items-center gap-4 text-ink/70">
        <HelpCircle size={19} className="cursor-pointer hover:text-ink" />
        <div className="relative">
          <Bell size={19} className="cursor-pointer hover:text-ink" />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-brand" />
        </div>
        <Sparkles size={19} className="cursor-pointer hover:text-ink" />
        <div className="flex items-center gap-2 pl-3 border-l border-border cursor-pointer hidden sm:flex">
          <div className="w-8 h-8 rounded-full bg-brand-light flex items-center justify-center text-brand-dark font-semibold text-xs">
            SJ
          </div>
          <span className="text-sm font-medium">Shivani J</span>
        </div>
      </div>
    </header>
  );
}
