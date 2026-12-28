import { bundledDocumentRepository } from "@/repositories/documents/bundledDocumentRepository";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { sessionDraftRepository } from "@/repositories/documents/sessionDraftRepository";
import { siteFileRepository } from "@/repositories/documents/siteFileRepository";
import { createDocumentCatalogService } from "@/services/documents/documentCatalogService";
import { createDocumentFormService } from "@/services/documents/documentFormService";
import { createPdfService } from "@/services/documents/pdfService";

/** The one place that decides which repository each service uses. */
export const documentCatalogService = createDocumentCatalogService(bundledDocumentRepository);
export const documentFormService = createDocumentFormService(
  bundledFormRepository,
  sessionDraftRepository,
);
export const pdfService = createPdfService(documentCatalogService, siteFileRepository);
export { submissionRepository as submissionStore } from "@/repositories/documents/submissionRepository";
