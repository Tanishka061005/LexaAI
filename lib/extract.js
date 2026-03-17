export async function extractText(buffer, filename) {
  const name = filename.toLowerCase();
  if (name.endsWith(".pdf")) {
    const pdfParse = (await import("pdf-parse")).default;
    const data = await pdfParse(buffer, { max: 0 });
    const text = data.text || "";
    console.log("[PDF] chars:", text.length, "pages:", data.numpages);
    if (text.trim().length > 50) return text;
    throw new Error("This PDF appears to be scanned/image-based. Please copy the text into a .txt file and upload that instead.");
  } else if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  } else {
    return buffer.toString("utf-8");
  }
}
