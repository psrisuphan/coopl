import type { Size } from "./Size";

/** An uploaded picture, ready to put on the page. */
export interface Picture extends Size {
  /** JPEG as a data URL. */
  url: string;
}

/** Uploaded pictures, by field key. */
export type FormPictures = Record<string, Picture>;
