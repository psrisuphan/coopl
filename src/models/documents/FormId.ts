/** Fixed forms filled in with the general document editor. */
export const FORM_IDS = [
  "pt01",
  "pt03",
  "pt04",
  "pt05",
  "pt06",
  "pt07",
  "pt08",
  "pt09",
] as const;

export type FormId = (typeof FORM_IDS)[number];

/** PT-02 has its own editor backed by the daily log. */
export type PdfFormId = FormId | "pt02";

export function isFormId(id: unknown): id is FormId {
  return FORM_IDS.some((formId) => formId === id);
}
