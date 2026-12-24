import { LEGACY_LINKS } from "@/shared/config/legacyApp";
import { ROUTES } from "@/shared/config/routes";
import { blankFileName, blankPdf, fileExtension } from "../domain/fileName";
import { isFormId, type DocumentInfo } from "../domain/types";
import { getBlankFileUrl, listDocuments } from "../repositories/documentRepository";

/** This document is the daily log itself, so it has no form to fill in. */
const DAILY_LOG_DOCUMENT_ID = "pt02";

const FORMAT_LABELS: Record<string, string> = {
  ".pdf": "PDF",
  ".doc": "Word",
  ".docx": "Word",
};

function openingLink({ id, code }: DocumentInfo): { to: string; action: string } {
  if (isFormId(id)) return { to: ROUTES.document(id), action: "เริ่มกรอก" };
  if (id === DAILY_LOG_DOCUMENT_ID) {
    return { to: LEGACY_LINKS.dailyLog, action: "เปิดบันทึกรายวันในระบบเดิม" };
  }
  return { to: LEGACY_LINKS.document(code), action: "กรอกในระบบเดิม" };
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
