import { StudentAnswer } from "./types";
import pdf from "pdf-parse";
import tesseract from "node-tesseract-ocr";
import fs from "fs";
import path from "path";

interface UploadedFile {
  name: string;
  type: string;
  data: Buffer;
}

// Perform OCR on uploaded files. For PDFs, try text extraction via pdf-parse.
// For images, run Tesseract.js. Returns StudentAnswer[] with extracted text.
export async function performOCR(files?: UploadedFile[]): Promise<StudentAnswer[]> {
  const results: StudentAnswer[] = [];

  if (!files || files.length === 0) return results;

  for (let i = 0; i < files.length; i++) {
    const f = files[i];
    let text = "";

      try {
      // Handle plain-text uploads
      if (f.type.startsWith("text/") || f.name.endsWith(".txt") || f.name.endsWith(".md")) {
        text = f.data.toString("utf8");
      } else if (f.type === "application/pdf" || f.name.endsWith(".pdf")) {
        // Try extracting text from PDF (works for text-based PDFs).
        const parsed = await pdf(f.data);
        text = (parsed && parsed.text) ? parsed.text.trim() : "";
      }

      if (!text && (f.type.startsWith("image/") || f.name.match(/\.(png|jpe?g|tif|tiff)$/i))) {
        // Use node-tesseract-ocr which wraps the system tesseract binary.
        // This requires Tesseract to be installed on the server. If not available,
        // this will throw and we'll gracefully fallback.
        const tmpDir = path.join(process.cwd(), "tmp");
        try {
          if (!fs.existsSync(tmpDir)) fs.mkdirSync(tmpDir, { recursive: true });
        } catch (e) {}

        const tmpPath = path.join(tmpDir, `ocr-${Date.now()}-${i}-${f.name}`);
        fs.writeFileSync(tmpPath, f.data);

        try {
          text = await tesseract.recognize(tmpPath, { lang: "eng" });
          text = text?.trim() ?? "";
        } finally {
          try { fs.unlinkSync(tmpPath); } catch (e) {}
        }
      }

      // If still no text and it's a scanned PDF, we don't attempt PDF->image rendering here.
    } catch (err) {
      // eslint-disable-next-line no-console
      console.warn("OCR failed for file", f.name, err instanceof Error ? err.message : err);
      text = "";
    }

    results.push({
      id: `a${i + 1}`,
      questionId: undefined,
      text: text || undefined,
      regions: [{ pageIndex: 0, box: { x: 0.05, y: 0.05 + i * 0.1, width: 0.9, height: 0.08 } }],
    });
  }

  return results;
}

