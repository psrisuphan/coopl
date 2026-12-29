import type { DocumentForm } from "@/models/documents/DocumentForm";
import type { FormId } from "@/models/documents/FormId";
import type { FormValues } from "@/models/documents/FormValues";
import type { LogDetails, LogRecord, LogRow } from "@/models/documents/LogForm";
import { formatThaiDate } from "@/shared/lib/thaiDate";
import { isSeparator } from "./workPlan";

// Suggested student checks only. A group of alternatives needs just one value.
type Check = [label: string, ...keys: string[]];
const company: Check = ["สถานประกอบการ", "company"];
const student: Check[] = [["ชื่อนิสิต", "student_name"], ["รหัสนิสิต", "student_id"], company];
const report: Check = ["ชื่อรายงาน", "title_th", "title_en"];
const checks: Record<FormId, Check[]> = {
  pt01: [["สถานประกอบการ", "name_th", "name_en"], ["ที่อยู่", "address"], ["พนักงานที่ปรึกษา", "ad_name"]],
  pt03: [["ชื่อนิสิต", "name"], ["รหัสนิสิต", "student_id"], company,
    ["จังหวัดที่พัก", "home_province"], ["ผู้ติดต่อฉุกเฉิน", "emg_name"], ["โทรศัพท์ฉุกเฉิน", "emg_phone"]],
  pt04: [["ชื่อนิสิต", "student_name"], ["สถานประกอบการ", "company_th", "company_en"],
    ["ตำแหน่งงาน", "job_position"], ["ลักษณะงาน", "job_description"], ["พนักงานที่ปรึกษา", "sup_name"]],
  pt05: [...student, ["พนักงานที่ปรึกษา", "supervisor_name"]],
  pt06: [...student, report, ["โครงร่างรายงาน", "outline"], ["พนักงานที่ปรึกษา", "supervisor_name"]],
  pt07: student,
  pt08: [...student, report],
  pt09: [...student, ["ชื่อรายงาน", "report_title"], ["อาจารย์ที่ปรึกษา", "advisor_name"]],
};

export function formReminders(id: FormId, form: DocumentForm, values: FormValues) {
  const missing = checks[id].filter(([, ...keys]) => !keys.some(key => values[key]?.trim()))
    .map(([label]) => label);
  if (form.workPlan) {
    const tasks = form.workPlan.filter(row => !isSeparator(row, values));
    if (!tasks.some(row => values[row.topicKey]?.trim() || values[row.startKey] || values[row.endKey])) missing.push("หัวข้องาน");
    tasks.forEach(({ topicKey, startKey, endKey }, index) => {
      const topic = values[topicKey]?.trim();
      const week = values[startKey] || values[endKey];
      if (topic && !week) missing.push(`สัปดาห์ของงานที่ ${index + 1}`);
      if (!topic && week) missing.push(`หัวข้องานที่ ${index + 1}`);
    });
  }
  return missing;
}

export function logReminders(details: LogDetails, rows: LogRow[], records: LogRecord[]) {
  const missing: string[] = [];
  if (!details.name.trim()) missing.push("ชื่อนิสิต");
  if (!details.studentId.trim()) missing.push("รหัสนิสิต");
  if (!details.workplace.trim()) missing.push("สถานที่ฝึกงาน");
  if (!details.supervisor.trim()) missing.push("ผู้ควบคุมการฝึกงาน");
  const byDay = new Map(records.map(record => [record.day, record]));
  for (const row of rows) {
    const record = byDay.get(row.day);
    if (!record?.working) continue;
    if (!row.description.trim() || (record.statusOnly && row.description === record.description)) {
      missing.push(`รายละเอียดงาน · ${formatThaiDate(row.day)}`);
    }
    if (!row.hours.trim()) missing.push(`เวลาเข้า–ออกงาน · ${formatThaiDate(row.day)}`);
  }
  return missing;
}
