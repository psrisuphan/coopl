import { logReminders } from "@/rules/documents/completeness";
import { useMemo, useState } from "react";
import { createDownloadHandler } from "@/handlers/documents/downloadHandler";
import type { ContactPicker } from "@/models/documents/ContactPicker";
import type { DownloadStatus } from "@/models/documents/DownloadStatus";
import type { LogDetails, LogRecord, LogRow } from "@/models/documents/LogForm";
import type { ContactFieldMap } from "@/models/documents/SectionContact";
import { applyContact, matchingContact } from "@/rules/documents/contactFill";
import { layoutLogForm, selectLogRows, readLogDraft } from "@/rules/documents/logForm";
import { INKS } from "@/rules/documents/inks";
import { contactOptionLabel } from "@/shared/lib/contacts";
import { useLanguage } from "@/shared/i18n/languageContext";
import { formatDateWithWeekday } from "@/shared/lib/localDate";
import type { ProfileContact } from "@/shared/models/ProfileContact";
import { useDraftController } from "./useDraftController";

const LOG_CONTACT_FIELDS: ContactFieldMap = { name: "supervisor", position: "position" };

export interface LogFormProps {
  ownerId: string;
  userId: string;
  records: LogRecord[];
  defaults: LogDetails;
  period: { start: string; end: string };
  contacts: ProfileContact[];
}

/** Edits belong to this export only. Date keys keep them attached when the range changes. */
export function useLogFormController({ records, defaults, period, ownerId, userId, contacts }: LogFormProps) {
  const { language, t } = useLanguage();
  const draft = useDraftController("pt02", ownerId, userId);
  const { values, setValues, ink, setInk } = draft;
  const start = values.start ?? period.start;
  const end = values.end ?? period.end;
  const { details, edits } = useMemo(() => readLogDraft(values, defaults, records), [values, defaults, records]);
  function edit(key: string, value: string) {
    setValues(old => ({ ...old, [key]: value }));
  }
  const [selected, setSelected] = useState("");
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState<DownloadStatus>("idle");

  const rows = useMemo(
    () => selectLogRows(records, start, end, details.hours, edits),
    [records, start, end, details.hours, edits],
  );
  const result = useMemo(() => layoutLogForm(details, rows, language), [details, rows, language]);
  const index = Math.max(0, rows.findIndex(({ day }) => day === selected));
  const current = rows[index];
  const count = result.templatePages.length;
  const visiblePage = Math.min(page, count - 1);
  const rangeError = start && end && start > end ? t("docs.log.rangeError") : undefined;
  const fileName = ["CPE-PT-02", details.studentId, rows[0]?.day, rows.at(-1)?.day]
    .filter(Boolean).join("_");
  const contactPicker: ContactPicker | undefined = contacts.length
    ? {
        label: t("docs.log.supervisorContact"),
        value: matchingContact(LOG_CONTACT_FIELDS, contacts, {
          supervisor: details.supervisor,
          position: details.position,
        })?.id ?? "",
        options: [
          { value: "", label: t("docs.form.contactPlaceholder") },
          ...contacts.map((contact) => ({
            value: contact.id,
            label: contactOptionLabel(contact),
          })),
        ],
        onChange(contactId) {
          const chosen = contacts.find((contact) => contact.id === contactId);
          if (chosen) setValues((current) => applyContact(LOG_CONTACT_FIELDS, chosen, current));
        },
      }
    : undefined;

  return {
    draft: draft.controls,
    contactPicker,
    async reset() {
      if (!await draft.clear()) return;
      setSelected("");
      setPage(0);
    },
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
    reminders: logReminders(details, rows, records, language),
    errors: result.errors,
    dayOptions: rows.map(({ day }) => ({ value: day, label: formatDateWithWeekday(day, language) })),
    changeStart(value: string) { edit("start", value); setSelected(""); setPage(0); },
    changeEnd(value: string) { edit("end", value); setSelected(""); setPage(0); },
    selectDay(day: string) {
      setSelected(day);
      setPage(result.rowPages[rows.findIndex((row) => row.day === day)] ?? 0);
    },
    detail(key: keyof LogDetails) {
      return {
        value: details[key],
        onChange(value: string) {
          if (key === "year" || key === "workplace") setPage(0);
          edit(key, value);
        },
      };
    },
    field(key: keyof Omit<LogRow, "day">) {
      return {
        value: current?.[key] ?? "",
        onChange(value: string) {
          if (!current) return;
          edit(`${current.day}:${key}`, value);
          setPage(result.rowPages[index] ?? 0);
        },
      };
    },
    download: createDownloadHandler({
      formId: "pt02", layout: result.layout, ink, fileName, setStatus,
    }),
  };
}
