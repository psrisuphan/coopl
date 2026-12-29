import type { Entry } from "./Entry";

/** Why one row of an imported CSV was left out. */
export type ImportRejectReason =
  | "invalid-date"
  | "invalid-status"
  | "invalid-time"
  | "duplicate-date"
  | "invalid-row";

export interface ImportRejectedRow {
  /** 1-based row number in the file; the header is row 1. */
  row: number;
  reason: ImportRejectReason;
}

export interface EntryCsvData {
  /** Valid entries in file order. Later duplicates are rejected. */
  entries: Entry[];
  rejected: ImportRejectedRow[];
  /** Number of data rows before validation. */
  rowCount: number;
}

export type EntryCsvFileError =
  | "empty"
  | "invalid-header"
  | "invalid-csv"
  | "too-large"
  | "too-many-rows";

export type ParsedEntryCsv =
  | { ok: true; data: EntryCsvData }
  | { ok: false; error: EntryCsvFileError };

export interface EntryImportPlan {
  /** Entries to write with the chosen conflict setting. */
  toImport: Entry[];
  /** Valid rows whose date already has an entry in the current log. */
  conflicts: Entry[];
}

export interface EntryImportResult {
  /** Entries added or replaced by this import. */
  imported: Entry[];
  /** Valid rows left alone because their date was already recorded. */
  skipped: number;
}
