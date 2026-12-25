import { bundledDocumentRepository } from "@/repositories/documents/bundledDocumentRepository";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { sessionDraftRepository } from "@/repositories/documents/sessionDraftRepository";
import { siteFileRepository } from "@/repositories/documents/siteFileRepository";
import { createDocumentCatalogService } from "./services/documentCatalogService";
import { createDocumentFormService } from "./services/documentFormService";
import { createPdfService } from "./services/pdfService";

/** The one place that decides which repository each service uses. */
export const documentCatalogService = createDocumentCatalogService(bundledDocumentRepository);
export const documentFormService = createDocumentFormService(
  bundledFormRepository,
  sessionDraftRepository,
);
export const pdfService = createPdfService(documentCatalogService, siteFileRepository);
