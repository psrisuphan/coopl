import type { FileRepository } from "@/interfaces/documents/FileRepository";
import type { PdfFormId } from "@/models/documents/FormId";
import type { FormLayout } from "@/models/documents/FormLayout";
import type { InkName } from "@/models/documents/InkName";
import type { DocumentCatalogService } from "./documentCatalogService";

/** Builds finished documents as PDF files, entirely in the browser. */
export function createPdfService(catalog: DocumentCatalogService, files: FileRepository) {
  return {
    async createPdf(id: PdfFormId, layout: FormLayout, ink: InkName): Promise<Blob> {
      const [template, font, { writePdf }] = await Promise.all([
        id === "pt02"
          ? files.loadLogTemplate()
          : files.load(catalog.getBlankPdfUrl(catalog.getDocument(id))),
        files.loadFormFont(),
        import("./pdfWriter"), // the PDF library is large, so load it on demand
      ]);
      const pdf = await writePdf({ template, font, layout, ink });
      return new Blob([pdf], { type: "application/pdf" });
    },
  };
}
