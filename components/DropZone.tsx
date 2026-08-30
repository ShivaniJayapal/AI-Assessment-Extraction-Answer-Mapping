"use client";

import { useRef, useState } from "react";
import { FileText, Upload, X } from "lucide-react";

export interface UploadedFile {
  file: File;
  pages?: number;
}

function formatSize(bytes: number) {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) return `${mb.toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

export default function DropZone({
  label,
  accentLabel,
  file,
  onChange,
}: {
  label: string;
  accentLabel: string;
  file: UploadedFile | null;
  onChange: (f: UploadedFile | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const f = files[0];
    // Rough page-count placeholder — the real app reads this from the PDF
    // (pdf-lib / pdf.js) or defaults to 1 for a single image.
    const pages = f.type === "application/pdf" ? undefined : 1;
    onChange({ file: f, pages });
  };

  return (
    <div
      className={`relative flex-1 rounded-2xl dashed-drop p-8 flex flex-col items-center justify-center text-center transition ${
        dragOver ? "bg-brand-light/40" : "bg-white"
      }`}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        handleFiles(e.dataTransfer.files);
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="application/pdf,image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {!file ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex flex-col items-center gap-4 w-full"
        >
          <span className="w-14 h-14 rounded-xl bg-paper flex items-center justify-center">
            <Upload size={22} />
          </span>
          <span className="text-lg font-semibold">
            {label} <span className="text-brand">{accentLabel}</span>
          </span>
          <span className="text-sm text-muted">Max 10MB · PDF or image</span>
        </button>
      ) : (
        <div className="w-full flex items-center gap-3 bg-paper rounded-xl px-4 py-3 text-left">
          <span className="w-9 h-9 rounded-md bg-bad flex items-center justify-center text-white shrink-0">
            <FileText size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold truncate">{file.file.name}</p>
            <p className="text-xs text-muted">
              {formatSize(file.file.size)}
              {file.pages ? ` · ${file.pages} Page${file.pages > 1 ? "s" : ""}` : ""}
            </p>
          </div>
          <button
            onClick={() => onChange(null)}
            className="w-7 h-7 rounded-full bg-ink/80 hover:bg-ink text-white flex items-center justify-center shrink-0"
            aria-label={`Remove ${file.file.name}`}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
