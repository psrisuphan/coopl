/** One line of writing space on the page, in PDF points from the top left. */
export interface Slot {
  /** Counted from 0. */
  page: number;
  x0: number;
  x1: number;
  baseline: number;
}
