import type { BlankFile } from "./BlankFile";
import type { DocumentInfo } from "./DocumentInfo";

/** A document with its blank files, as listed on the downloads page. */
export interface DownloadableDocument extends DocumentInfo {
  files: BlankFile[];
  /** Address of the PDF, for viewing it on the page. */
  previewUrl: string;
  isOpen: boolean;
}
