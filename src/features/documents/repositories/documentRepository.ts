import { fetchBytes } from "@/shared/lib/fetchBytes";
import documents from "../data/documents.json";
import { blankPdf } from "../domain/fileName";
import type { DocumentInfo, FormId } from "../domain/types";

const BLANK_FOLDER = "../data/blank/";

/** Address of every blank file, by path. Vite fills this in when building. */
const blankFileUrls = import.meta.glob<string>("../data/blank/*", {
  eager: true,
  query: "?url",
  import: "default",
});

export function listDocuments(): DocumentInfo[] {
  return documents;
}

export function getDocument(id: FormId): DocumentInfo {
  const document = documents.find((candidate) => candidate.id === id);
  if (!document) throw new Error(`Document ${id} is missing from documents.json`);
  return document;
}

export function getBlankFileUrl(file: string): string {
  const url = blankFileUrls[BLANK_FOLDER + file];
  if (!url) throw new Error(`Blank file ${file} is missing`);
  return url;
}

export function loadBlankPdf(document: DocumentInfo): Promise<ArrayBuffer> {
  return fetchBytes(getBlankFileUrl(blankPdf(document)));
}
