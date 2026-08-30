"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Minus, Plus } from "lucide-react";
import { AnswerRegion, AnswerSheetPage, BoundingBox } from "@/lib/types";

interface SelectedRegions {
  regions: { pageIndex: number; box: BoundingBox }[];
  tone: "brand" | "warn";
}

export default function AnswerSheetViewer({
  pages,
  selection,
}: {
  pages: AnswerSheetPage[];
  selection: SelectedRegions | null;
}) {
  const [pageIndex, setPageIndex] = useState(0);
  const [zoom, setZoom] = useState(100);

  // Jump to the page containing the first region whenever selection changes.
  useEffect(() => {
    if (selection && selection.regions.length > 0) {
      setPageIndex(selection.regions[0].pageIndex);
    }
  }, [selection]);

  const page = pages[pageIndex];
  const regionsOnPage = selection?.regions.filter((r) => r.pageIndex === pageIndex) ?? [];
  const ringColor = selection?.tone === "warn" ? "#D98A1E" : "#E8622C";
  const fillColor = selection?.tone === "warn" ? "rgba(217,138,30,0.12)" : "rgba(232,98,44,0.12)";

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-ink text-white shrink-0">
        <span className="font-semibold text-sm">Answer Sheet</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-white/10 rounded-full px-2 py-1">
            <button
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-full"
            >
              <Minus size={13} />
            </button>
            <span className="text-xs w-10 text-center">{zoom}%</span>
            <button
              onClick={() => setZoom((z) => Math.min(200, z + 10))}
              className="w-6 h-6 flex items-center justify-center hover:bg-white/10 rounded-full"
            >
              <Plus size={13} />
            </button>
          </div>
          <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1 text-xs">
            <button
              disabled={pageIndex === 0}
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              className="disabled:opacity-30"
            >
              <ChevronLeft size={14} />
            </button>
            Page {pageIndex + 1} of {pages.length}
            <button
              disabled={pageIndex === pages.length - 1}
              onClick={() => setPageIndex((p) => Math.min(pages.length - 1, p + 1))}
              className="disabled:opacity-30"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto bg-[#EDEDF0] flex justify-center py-6">
        <div
          className="relative shadow-card bg-white h-fit"
          style={{ width: `${zoom * 4}px` }}
        >
          {page ? (
            // If the server returned a PDF data URL (fallback when rendering failed), show it in an embed
            (typeof page.imageUrl === "string" && page.imageUrl.startsWith("data:application/pdf")) ? (
              <embed src={page.imageUrl} type="application/pdf" className="w-full block" style={{ height: `${(page.height || 1400) * (zoom / 100)}px` }} />
            ) : (
              <img src={page.imageUrl} alt={`Answer sheet page ${pageIndex + 1}`} className="w-full block select-none" />
            )
          ) : (
            <div className="p-10 text-muted text-sm">No page to display</div>
          )}

          {regionsOnPage.map((r, i) => (
            <div
              key={i}
              className="absolute rounded-md animate-highlightIn pointer-events-none"
              style={{
                left: `${r.box.x * 100}%`,
                top: `${r.box.y * 100}%`,
                width: `${r.box.width * 100}%`,
                height: `${r.box.height * 100}%`,
                border: `2.5px solid ${ringColor}`,
                background: fillColor,
                boxShadow: `0 0 0 4px ${fillColor}`,
              }}
            />
          ))}
        </div>
      </div>

      {selection && selection.regions.length > 1 && (
        <div className="px-5 py-2.5 border-t border-border bg-white text-xs text-muted shrink-0">
          This answer spans {selection.regions.length} pages — highlighted on{" "}
          {selection.regions.map((r) => r.pageIndex + 1).join(" and ")}.
        </div>
      )}
    </div>
  );
}
