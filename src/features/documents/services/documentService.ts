import { layoutForm } from "../domain/formLayout";
import { INKS, type InkName } from "../domain/inks";
import type { FormId, FormValues } from "../domain/types";
import { loadFormFont } from "../repositories/fontRepository";
import { getDocument, loadBlankPdf } from "../repositories/documentRepository";
import { getForm } from "../repositories/formRepository";

/** Build the finished document as a PDF file, entirely in the browser. */
export async function createDocument(
  id: FormId,
  values: FormValues,
  ink: InkName,
): Promise<Blob> {
  const [template, font, { writePdf }] = await Promise.all([
    loadBlankPdf(getDocument(id)),
    loadFormFont(),
    import("./pdfWriter"), // the PDF library is large, so load it on demand
  ]);
  const { texts } = layoutForm(getForm(id), values);
  const pdf = await writePdf({ template, font, texts, color: INKS[ink].color });
  return new Blob([pdf], { type: "application/pdf" });
}
