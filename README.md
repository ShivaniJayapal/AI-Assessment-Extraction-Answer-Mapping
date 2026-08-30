# VedaAI — Exam Checker (Frontend)

A pixel-matched rebuild of the VedaAI "Upload → Extract → Map → Grade" flow, built as a
**Next.js 14 (App Router) + TypeScript + Tailwind CSS** frontend.

This delivery is the **frontend/UI layer**, wired to realistic **in-memory mock data**
so every screen and interaction (upload, processing, question↔answer highlighting,
grading) can be reviewed end-to-end without any backend or API keys. The mock data
was deliberately designed to exercise every required edge case (see below).

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | Recommended by the brief, fast DX, easy to deploy to Vercel |
| Language | TypeScript | Type-safe contracts between extraction/grading data and UI |
| Styling | Tailwind CSS | Matches the exact spacing/color system from the Figma screenshots |
| Icons | lucide-react | Matches the icon set used in the reference screens |
| State | React `useState` (no external store) | Screens are simple enough; avoids overhead |
| Storage | In-memory (`lib/mockData.ts`) | No DB required per the brief |

**Not yet wired (see `lib/ai.ts` for the documented plan):** the real extraction/
grading backend. The recommended model is a multimodal LLM with a free tier —
**Google Gemini 1.5/2.0 Flash** (generous free tier, strong handwriting OCR, and
supports grounded bounding-box output) or **Claude** via the Anthropic API. `lib/ai.ts`
documents the exact prompt/pipeline plan and the JSON contract (`ExamResult` in
`lib/types.ts`) the backend should return so swapping in real inference is a
one-function change in `app/page.tsx` (`handleStart`).

## Screens

1. **Upload** (`components/UploadScreen.tsx`) — two dropzones (Question Paper /
   Answer Sheet), drag-and-drop or click-to-browse, file preview with size, and a
   "Start Mapping" CTA that's disabled until both files are present.
2. **Processing** (`components/ProcessingScreen.tsx`) — animated step list
   (uploading → extracting questions → reading handwriting → mapping → grading)
   so the teacher has visibility into a multi-stage pipeline that can take time.
3. **Review** (`components/ReviewScreen.tsx`) — the core product:
   - **Left panel**: grading summary ring + counts, and the full ordered question
     list with per-question marks, AI feedback (expandable), and status badges.
   - **Right panel**: the answer sheet image with page navigation and zoom.
     Clicking a question **highlights the exact answer region(s)** on the sheet,
     auto-jumping to the correct page. Answers spanning multiple pages draw a
     highlight on each page and show a small page-range note.
   - **Unmatched answers**: a separate section below the question list lists any
     handwriting on the sheet that couldn't be matched to a question, each
     clickable to jump to its region (shown in amber, not orange, to visually
     distinguish "unmatched" from "matched").

## Edge cases handled (in the mock data / UI logic)

- **Out-of-order answers**: `Q5` (nephron diagram) is answered on the sheet
  *before* `Q3`/`Q4` — the app still maps and highlights it correctly regardless
  of sheet position.
- **Unanswered question**: `Q4` (heart blood flow) has no answer on the sheet —
  shown with a red "Not answered" badge and a dash instead of a score.
- **Unmatched answer**: a stray note on page 1 doesn't correspond to any
  extracted question — surfaced in its own "Unmatched answers" list rather than
  silently dropped or force-matched.
- **Sub-parts as separate questions**: `Q8(a)` and `Q8(b)` are two distinct
  entries sharing display number "8", each with its own marks/feedback/region,
  per the brief's requirement.
- **Multi-page answers**: `Q3`'s answer starts at the bottom of page 1 and
  continues at the top of page 2 — both regions highlight together and the
  viewer auto-navigates to the first page containing the answer.
- **Printed order preserved**: the question list always renders in original
  paper order (1, 2, 3, 4, 5…) independent of the order answers appear on the
  sheet.

## Data contract

See `lib/types.ts`. The key shape is `ExamResult`:

```ts
ExamResult {
  questions: Question[]      // ordered as printed, sub-parts as separate entries
  pages: AnswerSheetPage[]   // one entry per answer-sheet page image
  unmapped: UnmappedAnswer[] // handwriting that matched no question
  summary: GradingSummary    // totals + overall feedback
}
```

Each `Question.regions` is a list of `{ pageIndex, box }` where `box` is a
**normalized (0–1) bounding box** relative to that page's image — this is what
`AnswerSheetViewer` uses to draw the highlight overlay, and is exactly the shape
a vision-model extraction step should return.

## Running locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

## Deploying

This is a stock Next.js app — deploy directly to **Vercel**:

```bash
npm i -g vercel
vercel
```

or connect the GitHub repo in the Vercel dashboard (framework preset:
Next.js, no environment variables required for this frontend-only preview).

## Assumptions / limitations of this delivery

- This preview ships **without a live backend** — uploading files transitions
  through the real UI flow but always resolves to the bundled mock `ExamResult`
  (`lib/mockData.ts`) so the interaction design can be judged independently of
  OCR/LLM accuracy. `lib/ai.ts` documents exactly how to replace this with a
  real `/api/process` route.
- The answer-sheet "scan" shown in the demo is a generated placeholder (SVG)
  standing in for a real photographed/scanned handwritten sheet, so the
  bounding-box coordinates in `lib/mockData.ts` are hand-authored to exactly
  match it — in production these come from the extraction model.
- Only a **single student's** answer sheet is handled per the brief ("one
  student handwritten answer sheet"); batch/multi-student grading isn't in scope.
