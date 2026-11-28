import { describe, expect, it } from "vitest";
import { validateWaveguideInput } from "../../src/utils/validators";

describe("waveguide input validation", () => {
  it("accepts WR-90 geometry", () => {
    expect(validateWaveguideInput(22.86, 10.16, 10, 3, 3)).toBeNull();
  });

  it("rejects a dimension condition violation", () => {
    expect(validateWaveguideInput(10, 12, 10, 1, 1)).toContain("a > b");
  });
});
