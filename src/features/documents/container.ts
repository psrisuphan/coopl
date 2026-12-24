import { bundledDocumentRepository } from "./repositories/bundledDocumentRepository";
import { bundledFormRepository } from "./repositories/bundledFormRepository";
import { sessionDraftRepository } from "./repositories/sessionDraftRepository";
import { siteFileRepository } from "./repositories/siteFileRepository";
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
