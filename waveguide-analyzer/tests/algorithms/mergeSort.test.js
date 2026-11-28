import { describe, expect, it } from "vitest";
import { mergeSort, defaultModeComparator } from "../../src/algorithms/mergeSort.js";

describe("mergeSort", () => {
  it("sorts modes in ascending order of cutoff frequency", () => {
    const modes = [
      { id: "TE20", fcHz: 13.11e9, m: 2, n: 0, type: "TE" },
      { id: "TE10", fcHz: 6.55e9, m: 1, n: 0, type: "TE" },
      { id: "TE01", fcHz: 14.75e9, m: 0, n: 1, type: "TE" }
    ];

    const sorted = mergeSort(modes, defaultModeComparator);

    expect(sorted.map((m) => m.id)).toEqual(["TE10", "TE20", "TE01"]);
    // Original array unmodified
    expect(modes[0].id).toBe("TE20");
  });

  it("applies deterministic secondary tie-breaking", () => {
    const modes = [
      { id: "TM11", fcHz: 16.15e9, m: 1, n: 1, type: "TM" },
      { id: "TE11", fcHz: 16.15e9, m: 1, n: 1, type: "TE" }
    ];

    const sorted = mergeSort(modes, defaultModeComparator);

    // TE before TM on equal fc, m, n
    expect(sorted[0].type).toBe("TE");
    expect(sorted[1].type).toBe("TM");
  });

  it("handles edge cases (empty or single element)", () => {
    expect(mergeSort([])).toEqual([]);
    expect(mergeSort([{ id: "TE10", fcHz: 6.55e9 }])).toEqual([{ id: "TE10", fcHz: 6.55e9 }]);
  });
});
