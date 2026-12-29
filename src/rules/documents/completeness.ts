import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FormId } from "@/models/documents/FormId";
import type { FormValues } from "@/models/documents/FormValues";
import type { LogDetails, LogRecord, LogRow } from "@/models/documents/LogForm";
import type { Language } from "@/shared/i18n/Language";
import type { MessageKey } from "@/shared/i18n/messages/th";
import { translate } from "@/shared/i18n/translate";
import { formatDate } from "@/shared/lib/localDate";
import { isSeparator } from "./workPlan";

// Suggested student checks only. A group of alternatives needs just one value.
type Check = [label: MessageKey, ...keys: string[]];
const company: Check = ["reminder.company", "company"];
const student: Check[] = [["reminder.studentName", "student_name"], ["reminder.studentId", "student_id"], company];
const report: Check = ["reminder.reportTitle", "title_th", "title_en"];
const checks: Record<FormId, Check[]> = {
  pt01: [["reminder.company", "name_th", "name_en"], ["reminder.address", "address"], ["reminder.supervisor", "ad_name"]],
  pt03: [["reminder.studentName", "name"], ["reminder.studentId", "student_id"], company,
    ["reminder.province", "home_province"], ["reminder.emergencyName", "emg_name"], ["reminder.emergencyPhone", "emg_phone"]],
  pt04: [["reminder.studentName", "student_name"], ["reminder.company", "company_th", "company_en"],
    ["reminder.jobPosition", "job_position"], ["reminder.jobDescription", "job_description"], ["reminder.supervisor", "sup_name"]],
  pt05: [...student, ["reminder.supervisor", "supervisor_name"]],
  pt06: [...student, report, ["reminder.outline", "outline"], ["reminder.supervisor", "supervisor_name"]],
  pt07: student,
  pt08: [...student, report],
  pt09: [...student, ["reminder.reportTitle", "report_title"], ["reminder.advisor", "advisor_name"]],
};

export function formReminders(id: FormId, form: DocumentForm, values: FormValues, language: Language = "th") {
  const missing = checks[id].filter(([, ...keys]) => !keys.some(key => values[key]?.trim()))
    .map(([key]) => translate(language, key));
  if (form.workPlan) {
    const tasks = form.workPlan.filter(row => !isSeparator(row, values));
    if (!tasks.some(row => values[row.topicKey]?.trim() || values[row.startKey] || values[row.endKey])) {
      missing.push(translate(language, "reminder.taskTopic"));
    }
    tasks.forEach(({ topicKey, startKey, endKey }, index) => {
      const topic = values[topicKey]?.trim();
      const week = values[startKey] || values[endKey];
      if (topic && !week) missing.push(translate(language, "reminder.taskWeeks", { number: index + 1 }));
      if (!topic && week) missing.push(translate(language, "reminder.taskTopicNumbered", { number: index + 1 }));
    });
  }
  return missing;
}

export function logReminders(details: LogDetails, rows: LogRow[], records: LogRecord[], language: Language = "th") {
  const missing: string[] = [];
  if (!details.name.trim()) missing.push(translate(language, "reminder.studentName"));
  if (!details.studentId.trim()) missing.push(translate(language, "reminder.studentId"));
  if (!details.workplace.trim()) missing.push(translate(language, "reminder.workplace"));
  if (!details.supervisor.trim()) missing.push(translate(language, "reminder.logSupervisor"));
  const byDay = new Map(records.map(record => [record.day, record]));
  for (const row of rows) {
    const record = byDay.get(row.day);
    if (!record?.working) continue;
    if (!row.description.trim() || (record.statusOnly && row.description === record.description)) {
      missing.push(translate(language, "reminder.logDescription", { date: formatDate(row.day, language) }));
    }
    if (!row.hours.trim()) {
      missing.push(translate(language, "reminder.logHours", { date: formatDate(row.day, language) }));
    }
  }
  return missing;
}
