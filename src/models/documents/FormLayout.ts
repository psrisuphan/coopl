import type { Area } from "./Area";
import type { FieldProblems } from "./FieldProblem";
import type { InkName } from "./InkName";

/** Text at its final position. */
export interface PlacedText {
  page: number;
  text: string;
  x: number;
  baseline: number;
  fontSize: number;
  /** Overrides the colour chosen for the whole document. */
  ink?: InkName;
}

/** A picture at its final position. */
export interface PlacedPicture extends Area {
  url: string;
}

/** The finished document. The preview and the PDF both draw this. */
export interface FormLayout {
  /** Source page indices for forms with a variable number of sheets. */
  templatePages?: number[];
  texts: PlacedText[];
  pictures: PlacedPicture[];
  problems: FieldProblems;
}
