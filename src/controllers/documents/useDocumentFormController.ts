import { useEffect, useMemo, useState } from "react";
import { documentCatalogService, documentFormService } from "@/containers/documents";
import { createDownloadHandler } from "@/handlers/documents/downloadHandler";
import type { DownloadStatus } from "@/models/documents/DownloadStatus";
import type { FormId } from "@/models/documents/FormId";
import type { Student } from "@/models/documents/Student";
import { defaultFileName } from "@/rules/documents/fileName";
import { clearedValues, defaultValues, layoutForm } from "@/rules/documents/formLayout";
import { countFilled, describeProblems, groupIntoRows } from "@/rules/documents/formProgress";
import { DEFAULT_INK, isInkName } from "@/rules/documents/inks";
import { toPreviewPages } from "@/rules/documents/previewPages";
import { PROBLEM_MESSAGES } from "@/rules/documents/problemMessages";
import { workPlanEditor } from "@/rules/documents/workPlan";
import { usePicturesController } from "./usePicturesController";
import { useWorkPlanController } from "./useWorkPlanController";

/**
 * State and actions of one fill-in document page. We keep only what the user
 * typed; the defaults fill in the rest, even when the profile arrives later.
 */
export function useDocumentFormController(id: FormId, student?: Student, ownerId?: string) {
  const document = documentCatalogService.getDocument(id);
  const form = documentFormService.getForm(id);
  const [draft] = useState(() => documentFormService.loadDraft(id, ownerId));
  const [typedValues, setTypedValues] = useState(draft.values);
  const plan = form.workPlan;
  const workPlan = useWorkPlanController(plan, typedValues, setTypedValues);
  const [ink, setInk] = useState(draft.ink);
  const [typedFileName, setTypedFileName] = useState<string | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<DownloadStatus>("idle");
  const { pictures, problems: pictureProblems, ...pictureHandlers } = usePicturesController();

  const values = useMemo(
    () => ({ ...defaultValues(form, student), ...typedValues }),
    [form, student, typedValues],
  );
  const editorForm = workPlanEditor(form, values, workPlan.size);
  const layout = useMemo(() => layoutForm(form, values, pictures), [form, values, pictures]);
  const problems = { ...layout.problems, ...pictureProblems };
  const fileName = typedFileName ?? defaultFileName(document, student);

  useEffect(() => documentFormService.saveDraft(id, { values: typedValues, ink }, ownerId), [
    ownerId,
    id,
    typedValues,
    ink,
  ]);

  return {
    title: `${document.code} · ${document.title}`,
    workPlan,
    sections: editorForm.sections.map(({ title, fields }) => ({
      title, rows: groupIntoRows(fields), controls: workPlan.controls(fields[0]),
    })),

    /** What the control of one field shows. */
    valueOf: (key: string) => values[key] ?? "",
    inkOf: (key: string) => (isInkName(values[key]) ? values[key] : DEFAULT_INK),
    errorOf: (key: string) => problems[key] && PROBLEM_MESSAGES[problems[key]],
    hasPicture: (key: string) => key in pictures,

    changeValue: (key: string, value: string) =>
      setTypedValues((current) => ({ ...current, [key]: value })),
    addPicture: pictureHandlers.addPicture,
    removePicture: pictureHandlers.removePicture,
    clear() {
      setTypedValues(clearedValues(form));
      workPlan.reset();
      pictureHandlers.clearPictures();
    },
    ink,
    setInk,

    previewPages: toPreviewPages(form, documentFormService.getPageImages(id), layout, ink),
    progress: countFilled(editorForm, values, pictures),
    /** Empty when everything fits. */
    missingFields: describeProblems(editorForm, problems),

    fileName,
    setFileName: setTypedFileName,
    download: createDownloadHandler({
      formId: id,
      layout,
      ink,
      fileName,
      setStatus: setDownloadStatus,
    }),
    isDownloading: downloadStatus === "working",
    hasDownloadFailed: downloadStatus === "failed",
  };
}

/** Everything the page needs to show and edit one document. */
export type DocumentEditor = ReturnType<typeof useDocumentFormController>;
