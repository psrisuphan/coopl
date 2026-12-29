import type { BlankFile } from "@/models/documents/BlankFile";
import type { DocumentInfo } from "@/models/documents/DocumentInfo";
import type { Student } from "@/models/documents/Student";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";

const PDF_SUFFIX = ".pdf";
const FALLBACK_NAME = "document";
const UNSAFE_CHARACTERS = /[\\/:*?"<>|\x00-\x1f]/g;
const SPACES_OR_DOTS_AT_ENDS = /^[ .]+|[ .]+$/g;

/** Suggested name, with placeholder words for what we do not know. */
export function defaultFileName(document: DocumentInfo, student?: Student, language: Language = "th"): string {
  const shortCode = document.code.replace("CPE-", "");
  const studentId = student?.studentId || translate(language, "docs.fileName.studentId");
  const name = student?.name || translate(language, "docs.fileName.name");
  return `${shortCode}_${studentId}_${name}`;
}

function fileExtension(fileName: string): string {
  return fileName.slice(fileName.lastIndexOf(".")).toLowerCase();
}

/** What to call the format of a blank file. */
export function fileFormat(fileName: string): BlankFile["format"] {
  return fileExtension(fileName) === PDF_SUFFIX ? "PDF" : "Word";
}

/** The PDF among a document's blank files. Every document has one. */
export function blankPdf(document: DocumentInfo): string {
  const pdf = document.blankFiles.find((file) => fileExtension(file) === PDF_SUFFIX);
  if (!pdf) throw new Error(`${document.code} has no blank PDF`);
  return pdf;
}

/** Name for a blank file, so it still makes sense outside this site. */
export function blankFileName(document: DocumentInfo, file: string): string {
  return `${document.code}_${document.title}${fileExtension(file)}`;
}

/** Make a typed name safe to save, always ending in ".pdf" once. */
export function toPdfFileName(name: string): string {
  const cleaned = name.replace(UNSAFE_CHARACTERS, "").replace(SPACES_OR_DOTS_AT_ENDS, "");
  const stem = cleaned.toLowerCase().endsWith(PDF_SUFFIX)
    ? cleaned.slice(0, -PDF_SUFFIX.length).replace(SPACES_OR_DOTS_AT_ENDS, "")
    : cleaned;
  return `${stem || FALLBACK_NAME}${PDF_SUFFIX}`;
}
