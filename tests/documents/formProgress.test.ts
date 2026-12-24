import { expect, it } from "vitest";
import { bundledFormRepository } from "@/features/documents/repositories/bundledFormRepository";
import { countFilled, describeProblems } from "@/features/documents/rules/formProgress";

it("counts blanks that hold something, including pictures", () => {
  const form = bundledFormRepository.getForm("pt03");
  const { total } = countFilled(form, {}, {});
  const picture = { url: "", width: 1, height: 1 };

  expect(countFilled(form, { name: "ก", company: "  " }, { map_image: picture })).toEqual({
    filled: 2,
    total,
  });
});

it("does not count colours and week choices", () => {
  expect(countFilled(bundledFormRepository.getForm("pt03"), { map_ink: "blue" }, {}).filled).toBe(0);
  expect(countFilled(bundledFormRepository.getForm("pt05"), { start_1: "2" }, {}).filled).toBe(0);
});

it("names what is missing from the document, with its section", () => {
  const form = bundledFormRepository.getForm("pt01");
  const section = "ชื่อสถานประกอบการ (ที่เป็นทางการ)";

  expect(describeProblems(form, {})).toBe("");
  expect(describeProblems(form, { name_th: "too-long" })).toBe(`${section} › ภาษาไทย`);
});

it("only counts the rest when many fields are missing", () => {
  const form = bundledFormRepository.getForm("pt01");
  const keys = form.sections.flatMap(({ fields }) => fields.map(({ key }) => key)).slice(0, 5);
  const problems = Object.fromEntries(keys.map((key) => [key, "too-long" as const]));

  expect(describeProblems(form, problems)).toMatch(/ และอีก 2 ช่อง$/);
});
