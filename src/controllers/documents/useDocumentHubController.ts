import { documentCatalogService } from "@/containers/documents";
import type { DocumentInfo } from "@/models/documents/DocumentInfo";
import { FORM_IDS, isFormId } from "@/models/documents/FormId";
import { ROUTES } from "@/shared/config/routes";

/** Where a document is filled in. CPE-PT-02 is the daily log itself. */
function openingLink({ id }: DocumentInfo) {
  return isFormId(id)
    ? { to: ROUTES.document(id), action: "เริ่มกรอก", tone: "green" as const }
    : { to: ROUTES.dailyLog, action: "ระบบบันทึกรายวัน", tone: "blue" as const };
}

/** Content of the page that lists every form. */
export function useDocumentHubController() {
  const documents = documentCatalogService.listDocuments();
  const isDailyLogIncluded = documents.length > FORM_IDS.length;

  return {
    codeRange: `${documents[0]?.code} – ${documents.at(-1)?.code}`,
    countText: `${documents.length} แบบฟอร์ม`,
    stats: [
      { label: "แบบฟอร์ม", value: String(documents.length) },
      { label: "พร้อมใช้", value: String(FORM_IDS.length + Number(isDailyLogIncluded)) },
    ],
    documents: documents.map((document) => ({ ...document, ...openingLink(document) })),
  };
}
