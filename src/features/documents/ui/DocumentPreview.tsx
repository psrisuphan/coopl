import { useEffect, useRef } from "react";
import type { DocumentEditor } from "../controllers/useDocumentForm";
import styles from "./DocumentPreview.module.css";
import { PagePreview } from "./PagePreview";

export interface PageTarget {
  /** Counted from 0. */
  page: number;
}

interface DocumentPreviewProps {
  editor: DocumentEditor;
  /** The page to scroll to. A new object scrolls again, even to the same page. */
  target: PageTarget;
}

/** Every page of the document, in a box that scrolls on its own. */
export function DocumentPreview({ editor, target }: DocumentPreviewProps) {
  const { form, pageImages, layout, ink } = editor;
  const pagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const pages = pagesRef.current;
    const page = pages?.children[target.page];
    if (!pages || !page) return;
    const distance = page.getBoundingClientRect().top - pages.getBoundingClientRect().top;
    pages.scrollBy({ top: distance });
  }, [target]);

  return (
    <div ref={pagesRef} className={styles.pages} tabIndex={0} role="group" aria-label="ตัวอย่าง">
      {form.pages.map((size, index) => (
        <PagePreview
          key={index}
          pageIndex={index}
          size={size}
          image={pageImages[index]}
          layout={layout}
          ink={ink}
        />
      ))}
    </div>
  );
}
