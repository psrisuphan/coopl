import { expect, it } from "vitest";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { layoutForm } from "@/rules/documents/formLayout";
import { countFilled } from "@/rules/documents/formProgress";
import {
  deleteWorkPlanRow, freeWorkPlanRow, insertSeparator, moveWorkPlanRow, removeSeparator,
  workPlanEditor, workPlanSize,
} from "@/rules/documents/workPlan";

const form = bundledFormRepository.getForm("pt05");
const plan = form.workPlan!;

it("inserts a topic with its weeks and shifts partial and blank rows without losing fields", () => {
  const values = {
    student_name: "Student", company: "Company", supervisor_name: "Supervisor", sign_date: "2027-01-10",
    topic_1: "A", topic_2: "B", end_2: "0", start_4: "", topic_5: "E", start_5: "0", end_5: "3",
  };
  const moved = moveWorkPlanRow(plan, Object.freeze(values), 4, 1);
  expect(moved).toEqual({
    student_name: "Student", company: "Company", supervisor_name: "Supervisor", sign_date: "2027-01-10",
    topic_1: "A", topic_2: "E", start_2: "0", end_2: "3", topic_3: "B", end_3: "0", start_5: "",
  });
  expect(moveWorkPlanRow(plan, moved, 1, 4)).toEqual(values);
});

it("recalculates week marks, numbers and validation on both sides of the page break", () => {
  const values = { topic_9: "A", start_9: "0", end_9: "1", topic_10: "B", start_10: "4", end_10: "2" };
  const moved = moveWorkPlanRow(plan, values, 8, 9);
  const { texts, problems } = layoutForm(form, moved);
  expect(problems).toEqual({ start_9: "end-before-start" });
  expect(texts.filter(t => t.page === 0).map(t => t.text)).toEqual(["B"]);
  expect(texts.filter(t => t.page === 1).map(t => t.text)).toEqual(["A", "10", "X", "X"]);
  expect(moveWorkPlanRow(plan, moved, 9, 8)).toEqual(values);
});

it("moves between the first and last slots and ignores invalid or unchanged positions", () => {
  const values = { topic_1: "First", topic_12: "Last" };
  expect(moveWorkPlanRow(plan, values, 0, 11)).toEqual({ topic_11: "Last", topic_12: "First" });
  for (const index of [-1, 0, 12]) expect(moveWorkPlanRow(plan, values, 0, index)).toBe(values);
});

it("keeps blank and typed separators unnumbered while carrying tasks across the page break", () => {
  const values = { topic_9: "A", start_9: "0", topic_10: "B" };
  const inserted = insertSeparator(plan, values, 8);
  expect(inserted).toMatchObject({ topic_10: "A", start_10: "0", topic_11: "B" });
  expect(layoutForm(form, inserted).texts.filter(t => t.page === 0)).toEqual([]);
  const labeled = { ...inserted, topic_9: "Group" };
  const { texts } = layoutForm(form, labeled);
  expect(texts.filter(t => t.page === 0).map(t => t.text)).toEqual(["Group"]);
  expect(texts.filter(t => t.page === 1).map(t => t.text)).toEqual(["A", "B", "9", "X", "10"]);
  expect(removeSeparator(plan, inserted, 8)).toEqual(values);
  expect(removeSeparator(plan, labeled, 8).topic_9).toBe("Group");
});

it("moves the separator with its heading and keeps consecutive blank separators", () => {
  const one = insertSeparator(plan, { topic_1: "A" }, 0);
  const two = insertSeparator(plan, { ...one, topic_1: "Group" }, 1);
  const moved = moveWorkPlanRow(plan, two, 0, 1);
  const sections = workPlanEditor(form, moved, 3).sections;
  expect(sections.slice(1, 4).map(s => s.title)).toEqual(["บรรทัดคั่น", "บรรทัดคั่น", "หัวข้องานที่ 1"]);
  expect(sections[2]?.fields.map(f => f.key)).toEqual(["topic_2"]);
  expect(layoutForm(form, moved).texts.map(t => t.text)).toEqual(["Group", "A", "1"]);
});

it("never replaces week-only entries, existing separators or the final task to make room", () => {
  const values = insertSeparator(plan, { end_10: "0", topic_12: "Last" }, 10);
  expect(freeWorkPlanRow(plan, values, 9)).toBe(-1);
  expect(insertSeparator(plan, values, 9)).toBe(values);
  expect(insertSeparator(plan, values, 11)).toBe(values);
  expect(removeSeparator(plan, values, 11)).toBe(values);
});

it("opens one initial task and restores the full extent of sparse drafts", () => {
  expect(workPlanSize(plan, {})).toBe(1);
  expect(workPlanSize(plan, { topic_1: "A", end_10: "0" })).toBe(10);
  expect(workPlanSize(plan, insertSeparator(plan, {}, 11))).toBe(12);
});

it("removes only the selected row and keeps later weeks, separators and other sections", () => {
  const draft = insertSeparator(plan, { topic_1: "A", topic_2: "B", start_2: "0", company: "C" }, 1);
  const next = deleteWorkPlanRow(plan, draft, 0);
  expect(workPlanSize(plan, next)).toBe(2);
  expect(deleteWorkPlanRow(plan, next, 0)).toEqual({ topic_1: "B", start_1: "0", company: "C" });
});

it("counts visible tasks and named headings without treating blank separators as missing", () => {
  const values = insertSeparator(plan, { topic_1: "Task" }, 1);
  const editor = workPlanEditor(form, values, 2);
  expect(countFilled(editor, values, {})).toEqual({ filled: 1, total: 7 });
  expect(countFilled(editor, { ...values, topic_2: "Group" }, {})).toEqual({ filled: 2, total: 8 });
  expect(countFilled(workPlanEditor(form, values, 3), values, {})).toEqual({ filled: 1, total: 8 });
});
