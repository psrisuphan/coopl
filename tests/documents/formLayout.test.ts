import { describe, expect, it } from "vitest";
import form from "@/features/documents/data/forms/pt01/form.json";
import { layoutForm } from "@/features/documents/domain/formLayout";
import type { DocumentForm } from "@/features/documents/domain/types";
import goldenCases from "../golden/pt01.json";

const pt01 = form as DocumentForm;

/** The golden file is what the original Python app produces. */
describe("PT-01 matches the original app", () => {
  it.each(goldenCases)("$name", ({ values, placements, overflow }) => {
    const { texts, problems } = layoutForm(pt01, values);

    expect(texts.map(({ page, text, fontSize }) => ({ page, text, fontSize }))).toEqual(
      placements.map(({ slot, text, fontSize }) => ({ page: slot.page, text, fontSize })),
    );
    texts.forEach((text, index) => {
      const { slot } = placements[index]!;
      expect(text.x).toBeCloseTo(slot.x0 + 2);
      expect(text.baseline).toBeCloseTo(slot.baseline - 1.5);
    });
    expect(Object.keys(problems)).toEqual(overflow);
  });
});

describe("text the font cannot print", () => {
  it("is reported instead of printed as empty boxes", () => {
    const { texts, problems } = layoutForm(pt01, { name_th: "บริษัท 😀" });

    expect(texts).toEqual([]);
    expect(problems).toEqual({ name_th: "unsupported-character" });
  });

  it("ignores invisible characters pasted along with Thai text", () => {
    const { texts, problems } = layoutForm(pt01, { name_th: "บริษัท\u200Bทดสอบ" });

    expect(texts[0]?.text).toBe("บริษัททดสอบ");
    expect(problems).toEqual({});
  });
});
