import { describe, expect, it } from "vitest";
import { FORM_IDS } from "@/models/documents/FormId";
import type { PlacedText } from "@/models/documents/FormLayout";
import type { FormValues } from "@/models/documents/FormValues";
import { bundledFormRepository } from "@/repositories/documents/bundledFormRepository";
import { defaultValues, layoutForm } from "@/rules/documents/formLayout";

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

  it("starts empty when nobody is signed in", () => {
    expect(defaultValues(form)).toEqual({});
  });

  it("fills in what the profile knows about the student", () => {
    const student = { name: "สมชาย ใจดี", studentId: "" };

    expect(defaultValues(form, student)).toEqual({ name: "สมชาย ใจดี" });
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

describe("multiline fields", () => {
  const pt06 = bundledFormRepository.getForm("pt06");
  const outline = pt06.sections.flatMap(({ fields }) => fields).find((f) => f.key === "outline")!;
  const baselines = outline.slots.map((slot) => slot.baseline - 1.5);
  const outlineTexts = (value: string) => layoutForm(pt06, { outline: value });

  it("keeps empty lines in the same slot order as the input box", () => {
    const { texts, problems } = outlineTexts("บรรทัด 1\n\nบรรทัด 3");

    expect(texts).toEqual([
      { page: 1, x: 102.8, baseline: baselines[0], fontSize: 16, text: "บรรทัด 1" },
      { page: 1, x: 102.8, baseline: baselines[2], fontSize: 16, text: "บรรทัด 3" },
    ]);
    expect(problems).toEqual({});
  });

  it("keeps one slot per empty line and handles CRLF and stray spaces", () => {
    const { texts, problems } = outlineTexts("  ก  \r\n\r\n\r\n  ข  ");

    expect(texts).toEqual([
      { page: 1, x: 102.8, baseline: baselines[0], fontSize: 16, text: "ก" },
      { page: 1, x: 102.8, baseline: baselines[3], fontSize: 16, text: "ข" },
    ]);
    expect(problems).toEqual({});
  });

  it("wraps long lines first, then honours the following line break", () => {
    const longLine = "รายละเอียดงานที่ปฏิบัติ ".repeat(6);
    const { texts, problems } = outlineTexts(`${longLine}\nสรุป`);

    expect(texts.map(({ baseline }) => baseline)).toEqual([
      baselines[0],
      baselines[1],
      baselines[2],
    ]);
    expect(texts.at(-1)!.text).toBe("สรุป");
    expect(problems).toEqual({});
  });

  it("reports too-long when line breaks and empty lines run out of slots", () => {
    const { texts, problems } = outlineTexts("ก".repeat(outline.slots.length + 1).split("").join("\n"));

    expect(texts).toEqual([]);
    expect(problems).toEqual({ outline: "too-long" });
  });

  it("still collapses line breaks in single-line fields", () => {
    const { texts, problems } = layoutForm(pt06, { title_th: "  บริษัท   ทดสอบ\n จำกัด " });

    expect(texts).toEqual([
      { page: 0, x: 141.8, baseline: 660.5, fontSize: 16, text: "บริษัท ทดสอบ จำกัด" },
    ]);
    expect(problems).toEqual({});
  });

  it("reports unsupported characters across lines", () => {
    const { texts, problems } = outlineTexts("บรรทัด 1\n😀\nบรรทัด 3");

    expect(texts).toEqual([]);
    expect(problems).toEqual({ outline: "unsupported-character" });
  });

  it("keeps empty lines in every form's multiline text box", () => {
    const boxes = FORM_IDS.flatMap((id) => {
      const form = bundledFormRepository.getForm(id);
      return form.sections.flatMap((section) =>
        section.fields.filter((field) => field.kind === "textarea").map((field) => ({ id, field })),
      );
    });
    expect(boxes.map(({ id, field }) => `${id}.${field.key}`)).toEqual([
      "pt04.job_description",
      "pt06.outline",
      "pt07.comments",
      "pt08.comments",
    ]);

    for (const { id, field } of boxes) {
      const form = bundledFormRepository.getForm(id);
      const { texts, problems } = layoutForm(form, { [field.key]: "บรรทัด 1\n\nบรรทัด 3" });
      const slot = (index: number) => field.slots[index]!;

      expect(texts, `${id}.${field.key}`).toEqual([
        {
          page: slot(0).page,
          x: slot(0).x0 + 2,
          baseline: slot(0).baseline - 1.5,
          fontSize: 16,
          text: "บรรทัด 1",
        },
        {
          page: slot(2).page,
          x: slot(2).x0 + 2,
          baseline: slot(2).baseline - 1.5,
          fontSize: 16,
          text: "บรรทัด 3",
        },
      ]);
      expect(problems, `${id}.${field.key}`).toEqual({});
    }
  });
});
