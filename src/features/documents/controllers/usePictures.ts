import { useState } from "react";
import { loadPicture } from "@/shared/lib/loadPicture";
import type { FieldProblems, FormPictures } from "../domain/types";

function without<Value>(record: Record<string, Value>, key: string): Record<string, Value> {
  const { [key]: _removed, ...rest } = record;
  return rest;
}

/** The pictures uploaded to a form, by field key. */
export function usePictures() {
  const [pictures, setPictures] = useState<FormPictures>({});
  const [problems, setProblems] = useState<FieldProblems>({});

  async function addPicture(key: string, file: File) {
    try {
      const picture = await loadPicture(file);
      setPictures((current) => ({ ...current, [key]: picture }));
      setProblems((current) => without(current, key));
    } catch {
      setPictures((current) => without(current, key));
      setProblems((current) => ({ ...current, [key]: "unreadable-picture" }));
    }
  }

  function removePicture(key: string) {
    setPictures((current) => without(current, key));
    setProblems((current) => without(current, key));
  }

  function clearPictures() {
    setPictures({});
    setProblems({});
  }

  return { pictures, pictureProblems: problems, addPicture, removePicture, clearPictures };
}
