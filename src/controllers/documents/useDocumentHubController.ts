import { documentCatalogService } from "@/containers/documents";
import type { DocumentInfo } from "@/models/documents/DocumentInfo";
import { isFormId } from "@/models/documents/FormId";
import { ROUTES } from "@/shared/config/routes";

/** Where a document is filled in. CPE-PT-02 is the daily log itself. */
function openingLink({ id }: DocumentInfo) {
  return isFormId(id)
    ? { to: ROUTES.document(id), action: "เริ่มกรอก", tone: "green" as const }
    : { to: ROUTES.dailyLog, action: "เปิดปฏิทิน", tone: "blue" as const };
}

/** Content of the page that lists every form. */
export function useDocumentHubController() {
  const documents = documentCatalogService.listDocuments();

  return {
    documents: documents.map((document) => ({ ...document, ...openingLink(document) })),
  };
}
