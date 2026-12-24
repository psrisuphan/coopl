import type { Cell, Row, SheetData } from "write-excel-file/browser";
import type { Entry, EntryStatus } from "../domain/entry";
import { EXPORT_HEADERS, toExportRow } from "../domain/exportTable";

/** Colours as "#RRGGBB". */
export interface WorkbookColors {
  accent: string;
  onAccent: string;
  line: string;
  status: Record<EntryStatus, { soft: string; text: string }>;
}

const SHEET_NAME = "บันทึกของฉัน";
const FONT = "Tahoma";
const COLUMN_WIDTHS = [14, 23, 14, 18, 72];

const NOTE_CHARACTERS_PER_LINE = 65;
const LINE_HEIGHT = 14.5;
const MIN_ROW_HEIGHT = 22;
const MAX_ROW_HEIGHT = 150;

/** Excel does not size rows to wrapped text by itself, so estimate it. */
function rowHeight(note: string): number {
  const lineCount = note
    .split("\n")
    .reduce((total, line) => total + Math.max(1, Math.ceil(line.length / NOTE_CHARACTERS_PER_LINE)), 0);
  return Math.min(MAX_ROW_HEIGHT, Math.max(MIN_ROW_HEIGHT, lineCount * LINE_HEIGHT));
}

function headerRow(colors: WorkbookColors): Row {
  return EXPORT_HEADERS.map((value) => ({
    value,
    height: 28,
    align: "center",
    alignVertical: "center",
    wrap: true,
    fontWeight: "bold",
    textColor: colors.onAccent,
    backgroundColor: colors.accent,
  }));
}

function entryRow(entry: Entry, colors: WorkbookColors): Row {
  const [, thaiDate, weekday, statusLabel, note] = toExportRow(entry);
  const shared = {
    fontSize: 10,
    height: rowHeight(entry.note),
    alignVertical: "top",
    bottomBorderStyle: "thin",
    bottomBorderColor: colors.line,
  } as const;
  const { soft, text } = colors.status[entry.status];

  // "String" keeps a note such as "=1+1" as text instead of a formula.
  const cells: Cell[] = [
    { ...shared, type: Date, value: new Date(entry.day), format: "dd/mm/yyyy", align: "center" },
    { ...shared, type: String, value: thaiDate, align: "left" },
    { ...shared, type: String, value: weekday, align: "center" },
    {
      ...shared,
      type: String,
      value: statusLabel,
      align: "center",
      fontWeight: "bold",
      textColor: text,
      backgroundColor: soft,
    },
    { ...shared, type: String, value: note, align: "left", wrap: true },
  ];
  return cells;
}

/** Rows and options of the Excel file, ready for the writer. */
export function buildWorkbook(entries: Entry[], colors: WorkbookColors) {
  const rows: SheetData = [headerRow(colors), ...entries.map((entry) => entryRow(entry, colors))];
  return {
    rows,
    sheet: {
      sheet: SHEET_NAME,
      columns: COLUMN_WIDTHS.map((width) => ({ width })),
      stickyRowsCount: 1,
      showGridLines: false,
      autoFilter: {
        from: { row: 1, column: 1 },
        to: { row: rows.length, column: EXPORT_HEADERS.length },
      },
    },
    defaults: { fontFamily: FONT, fontSize: 11 },
  };
}
