import { validateDocument } from "./workly";
export async function extractDocument(file: File) {
  validateDocument(file.name, file.size);
  if (file.name.toLowerCase().endsWith(".txt")) return file.text();
  const bytes = await file.arrayBuffer();
  if (file.name.toLowerCase().endsWith(".docx")) {
    const mammoth = await import("mammoth/mammoth.browser");
    return (await mammoth.extractRawText({ arrayBuffer: bytes })).value;
  }
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url,
  ).href;
  const pdf = await pdfjs.getDocument({ data: bytes }).promise;
  let text = "";
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    text += content.items.map((item) => ("str" in item ? item.str : "")).join(" ") + "\n";
  }
  await pdf.destroy();
  if (!text.trim())
    throw new Error(
      "This PDF has no readable text. Please use a text-based PDF or paste its contents.",
    );
  return text;
}
