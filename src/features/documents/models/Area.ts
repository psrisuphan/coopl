import type { Size } from "./Size";

/** A box on a page, in PDF points from the top left. */
export interface Area extends Size {
  /** Counted from 0. */
  page: number;
  x: number;
  y: number;
}
