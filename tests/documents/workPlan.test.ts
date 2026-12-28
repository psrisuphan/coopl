import { expect, it } from "vitest";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { layoutForm } from "@/rules/documents/formLayout";
import { moveWorkPlanRow } from "@/rules/documents/workPlan";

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
