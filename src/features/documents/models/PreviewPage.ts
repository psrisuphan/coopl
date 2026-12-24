import type { PlacedPicture } from "./FormLayout";
import type { Size } from "./Size";

/** Text on the preview, with its colour worked out. */
export interface PreviewText {
  text: string;
  x: number;
  baseline: number;
  fontSize: number;
  color: string;
}

/** One page of the live preview, drawn in PDF points. */
export interface PreviewPage {
  /** Counted from 1. */
  number: number;
  size: Size;
  image: string;
  pictures: PlacedPicture[];
  texts: PreviewText[];
}
