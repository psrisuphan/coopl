import { describe, expect, it } from "vitest";
import type { PlacedText } from "@/features/documents/models/FormLayout";
import type { FormValues } from "@/features/documents/models/FormValues";
import { bundledFormRepository } from "@/features/documents/repositories/bundledFormRepository";
import { defaultValues, layoutForm } from "@/features/documents/rules/formLayout";

function textsOf(texts: PlacedText[]): string[] {
  return texts.map(({ text }) => text);
}

describe("text the font cannot print", () => {
  const form = bundledFormRepository.getForm("pt01");

  it("is reported instead of printed as empty boxes", () => {
    const { texts, problems } = layoutForm(form, { name_th: "บริษัท 😀" });

    expect(texts).toEqual([]);
    expect(problems).toEqual({ name_th: "unsupported-character" });
  });

  it("ignores invisible characters pasted along with Thai text", () => {
    const { texts, problems } = layoutForm(form, { name_th: "บริษัท\u200Bทดสอบ" });

    expect(textsOf(texts)).toEqual(["บริษัททดสอบ"]);
    expect(problems).toEqual({});
  });
});

describe("PT-03 map", () => {
  const form = bundledFormRepository.getForm("pt03");
  const area = form.sections.flatMap(({ fields }) => fields).find((f) => f.imageArea)!.imageArea!;

  it.each([
    ["wide", { width: 1200, height: 300 }],
    ["tall", { width: 300, height: 1200 }],
  ])("centres a %s picture inside the frame without stretching it", (_, size) => {
    const { pictures } = layoutForm(form, {}, { map_image: { url: "", ...size } });

    const [picture] = pictures;
    expect(picture!.width / picture!.height).toBeCloseTo(size.width / size.height);
    expect(picture!.width).toBeLessThanOrEqual(area.width + 0.001);
    expect(picture!.height).toBeLessThanOrEqual(area.height + 0.001);
    expect(picture!.x + picture!.width / 2).toBeCloseTo(area.x + area.width / 2);
    expect(picture!.y + picture!.height / 2).toBeCloseTo(area.y + area.height / 2);
  });

  it("starts with the university filled in", () => {
    expect(defaultValues(form)).toEqual({ university: "เกษตรศาสตร์" });
  });

  it("fills in what the profile knows about the student", () => {
    const student = { name: "สมชาย ใจดี", studentId: "" };

    expect(defaultValues(form, student)).toEqual({
      university: "เกษตรศาสตร์",
      name: "สมชาย ใจดี",
    });
  });
});

describe("PT-05 work plan", () => {
  const marks = (values: FormValues) => textsOf(layoutForm(bundledFormRepository.getForm("pt05"), values).texts);

  it("marks every week from start to end", () => {
    expect(marks({ start_1: "2", end_1: "4" })).toEqual(["1", "X", "X", "X"]);
  });

  it("marks one week when only one end is chosen", () => {
    expect(marks({ end_2: "0" })).toEqual(["2", "X"]);
  });

  it("reports an end before the start", () => {
    const { texts, problems } = layoutForm(bundledFormRepository.getForm("pt05"), { start_1: "4", end_1: "2" });

    expect(texts).toEqual([]);
    expect(problems).toEqual({ start_1: "end-before-start" });
  });
});

describe("PT-07 staff totals", () => {
  it("rounds halves up, unlike the original app, which gave 18.62", () => {
    const scores = { score_3: "10.5", score_4: "10" };
    const rest = Object.fromEntries([5, 6, 7, 8, 9, 10].map((n) => [`score_${n}`, "9"]));

    const { texts } = layoutForm(bundledFormRepository.getForm("pt07"), { ...scores, ...rest });

    expect(textsOf(texts).slice(-2)).toEqual(["74.5", "18.63"]);
  });
});

describe("PT-08 staff total", () => {
  const scoreKeys = Array.from({ length: 14 }, (_, index) => `score_${index + 1}`);
  const allScores = (score: string) => Object.fromEntries(scoreKeys.map((key) => [key, score]));
  const texts = (values: FormValues) => textsOf(layoutForm(bundledFormRepository.getForm("pt08"), values).texts);

  it("adds up scores typed with Thai digits", () => {
    expect(texts(allScores("๔.๕"))).toContain("63");
  });

  it("stays empty until every score is a number", () => {
    expect(texts({ ...allScores("5"), score_3: "-" })).not.toContain("65");
  });
});
