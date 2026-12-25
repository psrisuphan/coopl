import { useState } from "react";
import { createPictureHandlers } from "@/handlers/documents/pictureHandlers";
import type { FieldProblems } from "@/models/documents/FieldProblem";
import type { FormPictures } from "@/models/documents/Picture";

/** The pictures uploaded to a form, by field key. */
export function usePicturesController() {
  const [pictures, setPictures] = useState<FormPictures>({});
  const [problems, setProblems] = useState<FieldProblems>({});

  return {
    pictures,
    problems,
    ...createPictureHandlers({ updatePictures: setPictures, updateProblems: setProblems }),
  };
}
