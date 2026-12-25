import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FormId } from "@/models/documents/FormId";

/** Where form definitions come from. */
export interface FormRepository {
  getForm(id: FormId): DocumentForm;
  /** Picture of each blank page, in page order. */
  getPageImages(id: FormId): string[];
}
