// Server-side PDF -> PNG renderer using pdfjs-dist and node-canvas

export async function renderPdfToPngPages(pdfBuffer: Buffer, scale = 1.5) {
  // Dynamic import so code doesn't fail if deps are not installed in environments where PDF
  // rendering is not needed.
  // Dynamic import of pdfjs-dist package. Use the package entry so bundlers can resolve it.
  // @ts-ignore
  const pdfjs: any = await import("pdfjs-dist");
  let Canvas: any;
  try {
    // node-canvas
    Canvas = await import("canvas");
  } catch (e) {
    throw new Error("canvas package required for PDF rendering: npm install canvas");
  }

  const loadingTask = pdfjs.getDocument({ data: pdfBuffer });
  const pdf = await loadingTask.promise;
  const numPages = pdf.numPages;
  const pages: Array<{ pageIndex: number; width: number; height: number; pngBuffer: Buffer }> = [];

  for (let i = 1; i <= numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });
    const width = Math.ceil(viewport.width);
    const height = Math.ceil(viewport.height);

    const canvas = Canvas.createCanvas(width, height);
    const ctx = canvas.getContext("2d");

    // Render PDF page into canvas
    const renderContext = {
      canvasContext: ctx,
      viewport,
    };

    await page.render(renderContext).promise;

    // Convert canvas to PNG buffer
    const pngBuffer = canvas.toBuffer("image/png");
    pages.push({ pageIndex: i - 1, width, height, pngBuffer });
  }

  return pages;
}

export default { renderPdfToPngPages };
