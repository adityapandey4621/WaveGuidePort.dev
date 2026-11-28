import { describe, expect, it } from "vitest";
import { generateModes } from "../../src/engine/modeGenerator.js";

describe("modeGenerator", () => {
  it("generates correct number of TE and TM modes without TE00 or TM with index 0", () => {
    const modes = generateModes({ aMm: 22.86, bMm: 10.16, mMax: 2, nMax: 2 });
    
    // For mMax=2, nMax=2:
    // TE modes: (m,n) in [0..2]x[0..2] except (0,0) -> 3*3 - 1 = 8 modes
    // TM modes: (m,n) in [1..2]x[1..2] -> 2*2 = 4 modes
    // Total = 12 modes
    expect(modes).toHaveLength(12);

    // TE00 must NOT exist
    expect(modes.some((m) => m.type === "TE" && m.m === 0 && m.n === 0)).toBe(false);

    // TM with m=0 or n=0 must NOT exist
    expect(modes.some((m) => m.type === "TM" && (m.m === 0 || m.n === 0))).toBe(false);
  });

  it("produces unique mode identifiers", () => {
    const modes = generateModes({ aMm: 22.86, bMm: 10.16, mMax: 3, nMax: 3 });
    const ids = modes.map((m) => m.id);
    const uniqueIds = new Set(ids);
    expect(ids.length).toBe(uniqueIds.size);
  });
});
