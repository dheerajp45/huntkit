import fs from "node:fs/promises";
import mammoth from "mammoth";
import { createRequire } from "node:module";
import { extOf, readTextLimited } from "../util/fs.js";

const require = createRequire(import.meta.url);
// pdf-parse is CJS
const pdfParse = require("pdf-parse") as (
  buf: Buffer,
) => Promise<{ text: string }>;

export async function extractTextFromFile(filePath: string): Promise<string> {
  const ext = extOf(filePath);
  if (ext === ".pdf") {
    const buf = await fs.readFile(filePath);
    const parsed = await pdfParse(buf);
    return (parsed.text || "").trim();
  }
  if (ext === ".docx") {
    const result = await mammoth.extractRawText({ path: filePath });
    return (result.value || "").trim();
  }
  if (ext === ".doc") {
    // Best-effort: many .doc dumps are actually readable-ish; otherwise empty.
    try {
      return await readTextLimited(filePath);
    } catch {
      return "";
    }
  }
  if (ext === ".tex" || ext === ".latex" || ext === ".md" || ext === ".txt" || ext === ".rtf") {
    return await readTextLimited(filePath);
  }
  if ([".json", ".yml", ".yaml", ".toml", ".csv"].includes(ext)) {
    return await readTextLimited(filePath, 100_000);
  }
  return "";
}

export function isDocumentPath(filePath: string): boolean {
  return [".pdf", ".docx", ".doc", ".tex", ".latex", ".md", ".txt", ".rtf"].includes(
    extOf(filePath),
  );
}
