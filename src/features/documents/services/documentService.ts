import type { InkName } from "../domain/inks";
import type { FormId, FormLayout } from "../domain/types";
import { getDocument, loadBlankPdf } from "../repositories/documentRepository";
import { loadFormFont } from "../repositories/fontRepository";

/** Build the finished document as a PDF file, entirely in the browser. */
export async function createDocument(
  id: FormId,
  layout: FormLayout,
  ink: InkName,
): Promise<Blob> {
  const [template, font, { writePdf }] = await Promise.all([
    loadBlankPdf(getDocument(id)),
    loadFormFont(),
    import("./pdfWriter"), // the PDF library is large, so load it on demand
  ]);
  const pdf = await writePdf({ template, font, layout, ink });
  return new Blob([pdf], { type: "application/pdf" });
}
