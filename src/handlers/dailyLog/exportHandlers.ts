import type { Entry } from "@/models/dailyLog/Entry";
import { exportFileName } from "@/rules/dailyLog/exportTable";
import { createCsv, createExcel } from "@/services/dailyLog/exportService";
import type { Day } from "@/shared/lib/days";
import { downloadFile } from "@/shared/lib/downloadFile";

interface Dependencies {
  entries: Entry[];
  start: Day;
  end: Day;
  setHasFailed: (hasFailed: boolean) => void;
}

/** What the download buttons do. */
export function createExportHandlers({ entries, start, end, setHasFailed }: Dependencies) {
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
    downloadCsv: () => download(() => createCsv(entries), "csv"),
    downloadExcel: () => download(() => createExcel(entries), "xlsx"),
  };
}
