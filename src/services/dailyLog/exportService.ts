import type { Entry, EntryStatus } from "@/models/dailyLog/Entry";
import type { WorkbookColors } from "@/models/dailyLog/WorkbookColors";
import { toCsv } from "@/rules/dailyLog/exportTable";
import { readColorToken } from "@/shared/lib/colorToken";
import { buildWorkbook } from "./workbook";

export function createCsv(entries: Entry[]): Blob {
  return new Blob([toCsv(entries)], { type: "text/csv;charset=utf-8" });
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

export async function createExcel(entries: Entry[]): Promise<Blob> {
  const { default: writeExcelFile } = await import("write-excel-file/browser");
  const { rows, sheet, defaults } = buildWorkbook(entries, workbookColors());
  return writeExcelFile(rows, sheet, defaults).toBlob();
}
