import type { DraftRepository } from "@/interfaces/documents/DraftRepository";
import type { FormRepository } from "@/interfaces/documents/FormRepository";
import type { Draft } from "@/models/documents/Draft";
import type { FormId } from "@/models/documents/FormId";
import { DEFAULT_INK, isInkName } from "@/rules/documents/inks";

/** Opens forms, and remembers what was typed into them. */
export function createDocumentFormService(forms: FormRepository, drafts: DraftRepository) {
  return {
    getForm: forms.getForm,
    getPageImages: forms.getPageImages,
    saveDraft: drafts.save,

    /** The saved draft, or an empty one. */
    loadDraft(id: FormId, ownerId?: string): Draft {
      const { values = {}, ink } = drafts.load(id, ownerId);
      return { values, ink: isInkName(ink) ? ink : DEFAULT_INK };
    },
  };
}
