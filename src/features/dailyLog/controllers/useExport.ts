import { useState } from "react";
import { downloadFile } from "@/shared/lib/downloadFile";
import { entriesInRange, type Entry, type EntryMap } from "../domain/entry";
import { exportFileName } from "../domain/exportTable";
import { createCsv, createExcel } from "../services/exportService";

/** State and actions of the export page. */
export function useExport(entries: EntryMap) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const isBackwards = Boolean(start && end && start > end);
  const selected = isBackwards ? [] : entriesInRange(entries, start, end);

  async function download(create: (entries: Entry[]) => Blob | Promise<Blob>, extension: string) {
    setHasFailed(false);
    try {
      downloadFile(await create(selected), `${exportFileName(start, end)}.${extension}`);
    } catch (error) {
      console.error(error);
      setHasFailed(true);
    }
  }

  return {
    start,
    setStart,
    end,
    setEnd,
    isBackwards,
    selected,
    hasFailed,
    downloadCsv: () => download(createCsv, "csv"),
    downloadExcel: () => download(createExcel, "xlsx"),
  };
}
