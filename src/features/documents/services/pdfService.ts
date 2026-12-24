import type { FileRepository } from "../interfaces/FileRepository";
import type { FormId } from "../models/FormId";
import type { FormLayout } from "../models/FormLayout";
import type { InkName } from "../models/InkName";
import type { DocumentCatalogService } from "./documentCatalogService";

/** Builds finished documents as PDF files, entirely in the browser. */
export function createPdfService(catalog: DocumentCatalogService, files: FileRepository) {
  return {
    async createPdf(id: FormId, layout: FormLayout, ink: InkName): Promise<Blob> {
      const [template, font, { writePdf }] = await Promise.all([
        files.load(catalog.getBlankPdfUrl(catalog.getDocument(id))),
        files.loadFormFont(),
        import("./pdfWriter"), // the PDF library is large, so load it on demand
      ]);
      const pdf = await writePdf({ template, font, layout, ink });
      return new Blob([pdf], { type: "application/pdf" });
    },
  };
}
