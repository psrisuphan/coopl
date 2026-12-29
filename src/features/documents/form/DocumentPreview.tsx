import type { Ref } from "react";
import type { PreviewPage } from "@/models/documents/PreviewPage";
import { useLanguage } from "@/shared/i18n/languageContext";
import styles from "./DocumentPreview.module.css";
import { PagePreview } from "./PagePreview";

interface DocumentPreviewProps {
  pages: PreviewPage[];
  pagesRef: Ref<HTMLDivElement>;
}

/** Every page of the document, in a box that scrolls on its own. */
export function DocumentPreview({ pages, pagesRef }: DocumentPreviewProps) {
  const { t } = useLanguage();
  return (
    <div ref={pagesRef} className={styles.pages} tabIndex={0} role="group" aria-label={t("docs.form.preview")}>
      {pages.map((page) => (
        <figure key={page.number} className={styles.page}>
          {pages.length > 1 && (
            <figcaption>
              {t("docs.form.page", { page: page.number, total: pages.length })}
            </figcaption>
          )}
          <PagePreview page={page} />
        </figure>
      ))}
    </div>
  );
}
