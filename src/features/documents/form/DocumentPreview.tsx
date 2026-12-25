import type { Ref } from "react";
import type { PreviewPage } from "@/models/documents/PreviewPage";
import styles from "./DocumentPreview.module.css";
import { PagePreview } from "./PagePreview";

interface DocumentPreviewProps {
  pages: PreviewPage[];
  pagesRef: Ref<HTMLDivElement>;
}

/** Every page of the document, in a box that scrolls on its own. */
export function DocumentPreview({ pages, pagesRef }: DocumentPreviewProps) {
  return (
    <div ref={pagesRef} className={styles.pages} tabIndex={0} role="group" aria-label="ตัวอย่าง">
      {pages.map((page) => (
        <figure key={page.number} className={styles.page}>
          {pages.length > 1 && (
            <figcaption>
              หน้า {page.number} / {pages.length}
            </figcaption>
          )}
          <PagePreview page={page} />
        </figure>
      ))}
    </div>
  );
}
