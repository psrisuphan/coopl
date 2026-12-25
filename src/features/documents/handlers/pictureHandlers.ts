import type { FieldProblems } from "@/models/documents/FieldProblem";
import type { FormPictures } from "@/models/documents/Picture";
import { loadPicture } from "@/shared/lib/loadPicture";
import { withoutKey } from "@/shared/lib/records";
import type { Updater } from "@/shared/lib/updater";

interface Dependencies {
  updatePictures: Updater<FormPictures>;
  updateProblems: Updater<FieldProblems>;
}

/** What happens when the user adds or removes a picture. */
export function createPictureHandlers({ updatePictures, updateProblems }: Dependencies) {
  return {
    async addPicture(key: string, file: File) {
      try {
        const picture = await loadPicture(file);
        updatePictures((pictures) => ({ ...pictures, [key]: picture }));
        updateProblems((problems) => withoutKey(problems, key));
      } catch {
        updatePictures((pictures) => withoutKey(pictures, key));
        updateProblems((problems) => ({ ...problems, [key]: "unreadable-picture" }));
      }
    },

    removePicture(key: string) {
      updatePictures((pictures) => withoutKey(pictures, key));
      updateProblems((problems) => withoutKey(problems, key));
    },

    clearPictures() {
      updatePictures(() => ({}));
      updateProblems(() => ({}));
    },
  };
}
