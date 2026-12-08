export type FileKind = "pdf" | "png" | "jpeg";

/** File type from its first bytes, not its name or the browser's guess. PDFs may have up to 1 KB of junk before "%PDF-". */
export async function sniffType(file: Blob): Promise<FileKind | null> {
  const b = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 && b[4] === 0x0d && b[5] === 0x0a && b[6] === 0x1a && b[7] === 0x0a) return "png";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpeg";
  if (String.fromCharCode(...b).includes("%PDF-")) return "pdf";
  return null;
}

// Runs in the browser only: the file itself never leaves the user's device.
export async function readFileText(file: File, kind: FileKind): Promise<string> {
  if (kind === "pdf") {
    const pdfjs = await import("pdfjs-dist");
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
    const doc = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
    let out = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const content = await (await doc.getPage(i)).getTextContent();
      for (const it of content.items) if ("str" in it) out += it.str + (it.hasEOL ? "\n" : " ");
      out += "\n\n";
    }
    // shortcut: scanned PDFs have no text layer and come back empty; render pages to canvas + OCR if users need it.
    return out;
  }
  const { createWorker } = await import("tesseract.js");
  // Self-hosted files (scripts/copy-ocr.mjs), no CDN, and no IndexedDB cache of anything.
  const worker = await createWorker("eng", 1, { workerPath: "/ocr/worker.min.js", corePath: "/ocr", langPath: "/ocr", workerBlobURL: false, cacheMethod: "none" });
  try {
    return (await worker.recognize(file)).data.text;
  } finally {
    await worker.terminate();
  }
}
