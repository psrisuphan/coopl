import type { Entry } from "@/models/dailyLog/Entry";
import { entriesToCsv } from "@/rules/dailyLog/entryCsv";
import { exportFileName } from "@/rules/dailyLog/exportTable";
import { createExcel } from "@/services/dailyLog/exportService";
import type { Language } from "@/shared/i18n/Language";
import type { Day } from "@/shared/lib/days";
import { downloadFile } from "@/shared/lib/downloadFile";

interface Dependencies {
  entries: Entry[];
  start: Day;
  end: Day;
  setHasFailed: (hasFailed: boolean) => void;
  language?: Language;
}

/** What the download buttons do. */
export function createExportHandlers({ entries, start, end, setHasFailed, language = "th" }: Dependencies) {
  async function download(create: () => Blob | Promise<Blob>, extension: string) {
    setHasFailed(false);
    try {
      downloadFile(await create(), `${exportFileName(start, end)}.${extension}`);
    } catch (error) {
      console.error(error);
      setHasFailed(true);
    }
  }

  return {
    downloadCsv: () => download(() => new Blob([entriesToCsv(entries)], { type: "text/csv;charset=utf-8" }), "csv"),
    downloadExcel: () => download(() => createExcel(entries, language), "xlsx"),
  };
}
