import { expect, it } from "vitest";
import documentData from "@/data/documents/documents.json";
import { FORM_IDS } from "@/models/documents/FormId";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { logReminders, formReminders } from "@/rules/documents/completeness";
import { defaultFileName } from "@/rules/documents/fileName";
import { describeProblems } from "@/rules/documents/formProgress";
import { inkLabel } from "@/rules/documents/inks";
import { documentStage, documentTitle, fieldLabel, optionLabel, sectionTitle, stageLabel } from "@/rules/documents/localize";
import { layoutLogForm } from "@/rules/documents/logForm";
import { problemMessage } from "@/rules/documents/problemMessages";
import { deadlineHint, statusLabel, STAGES, submission } from "@/rules/documents/submissions";
import { insertSeparator, workPlanEditor } from "@/rules/documents/workPlan";
import { formatDate } from "@/shared/lib/localDate";

it("has English interface text for every document, section, field and choice", () => {
  for (const document of documentData) {
    expect(document.titleEn, document.id).toBeTruthy();
    expect(document.stageEn, document.id).toBeTruthy();
  }
  for (const id of FORM_IDS) {
    const form = bundledFormRepository.getForm(id);
    for (const section of form.sections) {
      expect(section.titleEn, `${id}: ${section.title}`).toBeTruthy();
      for (const field of section.fields) {
        expect(field.labelEn, `${id}: ${field.key}`).toBeTruthy();
        for (const option of field.options ?? []) {
          expect(option.labelEn, `${id}: ${field.key}=${option.value}`).toBeTruthy();
        }
      }
    }
  }
});

it("localizes catalog and form titles without changing stored Thai values", () => {
  const document = documentData[0]!;
  const form = bundledFormRepository.getForm("pt01");
  const section = form.sections[0]!;
  const field = section.fields[0]!;
  const fieldWithOptions = bundledFormRepository.getForm("pt04")
    .sections.flatMap(({ fields }) => fields).find((candidate) => candidate.options?.length)!;
  const option = fieldWithOptions.options![0]!;

  expect(documentTitle(document)).toBe(document.title);
  expect(documentTitle(document, "en")).toBe(document.titleEn);
  expect(documentStage(document, "en")).toBe(document.stageEn);
  expect(STAGES.map((stage) => stageLabel(stage, "en"))).toEqual([
    "Before internship", "Internship start", "During internship", "End of internship",
  ]);
  expect(sectionTitle(section, "en")).toBe(section.titleEn);
  expect(fieldLabel(field, "en")).toBe(field.labelEn);
  expect(optionLabel(option, "en")).toBe(option.labelEn);
  expect(optionLabel(option)).toBe(option.label);
});

it("gives English reminders, deadline hints and problem messages", () => {
  const pt01 = bundledFormRepository.getForm("pt01");
  expect(formReminders("pt01", pt01, {}, "en")).toEqual(["Company", "Address", "Job supervisor"]);
  expect(formReminders("pt01", pt01, { name_en: "Example", address: "A", ad_name: "B" })).toEqual([]);

  const form = bundledFormRepository.getForm("pt05");
  const values = { student_name: "A", student_id: "1", company: "B", supervisor_name: "C",
    separator_topic_1: "1", topic_1: "group", topic_2: "task", start_2: "0" };
  expect(formReminders("pt05", form, { ...values, start_2: "", end_3: "1" }, "en"))
    .toEqual(["Weeks for task 1", "Topic for task 2"]);

  const details = { name: "", studentId: "1", year: "", workplace: "B", supervisor: "C", position: "", hours: "" };
  const record = { day: "2027-01-01", working: true, description: "" };
  const row = { ...record, hours: "", issues: "" };
  expect(logReminders(details, [row], [record], "en")).toEqual([
    "Student name", "Work description · 1 January 2027", "Start–end time · 1 January 2027",
  ]);
  expect(formatDate(record.day, "th")).toBe("1 มกราคม 2570");

  const now = "2026-12-31";
  expect(deadlineHint(submission("signature", "2026-12-30"), now, "en")).toBe("Overdue by 1 day");
  expect(deadlineHint(submission("signature", "2026-12-29"), now, "en")).toBe("Overdue by 2 days");
  expect(deadlineHint(submission("signature", "2026-12-31"), now, "en")).toBe("Due today");
  expect(deadlineHint(submission("signature", "2027-01-01"), now, "en")).toBe("In 1 day");
  expect(deadlineHint(submission("signature", "2027-01-03"), now, "en")).toBe("In 3 days");
  expect(statusLabel("submitted", "en")).toBe("Submitted");
  expect(problemMessage("too-long", "en")).toContain("too long");
  expect(problemMessage("too-long")).toBe("ข้อความยาวเกินช่อง ลองย่อให้สั้นลง");
});

it("localizes missing-field names and work plan headings", () => {
  const pt01 = bundledFormRepository.getForm("pt01");
  const section = pt01.sections[0]!;
  const field = section.fields[0]!;
  expect(describeProblems(pt01, { [field.key]: "too-long" }, "en"))
    .toBe(`${section.titleEn} › ${field.labelEn}`);
  const keys = pt01.sections.flatMap(({ fields }) => fields.map(({ key }) => key)).slice(0, 5);
  const problems = Object.fromEntries(keys.map((key) => [key, "too-long" as const]));
  expect(describeProblems(pt01, problems, "en")).toMatch(/ and 2 more fields$/);

  const plan = bundledFormRepository.getForm("pt05");
  const moved = insertSeparator(plan.workPlan!, insertSeparator(plan.workPlan!, { topic_1: "A" }, 0), 1);
  const sections = workPlanEditor(plan, moved, 3).sections;
  expect(sections.slice(1, 4).map((item) => sectionTitle(item, "en")))
    .toEqual(["Separator line", "Separator line", "Task topic 1"]);
  expect(fieldLabel(sections[2]!.fields[0]!, "en")).toBe("Group name (optional)");
});

it("localizes file names, ink names and log form validation, while the PDF layout keeps Thai dates", () => {
  const document = documentData[0]!;
  expect(defaultFileName(document, undefined, "en")).toBe("PT-01_Student ID_Name");
  expect(defaultFileName(document)).toBe("PT-01_รหัสนิสิต_ชื่อ");
  expect(inkLabel("black", "en")).toBe("Black");
  expect(inkLabel("blue", "th")).toBe("สีน้ำเงิน");

  const details = { name: "A".repeat(200), studentId: "1", year: "2569", workplace: "B",
    supervisor: "C", position: "P", hours: "08:30-17:30" };
  const result = layoutLogForm(details, [], "en");
  expect(result.errors).toContain("Full name is too long for its field");

  const thai = layoutLogForm({ ...details, name: "สมชาย" }, [{ day: "2026-12-01", description: "งาน", hours: "09:00-17:00", issues: "" }]);
  expect(thai.errors).toEqual([]);
  expect(thai.layout.texts.map((text) => text.text)).toContain("01/12/2569");
});
