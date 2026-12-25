import type { EntryStatus } from "./Entry";

/** Colours of the Excel file, as "#RRGGBB". */
export interface WorkbookColors {
  accent: string;
  onAccent: string;
  line: string;
  status: Record<EntryStatus, { soft: string; text: string }>;
}
