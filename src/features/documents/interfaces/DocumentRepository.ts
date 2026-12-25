import type { DocumentInfo } from "@/models/documents/DocumentInfo";

/** Where the list of documents and their blank files come from. */
export interface DocumentRepository {
  list(): DocumentInfo[];
  blankFileUrl(fileName: string): string;
}
