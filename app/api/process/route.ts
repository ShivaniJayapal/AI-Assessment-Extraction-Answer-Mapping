import { NextResponse } from "next/server";
import { callGemini } from "@/lib/server/gemini";

export async function POST(request: Request) {
  try {
    // Basic validation: accept only POST with JSON or multipart/form-data.
    const contentType = request.headers.get("content-type") || "";

    if (contentType.includes("multipart/form-data")) {
      // Parse multipart form data using Request.formData()
      const form = await request.formData();

      const qp = form.get("questionPaper") as File | null;
      const as = form.get("answerSheet") as File | null;

      if (!qp || !as) {
        return NextResponse.json({ error: "Missing questionPaper or answerSheet files" }, { status: 400 });
      }

      const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
      // Basic size/type validation
      if ((qp.size ?? 0) > MAX_BYTES || (as.size ?? 0) > MAX_BYTES) {
        return NextResponse.json({ error: "One or more files exceed the 10MB size limit" }, { status: 413 });
      }

      // Read file buffers to pass to OCR and extraction
      let questionText: string | undefined = undefined;
      const qpBuffer = Buffer.from(await qp.arrayBuffer());
      const asBuffer = Buffer.from(await as.arrayBuffer());

      // Enforce supported input MIME types: PDF, PNG, JPEG
      const allowed = ["application/pdf", "image/png", "image/jpeg"];
      const qpType = (qp.type || qp.name || "").toLowerCase();
      const asType = (as.type || as.name || "").toLowerCase();

      function mimeFromNameOrType(val: string) {
        if (val.includes(".pdf") || val.includes("application/pdf")) return "application/pdf";
        if (val.includes(".png") || val.includes("image/png")) return "image/png";
        if (val.includes(".jpg") || val.includes(".jpeg") || val.includes("image/jpeg")) return "image/jpeg";
        return val;
      }

      const qpMime = mimeFromNameOrType(qpType);
      const asMime = mimeFromNameOrType(asType);

      if (!allowed.includes(qpMime) || !allowed.includes(asMime)) {
        return NextResponse.json({ error: `Unsupported file types. Supported types: PDF, PNG, JPG/JPEG` }, { status: 400 });
      }
      // Decide whether to extract text now or leave for OCR/vision pipeline
      if (qpMime === "application/pdf" || qpMime === "image/png" || qpMime === "image/jpeg") {
        questionText = undefined;
      } else if ((qp.type || "").startsWith("text/") || qp.name?.endsWith(".txt") || qp.name?.endsWith(".md")) {
        try {
          questionText = qpBuffer.toString("utf8");
        } catch (_) {
          questionText = undefined;
        }
      } else {
        try {
          questionText = qpBuffer.toString("utf8");
        } catch (_) {
          questionText = undefined;
        }
      }

      // Prepare file objects with buffers for server-side OCR
      const answerFiles = [
        { name: as.name, type: as.type, data: asBuffer },
      ];

      const questionFiles = [{ name: qp.name, type: qp.type, data: qpBuffer }];

      // Attempt full vision-based extraction using Gemini Vision. Do NOT fall back to any simulator or mock data.
      try {
        const visionResult = await (await import('@/lib/server/processService')).processExamVision({
          questionPaper: { data: qpBuffer, type: qpMime || 'application/pdf' },
          answerSheet: { data: asBuffer, type: asMime || 'application/pdf' },
        });
        // Log summary of returned pages/questions for debugging
        // eslint-disable-next-line no-console
        console.log('/api/process: returning visionResult pages=', Array.isArray(visionResult.pages) ? visionResult.pages.length : 0, 'questions=', Array.isArray(visionResult.questions) ? visionResult.questions.length : 0);
        return NextResponse.json({ ok: true, result: visionResult });
      } catch (e: any) {
        // Vision processing failed — surface a clear error to the client. Do not return mock/simulated results.
        // eslint-disable-next-line no-console
        console.error('Vision processing failed:', e?.message ?? e);
        return NextResponse.json({ ok: false, error: 'Vision processing failed: ' + (e?.message ?? String(e)) }, { status: 502 });
      }
    }

    if (contentType.includes("application/json")) {
      return NextResponse.json({ error: "JSON posts are not supported for production processing" }, { status: 400 });
    }

    return NextResponse.json({ error: "Unsupported content type" }, { status: 415 });
  } catch (err: any) {
    // eslint-disable-next-line no-console
    console.error("/api/process error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  try {
    // Send a simple test prompt to Gemini and return its response.
    const prompt = "Reply with exactly: Gemini connection successful";
    const geminiOutput = await callGemini(prompt, { model: "gemini-3.6-flash" });
    return NextResponse.json({ ok: true, gemini: geminiOutput });
  } catch (err: any) {
    // If Gemini call fails, return a useful error but keep health semantics.
    // eslint-disable-next-line no-console
    console.error("/api/process GET Gemini error:", err?.message ?? err);
    return NextResponse.json({ ok: false, error: err?.message ?? String(err) }, { status: 502 });
  }
}
