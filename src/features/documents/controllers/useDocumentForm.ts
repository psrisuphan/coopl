import { useEffect, useMemo, useState } from "react";
import { downloadFile } from "@/shared/lib/downloadFile";
import { defaultFileName, toPdfFileName } from "../domain/fileName";
import { defaultValues, layoutForm } from "../domain/formLayout";
import { DEFAULT_INK, isInkName, type InkName } from "../domain/inks";
import type { FormId, FormValues, Student } from "../domain/types";
import { getDocument } from "../repositories/documentRepository";
import { loadDraft, saveDraft } from "../repositories/draftRepository";
import { getForm, getPageImages } from "../repositories/formRepository";
import { createDocument } from "../services/documentService";
import { usePictures } from "./usePictures";

export type DownloadStatus = "idle" | "working" | "failed";

/**
 * State and actions of one fill-in document page. We keep only what the user
 * typed; the defaults fill in the rest, even when the profile arrives later.
 */
export function useDocumentForm(id: FormId, student?: Student) {
  const document = getDocument(id);
  const form = getForm(id);
  const [draft] = useState(() => loadDraft(id));
  const [typedValues, setTypedValues] = useState<FormValues>(draft.values ?? {});
  const [ink, setInk] = useState<InkName>(isInkName(draft.ink) ? draft.ink : DEFAULT_INK);
  const { pictures, pictureProblems, addPicture, removePicture, clearPictures } = usePictures();
  const [typedFileName, setTypedFileName] = useState<string | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>("idle");
  const values = useMemo(
    () => ({ ...defaultValues(form, student), ...typedValues }),
    [form, student, typedValues],
  );
  const fileName = typedFileName ?? defaultFileName(document, student);
  const layout = useMemo(() => layoutForm(form, values, pictures), [form, values, pictures]);

  useEffect(() => saveDraft(id, { values: typedValues, ink }), [id, typedValues, ink]);

  function changeValue(key: string, value: string) {
    setTypedValues((current) => ({ ...current, [key]: value }));
  }

  function clear() {
    setTypedValues({});
    clearPictures();
  }

  async function download() {
    setDownloadStatus("working");
    try {
      downloadFile(await createDocument(id, layout, ink), toPdfFileName(fileName));
      setDownloadStatus("idle");
    } catch (error) {
      console.error(error);
      setDownloadStatus("failed");
    }
  }

  return {
    document,
    form,
    pageImages: getPageImages(id),
    values,
    changeValue,
    pictures,
    addPicture,
    removePicture,
    clear,
    ink,
    setInk,
    layout,
    problems: { ...layout.problems, ...pictureProblems },
    fileName,
    setFileName: setTypedFileName,
    download,
    downloadStatus,
  };
}

/** Everything the page needs to show and edit one document. */
export type DocumentEditor = ReturnType<typeof useDocumentForm>;
