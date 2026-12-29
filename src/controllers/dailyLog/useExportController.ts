import { useRef, useState } from "react";
import { createExportHandlers } from "@/handlers/dailyLog/exportHandlers";
import type { Entry, EntryMap } from "@/models/dailyLog/Entry";
import type {
  EntryCsvFileError,
  EntryImportResult,
  ParsedEntryCsv,
} from "@/models/dailyLog/EntryImport";
import {
  ENTRY_CSV_MAX_BYTES,
  parseEntryCsv,
} from "@/rules/dailyLog/entryCsv";
import { planEntryImport } from "@/rules/dailyLog/entryImport";
import { entriesInRange, statusLabel } from "@/rules/dailyLog/entries";
import { exportHeaders, toExportRow } from "@/rules/dailyLog/exportTable";
import { useLanguage } from "@/shared/i18n/languageContext";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { formatDate } from "@/shared/lib/localDate";

type ImportData = Extract<ParsedEntryCsv, { ok: true }>["data"];
type ImportError = EntryCsvFileError | "read-failed";

const ERROR_KEYS: Record<ImportError, MessageKey> = {
  empty: "log.import.error.empty",
  "invalid-header": "log.import.error.invalidHeader",
  "invalid-csv": "log.import.error.invalidCsv",
  "too-large": "log.import.error.tooLarge",
  "too-many-rows": "log.import.error.tooManyRows",
  "read-failed": "log.import.readFailed",
};

const REJECT_KEYS: Record<ImportData["rejected"][number]["reason"], MessageKey> = {
  "invalid-date": "log.import.reason.invalidDate",
  "invalid-status": "log.import.reason.invalidStatus",
  "invalid-time": "log.import.reason.invalidTime",
  "duplicate-date": "log.import.reason.duplicateDate",
  "invalid-row": "log.import.reason.invalidRow",
};

function shiftText(entry: Entry): string {
  if (entry.startTime && entry.endTime) return `${entry.startTime}–${entry.endTime}`;
  return entry.startTime ?? entry.endTime ?? "";
}

/** State and actions of the CSV, Excel and import page. */
export function useExportController(entries: EntryMap, importEntries: (entries: Entry[], overwrite: boolean) => Promise<EntryImportResult>) {
  const { language, t } = useLanguage();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const [overwrite, setOverwrite] = useState(false);
  const [importFile, setImportFile] = useState<{ name: string; data: ImportData } | null>(null);
  const [importError, setImportError] = useState<ImportError | null>(null);
  const [importBusy, setImportBusy] = useState<"reading" | "importing" | null>(null);
  const [importFailed, setImportFailed] = useState(false);
  const [importResult, setImportResult] = useState<EntryImportResult | null>(null);
  const importFileInputRef = useRef<HTMLInputElement>(null);

  const isBackwards = Boolean(start && end && start > end);
  const selected = isBackwards ? [] : entriesInRange(entries, start, end);
  const plan = importFile ? planEntryImport(importFile.data.entries, entries, overwrite) : null;
  const previewRows = importFile
    ? importFile.data.entries.map((entry) => {
        const conflict = entries.has(entry.day);
        return {
          key: entry.day,
          date: formatDate(entry.day, language),
          status: statusLabel(entry.status, language),
          note: entry.note,
          shift: shiftText(entry),
          issues: entry.issues ?? "",
          result: conflict
            ? t(overwrite ? "log.import.resultReplace" : "log.import.resultSkip")
            : t("log.import.resultNew"),
        };
      })
    : [];
  const rejectedRows = importFile
    ? importFile.data.rejected.map(({ row, reason }) => ({
        key: row,
        text: t("log.import.rejectedRow", { row, reason: t(REJECT_KEYS[reason]) }),
      }))
    : [];

  async function readImportFile(file: File) {
    setImportFailed(false);
    setImportResult(null);
    setImportFile(null);
    setImportError(null);
    setOverwrite(false);
    if (file.size > ENTRY_CSV_MAX_BYTES) {
      setImportError("too-large");
      return;
    }
    setImportBusy("reading");
    try {
      const parsed = parseEntryCsv(await file.text());
      if (!parsed.ok) {
        setImportError(parsed.error);
        return;
      }
      setImportFile({ name: file.name, data: parsed.data });
    } catch (error) {
      console.error(error);
      setImportError("read-failed");
    } finally {
      setImportBusy(null);
    }
  }

  async function importCsv() {
    if (!plan || !plan.toImport.length || importBusy) return;
    setImportBusy("importing");
    setImportFailed(false);
    setImportResult(null);
    try {
      const result = await importEntries(plan.toImport, overwrite);
      setImportResult(result);
      setImportFile(null);
      setOverwrite(false);
    } catch (error) {
      console.error(error);
      setImportFailed(true);
    } finally {
      setImportBusy(null);
    }
  }

  return {
    start,
    setStart,
    end,
    setEnd,
    rangeError: isBackwards ? t("log.export.rangeError") : undefined,
    headers: exportHeaders(language),
    rows: selected.map((entry) => toExportRow(entry, language)),
    countText: t("log.export.count", { count: selected.length.toLocaleString(language) }),
    hasNoEntries: entries.size === 0,
    hasFailed,
    importOverwrite: overwrite,
    setImportOverwrite: setOverwrite,
    importFile: importFile ? { name: importFile.name } : null,
    importError: importError ? t(ERROR_KEYS[importError]) : undefined,
    importBusy,
    importFailed,
    importResult: importResult
      ? {
          imported: importResult.imported.length,
          text: t(
            importResult.skipped
              ? "log.import.doneSkipped"
              : importResult.imported.length === 1
                ? "log.import.doneOne"
                : "log.import.done",
            { count: importResult.imported.length, skipped: importResult.skipped },
          ),
        }
      : null,
    importRows: previewRows,
    importRejected: rejectedRows,
    importCounts: importFile && plan ? {
      newCount: importFile.data.entries.length - plan.conflicts.length,
      conflictCount: plan.conflicts.length,
      invalidCount: importFile.data.rejected.length,
      toImportCount: plan.toImport.length,
      actionText: plan.toImport.length === 1
        ? t("log.import.actionOne")
        : t("log.import.action", { count: plan.toImport.length }),
    } : null,
    ...createExportHandlers({ entries: selected, start, end, setHasFailed, language }),
    chooseImportFile() {
      if (importBusy) return;
      importFileInputRef.current?.click();
    },
    importFileInputRef,
    handleImportFile() {
      const input = importFileInputRef.current;
      const file = input?.files?.[0];
      if (input) input.value = "";
      if (file) void readImportFile(file);
    },
    importCsv,
  };
}
