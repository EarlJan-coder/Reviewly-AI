import JSZip from "jszip";
import mammoth from "mammoth";
import pdfParse from "pdf-parse";
import { XMLParser } from "fast-xml-parser";

export type SupportedDocumentType = "PDF" | "PPTX" | "DOCX" | "TXT";

const PPTX_SLIDE_PATH = "ppt/slides";
const PPTX_NOTES_PATH = "ppt/notesSlides";

export async function extractTextFromDocumentBuffer(buffer: Buffer, fileType: SupportedDocumentType) {
  switch (fileType) {
    case "TXT":
      return buffer.toString("utf8").trim();
    case "PDF":
      return await extractTextFromPdf(buffer);
    case "DOCX":
      return await extractTextFromDocx(buffer);
    case "PPTX":
      return await extractTextFromPptx(buffer);
    default:
      throw new Error(`Unsupported file type: ${fileType}`);
  }
}

async function extractTextFromPdf(buffer: Buffer) {
  const result = await pdfParse(buffer);
  return String(result.text || "").trim();
}

async function extractTextFromDocx(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return String(result.value || "").trim();
}

async function extractTextFromPptx(buffer: Buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((path) => path.startsWith(`${PPTX_SLIDE_PATH}/slide`) && path.endsWith(".xml"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

  const slideTexts: string[] = [];

  for (const slideFileName of slideFiles) {
    const slideFile = zip.file(slideFileName);

    if (!slideFile) {
      continue;
    }

    const xml = await slideFile.async("text");
    slideTexts.push(extractTextFromXml(xml));
  }

  const notesFiles = Object.keys(zip.files)
    .filter((path) => path.startsWith(`${PPTX_NOTES_PATH}/notesSlide`) && path.endsWith(".xml"))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));

  for (const notesFileName of notesFiles) {
    const notesFile = zip.file(notesFileName);

    if (!notesFile) {
      continue;
    }

    const xml = await notesFile.async("text");
    slideTexts.push(extractTextFromXml(xml));
  }

  return slideTexts.filter(Boolean).join("\n\n").trim();
}

function extractTextFromXml(xml: string) {
  if (!xml) {
    return "";
  }

  try {
    const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "" });
    const parsed = parser.parse(xml);
    const texts: string[] = [];
    collectTexts(parsed, texts);
    return texts.join(" ").replace(/\s+/g, " ").trim();
  } catch {
    return xml.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
}

function collectTexts(node: unknown, texts: string[]) {
  if (!node || typeof node !== "object") {
    return;
  }

  if (Array.isArray(node)) {
    for (const child of node) {
      collectTexts(child, texts);
    }

    return;
  }

  for (const [key, value] of Object.entries(node)) {
    if (key.toLowerCase() === "t" || key.toLowerCase().endsWith(":t")) {
      if (typeof value === "string") {
        texts.push(value);
      } else if (Array.isArray(value)) {
        for (const item of value) {
          if (typeof item === "string") {
            texts.push(item);
          }
        }
      }
    } else if (typeof value === "object") {
      collectTexts(value, texts);
    }
  }
}
