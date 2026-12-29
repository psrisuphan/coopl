import { useState } from "react";
import { documentCatalogService } from "@/containers/documents";
import { documentTitle } from "@/rules/documents/localize";
import { useLanguage } from "@/shared/i18n/languageContext";

/** State and content of the page with blank forms. */
export function useDownloadsController() {
  const { language } = useLanguage();
  const [openIds, setOpenIds] = useState<string[]>([]);
  const documents = documentCatalogService.listDocuments().map((document) => ({
    ...document,
    title: documentTitle(document, language),
    files: documentCatalogService.getBlankFiles(document),
    previewUrl: documentCatalogService.getBlankPdfUrl(document),
    isOpen: openIds.includes(document.id),
  }));

  return {
    documents,
    /** Show or hide the preview of a document. */
    toggle: (id: string) =>
      setOpenIds((ids) =>
        ids.includes(id) ? ids.filter((openId) => openId !== id) : [...ids, id],
      ),
  };
}
