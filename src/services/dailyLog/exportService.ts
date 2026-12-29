import type { Entry, EntryStatus } from "@/models/dailyLog/Entry";
import type { WorkbookColors } from "@/models/dailyLog/WorkbookColors";
import type { Language } from "@/shared/i18n/Language";
import { toCsv } from "@/rules/dailyLog/exportTable";
import { readColorToken } from "@/shared/lib/colorToken";
import { buildWorkbook } from "./workbook";

export function createCsv(entries: Entry[], language: Language = "th"): Blob {
  return new Blob([toCsv(entries, language)], { type: "text/csv;charset=utf-8" });
}

function statusColors(status: EntryStatus) {
  return { soft: readColorToken(`${status}-soft`), text: readColorToken(`${status}-text`) };
}

function workbookColors(): WorkbookColors {
  return {
    accent: readColorToken("blue"),
    onAccent: readColorToken("on-accent"),
    line: readColorToken("line"),
    status: {
      working: statusColors("working"),
      leave: statusColors("leave"),
      public_holiday: statusColors("public_holiday"),
    },
  };
}

export async function createExcel(entries: Entry[], language: Language = "th"): Promise<Blob> {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const { rows, sheet, defaults } = buildWorkbook(entries, workbookColors(), language);
  return writeExcelFile(rows, sheet, defaults).toBlob();
}
