import { describe, expect, it } from "vitest";
import { FORM_IDS } from "@/features/documents/models/FormId";
import type { PlacedText } from "@/features/documents/models/FormLayout";
import type { FormValues } from "@/features/documents/models/FormValues";
import type { Slot } from "@/features/documents/models/Slot";
import { bundledFormRepository } from "@/features/documents/repositories/bundledFormRepository";
import { layoutForm } from "@/features/documents/rules/formLayout";
import { textWidth } from "@/features/documents/rules/textFitting";

interface Placement {
  text: string;
  fontSize: number;
  centred: boolean;
  ink: string | null;
  slot: Slot;
}

interface GoldenCase {
  name: string;
  values: FormValues;
  placements: Placement[];
  overflow: string[];
}

const goldenFiles = import.meta.glob<GoldenCase[]>("../golden/*.json", {
  eager: true,
  import: "default",
});

/** Forms that existed in the original app, with their cases. */
const goldenForms = FORM_IDS.flatMap((id) => {
  const cases = goldenFiles[`../golden/${id}.json`];
  return cases ? [{ id, cases }] : [];
});

/** Where the original app starts writing: 2 pt in, or centred in the slot. */
function expectedX({ text, fontSize, centred, slot }: Placement): number {
  if (!centred) return slot.x0 + 2;
  return (slot.x0 + slot.x1 - textWidth(text, fontSize)) / 2;
}

type ComparedText = Omit<PlacedText, "ink"> & { ink?: string | null };

/** One line per text, sorted, because drawing order does not matter. */
function describeTexts(texts: ComparedText[]): string[] {
  return texts
    .map(({ page, x, baseline, text, fontSize, ink }) =>
      [page, x.toFixed(1), baseline.toFixed(1), text, fontSize, ink ?? "document ink"].join(" | "),
    )
    .sort();
}

it("finds the golden files", () => {
  expect(goldenForms.length).toBeGreaterThan(0);
});

/**
 * The golden files are what the original Python app produced. That app is
 * retired, so edit them by hand when a form changes on purpose.
 */
describe.each(goldenForms)("$id matches the original app", ({ id, cases }) => {
  it.each(cases)("$name", ({ values, placements, overflow }) => {
    const { texts, problems } = layoutForm(bundledFormRepository.getForm(id), values);

    const expected = placements.map((placement) => ({
      ...placement,
      page: placement.slot.page,
      x: expectedX(placement),
      baseline: placement.slot.baseline - 1.5,
    }));
    expect(describeTexts(texts)).toEqual(describeTexts(expected));
    expect(Object.keys(problems).sort()).toEqual([...overflow].sort());
  });
});
