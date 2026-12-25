import type { FormRepository } from "@/interfaces/documents/FormRepository";
import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FormId } from "@/models/documents/FormId";

// Vite lists the files here when building.
const forms = import.meta.glob<DocumentForm>("../../data/documents/forms/*/form.json", {
  eager: true,
  import: "default",
});
const pageImages = import.meta.glob<string>("../../data/documents/forms/*/page-*.png", {
  eager: true,
  import: "default",
});

function formFolder(id: FormId): string {
  return `../../data/documents/forms/${id}`;
}

function getForm(id: FormId): DocumentForm {
  const form = forms[`${formFolder(id)}/form.json`];
  if (!form) throw new Error(`Form ${id} has no form.json`);
  return form;
}

function getPageImages(id: FormId): string[] {
  return getForm(id).pages.map((_, index) => {
    const image = pageImages[`${formFolder(id)}/page-${index + 1}.png`];
    if (!image) throw new Error(`Page ${index + 1} of ${id} has no picture`);
    return image;
  });
}

/** Forms that are published together with the site. */
export const bundledFormRepository: FormRepository = { getForm, getPageImages };
