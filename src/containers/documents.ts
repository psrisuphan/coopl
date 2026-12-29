import { supabaseDraftRepository } from "@/repositories/documents/supabaseDraftRepository";
import { createDraftSync } from "@/services/documents/draftSync";
import { submissionRepository } from "@/repositories/documents/submissionRepository";
import { supabaseSubmissionRepository } from "@/repositories/documents/supabaseSubmissionRepository";
import { createSubmissionSync } from "@/services/documents/submissionSync";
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
export { submissionRepository as submissionStore };
export const submissionSync = createSubmissionSync(supabaseSubmissionRepository, submissionRepository);

export const draftSyncFor = (user: string, id: Parameters<typeof createDraftSync>[2]) =>
  createDraftSync(supabaseDraftRepository, user, id);
