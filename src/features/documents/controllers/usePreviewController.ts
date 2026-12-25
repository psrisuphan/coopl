import { useEffect, useRef, useState } from "react";
import type { Field } from "@/models/documents/Field";
import { fieldPage } from "@/rules/documents/formLayout";

/** Scrolls the preview to the page that is being filled in. */
export function usePreviewController() {
  const pagesRef = useRef<HTMLDivElement>(null);
  // A new object scrolls again, even to the same page.
  const [target, setTarget] = useState({ page: 0 });

  useEffect(() => {
    const pages = pagesRef.current;
    const page = pages?.children[target.page];
    if (!pages || !page) return;
    const distance = page.getBoundingClientRect().top - pages.getBoundingClientRect().top;
    pages.scrollBy({ top: distance });
  }, [target]);

  return {
    pagesRef,
    showPageOf(field: Field) {
      const page = fieldPage(field);
      if (page !== undefined) setTarget({ page });
    },
  };
}
