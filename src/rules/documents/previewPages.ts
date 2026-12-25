import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FormLayout } from "@/models/documents/FormLayout";
import type { InkName } from "@/models/documents/InkName";
import type { PreviewPage } from "@/models/documents/PreviewPage";
import { INKS } from "./inks";

/** Divide a finished layout over the pages of the preview. */
export function toPreviewPages(
  form: DocumentForm,
  images: string[],
  layout: FormLayout,
  documentInk: InkName,
): PreviewPage[] {
  return form.pages.map((size, index) => ({
    number: index + 1,
    size,
    image: images[index] ?? "",
    pictures: layout.pictures.filter(({ page }) => page === index),
    texts: layout.texts
      .filter(({ page }) => page === index)
      .map(({ ink, ...text }) => ({ ...text, color: INKS[ink ?? documentInk].color })),
  }));
}
