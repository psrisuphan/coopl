import type { DraftRepository } from "@/interfaces/documents/DraftRepository";
import type { FormRepository } from "@/interfaces/documents/FormRepository";
import type { PdfFormId } from "@/models/documents/FormId";
import { DEFAULT_INK, isInkName } from "@/rules/documents/inks";

/** Opens forms, and remembers what was typed into them. */
export function createDocumentFormService(forms: FormRepository, drafts: DraftRepository) {
  return {
    getForm: forms.getForm,
    getPageImages: forms.getPageImages,
    draftKey: drafts.key,
    readDeviceDraft: drafts.readDevice,
    saveDraft: drafts.save,
    removeDraft: drafts.remove,

    /** The saved draft, or an empty one. */
    loadDraft(id: PdfFormId, ownerId?: string) {
      const { values = {}, ink, persistent = false } = drafts.load(id, ownerId);
      return { persistent, values, ink: isInkName(ink) ? ink : DEFAULT_INK };
    },
  };
}
