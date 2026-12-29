import { describe, expect, it } from "vitest";
import { CAT_POP_NUMBERS } from "@/shared/components/PlannerArt/catPopNumbers";

describe("cat pop numbers", () => {
  it("bursts six 6s and seven 7s", () => {
    expect(CAT_POP_NUMBERS.filter((pop) => pop.digit === 6)).toHaveLength(6);
    expect(CAT_POP_NUMBERS.filter((pop) => pop.digit === 7)).toHaveLength(7);
  });
});
