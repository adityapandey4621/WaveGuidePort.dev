import { describe, expect, it } from "vitest";
import { lowerBound, upperBound } from "../../src/algorithms/binarySearch.js";
import { findModesBelowFrequency, findModesInCutoffRange } from "../../src/algorithms/frequencyFilter.js";
import { normalizeModeLabel, buildModeIndex, findModeByLabel } from "../../src/algorithms/modeSearch.js";

describe("binarySearch and filtering algorithms", () => {
  const sortedModes = [
    { id: "TE10", fcHz: 6.55e9 },
    { id: "TE20", fcHz: 13.11e9 },
    { id: "TE01", fcHz: 14.75e9 },
    { id: "TE11", fcHz: 16.15e9 },
    { id: "TM11", fcHz: 16.15e9 },
    { id: "TE30", fcHz: 19.67e9 }
  ];

  it("correctly finds lowerBound and upperBound", () => {
    // Exactly matches 13.11e9 at index 1
    expect(lowerBound(sortedModes, 13.11e9)).toBe(1);
    expect(upperBound(sortedModes, 13.11e9)).toBe(2);

    // Duplicate 16.15e9 at indices 3 and 4
    expect(lowerBound(sortedModes, 16.15e9)).toBe(3);
    expect(upperBound(sortedModes, 16.15e9)).toBe(5);

    // Below all
    expect(lowerBound(sortedModes, 1e9)).toBe(0);
    // Above all
    expect(upperBound(sortedModes, 30e9)).toBe(6);
  });

  it("filters modes below operating frequency", () => {
    const below15 = findModesBelowFrequency(sortedModes, 15e9);
    expect(below15.map((m) => m.id)).toEqual(["TE10", "TE20", "TE01"]);
  });

  it("filters modes in inclusive cutoff frequency range", () => {
    const inRange = findModesInCutoffRange(sortedModes, 13e9, 17e9);
    expect(inRange.map((m) => m.id)).toEqual(["TE20", "TE01", "TE11", "TM11"]);
  });

  it("normalizes mode labels and finds modes in Map index", () => {
    expect(normalizeModeLabel("te 10")).toBe("TE10");
    expect(normalizeModeLabel("tm_11")).toBe("TM11");
    expect(normalizeModeLabel("TE-01")).toBe("TE01");

    const index = buildModeIndex(sortedModes);
    expect(findModeByLabel(index, "te 10")).toEqual(sortedModes[0]);
    expect(findModeByLabel(index, "tm 11")).toEqual(sortedModes[4]);
    expect(findModeByLabel(index, "TE99")).toBeNull();
  });
});
