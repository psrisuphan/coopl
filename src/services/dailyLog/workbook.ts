import type { Cell, Row, SheetData } from "write-excel-file/browser";
import type { Entry } from "@/models/dailyLog/Entry";
import type { WorkbookColors } from "@/models/dailyLog/WorkbookColors";
import type { Language } from "@/shared/i18n/Language";
import { translate } from "@/shared/i18n/translate";
import { exportHeaders, toExportRow } from "@/rules/dailyLog/exportTable";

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

function headerRow(headers: string[], colors: WorkbookColors): Row {
  return headers.map((value) => ({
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

function entryRow(entry: Entry, colors: WorkbookColors, language: Language): Row {
  const [, dateText, weekday, statusLabel, note] = toExportRow(entry, language);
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
    { ...shared, type: String, value: dateText, align: "left" },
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
export function buildWorkbook(entries: Entry[], colors: WorkbookColors, language: Language = "th") {
  const headers = exportHeaders(language);
  const rows: SheetData = [
    headerRow(headers, colors),
    ...entries.map((entry) => entryRow(entry, colors, language)),
  ];
  return {
    rows,
    sheet: {
      sheet: translate(language, "log.workbook.sheet"),
      columns: COLUMN_WIDTHS.map((width) => ({ width })),
      stickyRowsCount: 1,
      showGridLines: false,
      autoFilter: {
        from: { row: 1, column: 1 },
        to: { row: rows.length, column: headers.length },
      },
    },
    defaults: { fontFamily: FONT, fontSize: 11 },
  };
}
