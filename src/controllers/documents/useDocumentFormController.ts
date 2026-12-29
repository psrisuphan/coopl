import { formReminders } from "@/rules/documents/completeness";
import { useMemo, useState } from "react";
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
import { problemMessage } from "@/rules/documents/problemMessages";
import { documentTitle, localizeField, sectionTitle } from "@/rules/documents/localize";
import { workPlanEditor } from "@/rules/documents/workPlan";
import { useLanguage } from "@/shared/i18n/languageContext";
import { useDraftController } from "./useDraftController";
import { usePicturesController } from "./usePicturesController";
import { useWorkPlanController } from "./useWorkPlanController";

/**
 * State and actions of one fill-in document page. We keep only what the user
 * typed; the defaults fill in the rest, even when the profile arrives later.
 */
export function useDocumentFormController(id: FormId, student?: Student, ownerId?: string) {
  const { language } = useLanguage();
  const document = documentCatalogService.getDocument(id);
  const form = documentFormService.getForm(id);
  const draft = useDraftController(id, ownerId);
  const { values: typedValues, setValues: setTypedValues, ink, setInk } = draft;
  const plan = form.workPlan;
  const workPlan = useWorkPlanController(plan, typedValues, setTypedValues, draft.revision);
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
  const fileName = typedFileName ?? defaultFileName(document, student, language);
  const sections = editorForm.sections.map((section) => {
    const fields = section.fields.map((field) => localizeField(field, language));
    return {
      title: sectionTitle(section, language),
      rows: groupIntoRows(fields),
      controls: workPlan.controls(fields[0]),
    };
  });

  return {
    title: `${document.code} · ${documentTitle(document, language)}`,
    workPlan,
    sections,

    /** What the control of one field shows. */
    valueOf: (key: string) => values[key] ?? "",
    inkOf: (key: string) => (isInkName(values[key]) ? values[key] : DEFAULT_INK),
    errorOf: (key: string) => problems[key] && problemMessage(problems[key], language),
    hasPicture: (key: string) => key in pictures,

    changeValue: (key: string, value: string) =>
      setTypedValues((current) => ({ ...current, [key]: value })),
    addPicture: pictureHandlers.addPicture,
    removePicture: pictureHandlers.removePicture,
    draft: draft.controls,
    clear(blank = true) {
      if (!draft.clear(blank ? clearedValues(form) : {})) return;
      setTypedFileName(null);
      workPlan.reset();
      pictureHandlers.clearPictures();
    },
    ink,
    setInk,

    previewPages: toPreviewPages(form, documentFormService.getPageImages(id), layout, ink),
    reminders: formReminders(id, form, values, language),
    progress: countFilled(editorForm, values, pictures),
    /** Empty when everything fits. */
    missingFields: describeProblems(editorForm, problems, language),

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
