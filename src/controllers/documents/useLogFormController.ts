import { useMemo, useState } from "react";
import { createDownloadHandler } from "@/handlers/documents/downloadHandler";
import type { DownloadStatus } from "@/models/documents/DownloadStatus";
import type { InkName } from "@/models/documents/InkName";
import type { LogDetails, LogEdits, LogRecord, LogRow } from "@/models/documents/LogForm";
import { layoutLogForm, selectLogRows } from "@/rules/documents/logForm";
import { DEFAULT_INK, INKS } from "@/rules/documents/inks";
import { formatThaiDateWithWeekday } from "@/shared/lib/thaiDate";

export interface LogFormProps {
  records: LogRecord[];
  defaults: LogDetails;
  period: { start: string; end: string };
}

/** Edits belong to this export only. Date keys keep them attached when the range changes. */
export function useLogFormController({ records, defaults, period }: LogFormProps) {
  // Follow changes in profile dates until the student edits that bound for this export.
  const [startOverride, setStart] = useState<string>();
  const [endOverride, setEnd] = useState<string>();
  const start = startOverride ?? period.start;
  const end = endOverride ?? period.end;
  const [overrides, setOverrides] = useState<Partial<LogDetails>>({});
  const details = useMemo(() => ({ ...defaults, ...overrides }), [defaults, overrides]);
  const [edits, setEdits] = useState<LogEdits>({});
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
  const [ink, setInk] = useState<InkName>(DEFAULT_INK);
  const [status, setStatus] = useState<DownloadStatus>("idle");

  const rows = useMemo(
    () => selectLogRows(records, start, end, details.hours, edits),
    [records, start, end, details.hours, edits],
  );
  const result = useMemo(() => layoutLogForm(details, rows), [details, rows]);
  const index = Math.max(0, rows.findIndex(({ day }) => day === selected));
  const current = rows[index];
  const count = result.templatePages.length;
  const visiblePage = Math.min(page, count - 1);
  const rangeError = start && end && start > end ? "วันสิ้นสุดอยู่ก่อนวันเริ่มต้น" : undefined;
  const fileName = ["CPE-PT-02", details.studentId, rows[0]?.day, rows.at(-1)?.day]
    .filter(Boolean).join("_");

  return {
    start, end, rangeError, current, ink, setInk, status, count, setPage,
    page: visiblePage,
    preview: {
      number: visiblePage + 1,
      size: { width: 595.304, height: 841.89 },
      pictures: [],
      texts: result.layout.texts
        .filter((text) => text.page === visiblePage)
        .map((text) => ({ ...text, color: INKS[ink].color })),
    },
    errors: result.errors,
    dayOptions: rows.map(({ day }) => ({ value: day, label: formatThaiDateWithWeekday(day) })),
    changeStart(value: string) { setStart(value); setSelected(""); setPage(0); },
    changeEnd(value: string) { setEnd(value); setSelected(""); setPage(0); },
    selectDay(day: string) {
      setSelected(day);
      setPage(result.rowPages[rows.findIndex((row) => row.day === day)] ?? 0);
    },
    detail(key: keyof LogDetails) {
      return {
        value: details[key],
        onChange(value: string) {
          if (key === "year" || key === "workplace") setPage(0);
          setOverrides((old) => ({ ...old, [key]: value }));
        },
      };
    },
    field(key: keyof Omit<LogRow, "day">) {
      return {
        value: current?.[key] ?? "",
        onChange(value: string) {
          if (!current) return;
          setEdits((old) => ({
            ...old, [current.day]: { ...old[current.day], [key]: value },
          }));
          setPage(result.rowPages[index] ?? 0);
        },
      };
    },
    download: createDownloadHandler({
      formId: "pt02", layout: result.layout, ink, fileName, setStatus,
    }),
  };
}
