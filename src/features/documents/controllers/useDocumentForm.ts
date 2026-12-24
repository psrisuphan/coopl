import { useEffect, useMemo, useState } from "react";
import { downloadFile } from "@/shared/lib/downloadFile";
import { defaultFileName, toPdfFileName } from "../domain/fileName";
import { defaultValues, layoutForm } from "../domain/formLayout";
import { DEFAULT_INK, isInkName, type InkName } from "../domain/inks";
import type { FormId, FormValues } from "../domain/types";
import { getDocument } from "../repositories/documentRepository";
import { loadDraft, saveDraft } from "../repositories/draftRepository";
import { getForm, getPageImages } from "../repositories/formRepository";
import { createDocument } from "../services/documentService";
import { usePictures } from "./usePictures";

export type DownloadStatus = "idle" | "working" | "failed";

/** State and actions of one fill-in document page. */
export function useDocumentForm(id: FormId) {
  const document = getDocument(id);
  const form = getForm(id);
  const [draft] = useState(() => loadDraft(id));
  const [values, setValues] = useState<FormValues>(draft.values ?? defaultValues(form));
  const [ink, setInk] = useState<InkName>(isInkName(draft.ink) ? draft.ink : DEFAULT_INK);
  const { pictures, pictureProblems, addPicture, removePicture, clearPictures } = usePictures();
  const [fileName, setFileName] = useState(() => defaultFileName(document));
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>("idle");
  const layout = useMemo(() => layoutForm(form, values, pictures), [form, values, pictures]);

  useEffect(() => saveDraft(id, { values, ink }), [id, values, ink]);

  function changeValue(key: string, value: string) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function clear() {
    setValues(defaultValues(form));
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
    setFileName,
    download,
    downloadStatus,
  };
}

/** Everything the page needs to show and edit one document. */
export type DocumentEditor = ReturnType<typeof useDocumentForm>;
