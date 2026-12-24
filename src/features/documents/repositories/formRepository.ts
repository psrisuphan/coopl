import pt01 from "../data/forms/pt01/form.json";
import pt01Page1 from "../data/forms/pt01/page-1.png";
import type { DocumentForm, FormId } from "../domain/types";

interface FormFiles {
  form: DocumentForm;
  /** Picture of each blank page, in page order. */
  pageImages: string[];
}

/** To add a form: export its data, add its FormId, then list its files here. */
const FORMS: Record<FormId, FormFiles> = {
  pt01: {
    form: pt01 as DocumentForm,
    pageImages: [pt01Page1],
  },
};

export function getForm(id: FormId): DocumentForm {
  return FORMS[id].form;
}

export function getPageImages(id: FormId): string[] {
  return FORMS[id].pageImages;
}
