/** A blank form that can be downloaded. */
export interface BlankFile {
  url: string;
  /** Name to save it under. */
  name: string;
  format: "PDF" | "Word";
}
