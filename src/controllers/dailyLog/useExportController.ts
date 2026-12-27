import { useState } from "react";
import { createExportHandlers } from "@/handlers/dailyLog/exportHandlers";
import type { EntryMap } from "@/models/dailyLog/Entry";
import { entriesInRange } from "@/rules/dailyLog/entries";
import { EXPORT_HEADERS, toExportRow } from "@/rules/dailyLog/exportTable";

/** State and actions of the CSV and Excel page. */
export function useExportController(entries: EntryMap) {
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
    rangeError: isBackwards ? "วันสิ้นสุดอยู่ก่อนวันเริ่มต้น ลองตรวจสอบวันที่อีกครั้ง" : undefined,
    headers: EXPORT_HEADERS,
    rows: selected.map(toExportRow),
    countText: `${selected.length.toLocaleString()} รายการ`,
    hasNoEntries: entries.size === 0,
    hasFailed,
    ...createExportHandlers({ entries: selected, start, end, setHasFailed }),
  };
}
