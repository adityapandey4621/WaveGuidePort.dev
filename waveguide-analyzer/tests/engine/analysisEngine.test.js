import { describe, expect, it } from "vitest";
import { analyzeWaveguide } from "../../src/engine/analysisEngine.js";

describe("analysisEngine end-to-end", () => {
  it("runs full analysis on WR-90 at 10 GHz", () => {
    const result = analyzeWaveguide({
      aMm: 22.86,
      bMm: 10.16,
      fGHz: 10.0,
      mMax: 3,
      nMax: 3
    });

    expect(result.valid).toBe(true);
    expect(result.error).toBeNull();
    expect(result.dominantMode.id).toBe("TE10");
    expect(result.dominantMode.isDominant).toBe(true);
    expect(result.dominantMode.fcGHz).toBeCloseTo(6.557, 2);

    // At 10 GHz, only TE10 propagates (fc ~ 6.557 GHz, next mode TE20 is ~13.11 GHz)
    expect(result.propagatingCount).toBe(1);
    expect(result.propagatingModes[0].id).toBe("TE10");

    // Top 5 modes are populated and sorted
    expect(result.topFiveModes).toHaveLength(5);
    for (let i = 0; i < result.topFiveModes.length - 1; i++) {
      expect(result.topFiveModes[i].fcHz).toBeLessThanOrEqual(result.topFiveModes[i + 1].fcHz);
    }

    // Extrema for propagating modes
    expect(result.extrema.highestVpMode.id).toBe("TE10");
    expect(result.extrema.lowestVgMode.id).toBe("TE10");

    // Fast Map index lookup
    expect(result.modeIndex.has("TE10")).toBe(true);
    expect(result.modeIndex.has("TM11")).toBe(true);
  });

  it("handles multiple propagating modes at higher frequency", () => {
    const result = analyzeWaveguide({
      aMm: 22.86,
      bMm: 10.16,
      fGHz: 17.0,
      mMax: 2,
      nMax: 2
    });

    expect(result.valid).toBe(true);
    // At 17 GHz: TE10 (6.56), TE20 (13.11), TE01 (14.75), TE11 (16.16), TM11 (16.16) propagate
    expect(result.propagatingCount).toBe(5);
    expect(result.extrema.highestVpMode).toBeDefined();
    expect(result.extrema.lowestVgMode).toBeDefined();
    // Mode closest to 17 GHz has highest vp and lowest vg (TE11/TM11 at ~16.16 GHz)
    expect(result.extrema.highestVpMode.fcGHz).toBeCloseTo(16.156, 1);
  });
});
