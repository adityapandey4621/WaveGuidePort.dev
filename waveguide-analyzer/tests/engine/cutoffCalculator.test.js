import { describe, expect, it } from "vitest";
import { calculateCutoff, assignDegeneracyGroups } from "../../src/engine/cutoffCalculator.js";
import { WR90_REFERENCE } from "../fixtures/wr90Reference.js";

describe("cutoffCalculator", () => {
  it("accurately calculates WR-90 TE10 cutoff frequency", () => {
    const aM = WR90_REFERENCE.dimensionsMm.a / 1000;
    const bM = WR90_REFERENCE.dimensionsMm.b / 1000;

    const { fcGHz, kc } = calculateCutoff(aM, bM, 1, 0);

    expect(fcGHz).toBeCloseTo(WR90_REFERENCE.te10CutoffGHz, 2);
    expect(Math.abs(fcGHz - WR90_REFERENCE.te10CutoffGHz)).toBeLessThan(WR90_REFERENCE.toleranceGHz);
    expect(kc).toBeCloseTo(Math.PI / aM, 4);
  });

  it("identifies degenerate TE11 and TM11 modes", () => {
    const aM = 0.02286;
    const bM = 0.01016;

    const te11 = { id: "TE11", type: "TE", m: 1, n: 1, ...calculateCutoff(aM, bM, 1, 1) };
    const tm11 = { id: "TM11", type: "TM", m: 1, n: 1, ...calculateCutoff(aM, bM, 1, 1) };

    const grouped = assignDegeneracyGroups([te11, tm11]);

    expect(grouped[0].degeneracyGroupId).toBe(grouped[1].degeneracyGroupId);
    expect(grouped[0].isDegenerate).toBe(true);
    expect(grouped[1].isDegenerate).toBe(true);
    expect(grouped[0].degeneracyCount).toBe(2);
  });
});
