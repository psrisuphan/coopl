import type { DocumentRepository } from "@/interfaces/documents/DocumentRepository";
import type { BlankFile } from "@/models/documents/BlankFile";
import type { DocumentInfo } from "@/models/documents/DocumentInfo";
import type { FormId } from "@/models/documents/FormId";
import { blankFileName, blankPdf, fileFormat } from "@/rules/documents/fileName";

/** Answers questions about the official documents. */
export function createDocumentCatalogService(documents: DocumentRepository) {
  function getDocument(id: FormId): DocumentInfo {
    const document = documents.list().find((candidate) => candidate.id === id);
    if (!document) throw new Error(`Document ${id} is not in the catalog`);
    return document;
  }

  return {
    getDocument,
    listDocuments: () => documents.list(),

    /** Address of the blank PDF, for viewing or filling in. */
    getBlankPdfUrl: (document: DocumentInfo) => documents.blankFileUrl(blankPdf(document)),

    getBlankFiles: (document: DocumentInfo): BlankFile[] =>
      document.blankFiles.map((file) => ({
        url: documents.blankFileUrl(file),
        name: blankFileName(document, file),
        format: fileFormat(file),
      })),
  };
}

export type DocumentCatalogService = ReturnType<typeof createDocumentCatalogService>;
