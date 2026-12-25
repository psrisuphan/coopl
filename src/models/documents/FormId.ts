/** Forms this site can fill in. */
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

export function isFormId(id: unknown): id is FormId {
  return FORM_IDS.some((formId) => formId === id);
}
