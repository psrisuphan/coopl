import { expect, it } from "vitest";
import { FORM_IDS } from "@/models/documents/FormId";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { formReminders, logReminders } from "@/rules/documents/completeness";
import { formFields } from "@/rules/documents/formLayout";

it.each(FORM_IDS)("checks student fields on %s without asking for evaluator scores or signatures", id => {
  const form = bundledFormRepository.getForm(id);
  const missing = formReminders(id, form, {});
  expect(missing.length).toBeGreaterThan(0);
  expect(missing.join(" ")).not.toMatch(/ลงนาม|ลายเซ็น|คะแนน|ผู้ประเมิน/);
  const filled = Object.fromEntries(formFields(form)
    .filter(field => !/sign|score|evaluator/.test(field.key))
    .map(field => [field.key, "1"]));
  expect(formReminders(id, form, filled)).toEqual([]);
});

it("accepts either company language and notices explicit clears", () => {
  const form = bundledFormRepository.getForm("pt01");
  const values = { name_en: "Example", address: "A", ad_name: "B" };
  expect(formReminders("pt01", form, values)).toEqual([]);
  expect(formReminders("pt01", form, { ...values, address: " " })).toEqual(["ที่อยู่"]);
});

it("skips blank rows and group headings and checks incomplete PT-05 tasks", () => {
  const form = bundledFormRepository.getForm("pt05");
  const values = { student_name: "A", student_id: "1", company: "B", supervisor_name: "C",
    separator_topic_1: "1", topic_1: "group", topic_2: "task", start_2: "0" };
  expect(formReminders("pt05", form, values)).toEqual([]);
  expect(formReminders("pt05", form, { ...values, start_2: "", end_3: "1" }))
    .toEqual(["สัปดาห์ของงานที่ 1", "หัวข้องานที่ 2"]);
});

it("checks only included PT-02 workdays and respects per-day edits", () => {
  const details = { name: "A", studentId: "1", year: "", workplace: "B", supervisor: "C", position: "", hours: "" };
  const records = ["2027-01-01", "2027-01-02", "2027-01-03"]
    .map((day, i) => ({ day, working: i !== 1, description: "" }));
  const rows = records.slice(0, 2).map(row => ({ ...row, hours: "", issues: "" }));
  expect(logReminders(details, rows, records)).toEqual([
    "รายละเอียดงาน · 1 มกราคม 2570", "เวลาเข้า–ออกงาน · 1 มกราคม 2570",
  ]);
  rows[0]!.description = "Task";
  rows[0]!.hours = "09:00-17:00";
  expect(logReminders(details, rows, records)).toEqual([]);
});

it("distinguishes a status label from work details in PT-02", () => {
  const details = { name: "A", studentId: "1", year: "", workplace: "B", supervisor: "C", position: "", hours: "" };
  const record = { day: "2027-01-01", working: true, description: "ทำงาน", statusOnly: true };
  const row = { ...record, hours: "09:00-17:00", issues: "" };
  expect(logReminders(details, [row], [record])).toEqual(["รายละเอียดงาน · 1 มกราคม 2570"]);
  expect(logReminders(details, [{ ...row, description: "เขียนรายงาน" }], [record])).toEqual([]);
});
