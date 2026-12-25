import type { FileRepository } from "@/interfaces/documents/FileRepository";
import formFontUrl from "@/shared/assets/fonts/THSarabunNew.ttf";
import { fetchBytes } from "@/shared/lib/fetchBytes";

/** Files that are published together with the site. */
export const siteFileRepository: FileRepository = {
  load: fetchBytes,
  // The stylesheet uses the same font file for the preview.
  loadFormFont: () => fetchBytes(formFontUrl),
};
