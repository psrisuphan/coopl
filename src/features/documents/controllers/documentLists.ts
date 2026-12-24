import { LEGACY_LINKS } from "@/shared/config/legacyApp";
import { ROUTES } from "@/shared/config/routes";
import { blankFileName, blankPdf, fileExtension } from "../domain/fileName";
import { isFormId, type DocumentInfo } from "../domain/types";
import { getBlankFileUrl, listDocuments } from "../repositories/documentRepository";

const FORMAT_LABELS: Record<string, string> = {
  ".pdf": "PDF",
  ".doc": "Word",
  ".docx": "Word",
};

/** CPE-PT-02 has no form to fill in: it is the daily log itself. */
function openingLink({ id }: DocumentInfo): { to: string; action: string } {
  return isFormId(id)
    ? { to: ROUTES.document(id), action: "เริ่มกรอก" }
    : { to: LEGACY_LINKS.dailyLog, action: "เปิดบันทึกรายวันในระบบเดิม" };
}

/** Every document with the place where it can be filled in. */
export function listFillableDocuments() {
  return listDocuments().map((document) => ({ ...document, ...openingLink(document) }));
}

/** Every document with its blank files, ready to download. */
export function listBlankDocuments() {
  return listDocuments().map((document) => ({
    ...document,
    previewUrl: getBlankFileUrl(blankPdf(document)),
    files: document.blankFiles.map((file) => ({
      url: getBlankFileUrl(file),
      name: blankFileName(document, file),
      format: FORMAT_LABELS[fileExtension(file)] ?? fileExtension(file),
    })),
  }));
}
