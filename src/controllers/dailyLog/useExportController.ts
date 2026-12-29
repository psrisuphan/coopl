import { useState } from "react";
import { createExportHandlers } from "@/handlers/dailyLog/exportHandlers";
import type { EntryMap } from "@/models/dailyLog/Entry";
import { entriesInRange } from "@/rules/dailyLog/entries";
import { exportHeaders, toExportRow } from "@/rules/dailyLog/exportTable";
import { useLanguage } from "@/shared/i18n/languageContext";

/** State and actions of the CSV and Excel page. */
export function useExportController(entries: EntryMap) {
  const { language, t } = useLanguage();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [hasFailed, setHasFailed] = useState(false);
  const isBackwards = Boolean(start && end && start > end);
  const selected = isBackwards ? [] : entriesInRange(entries, start, end);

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
    ...createExportHandlers({ entries: selected, start, end, setHasFailed, language }),
  };
}
