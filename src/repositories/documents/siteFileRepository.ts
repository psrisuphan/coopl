import type { FileRepository } from "@/interfaces/documents/FileRepository";
import logTemplate from "@/data/documents/forms/pt02/template.pdf?url";
import formFontUrl from "@/shared/assets/fonts/THSarabunNew.ttf";
import { fetchBytes } from "@/shared/lib/fetchBytes";

/** Files that are published together with the site. */
export const siteFileRepository: FileRepository = {
  load: fetchBytes,
  loadLogTemplate: () => fetchBytes(logTemplate),
  // The stylesheet uses the same font file for the preview.
  loadFormFont: () => fetchBytes(formFontUrl),
};
