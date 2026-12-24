import { useState } from "react";
import { createPictureHandlers } from "../handlers/pictureHandlers";
import type { FieldProblems } from "../models/FieldProblem";
import type { FormPictures } from "../models/Picture";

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
