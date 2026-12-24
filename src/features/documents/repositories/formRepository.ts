import type { DocumentForm, FormId } from "../domain/types";

// Vite lists the exported files here when building.
const forms = import.meta.glob<DocumentForm>("../data/forms/*/form.json", {
  eager: true,
  import: "default",
});
const pageImages = import.meta.glob<string>("../data/forms/*/page-*.png", {
  eager: true,
  import: "default",
});

function formFolder(id: FormId): string {
  return `../data/forms/${id}`;
}

export function getForm(id: FormId): DocumentForm {
  const form = forms[`${formFolder(id)}/form.json`];
  if (!form) throw new Error(`Form ${id} has not been exported`);
  return form;
}

/** Picture of each blank page, in page order. */
export function getPageImages(id: FormId): string[] {
  return getForm(id).pages.map((_, index) => {
    const image = pageImages[`${formFolder(id)}/page-${index + 1}.png`];
    if (!image) throw new Error(`Page ${index + 1} of ${id} has not been exported`);
    return image;
  });
}
