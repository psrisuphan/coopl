import type { Slot } from "./Slot";

/** One answer of a "choice" or "select" field. */
export interface FieldOption {
  value: string;
  label: string;
  labelEn?: string;
  /** Where to put an "X" when this option is chosen. */
  markSlot?: Slot;
}
