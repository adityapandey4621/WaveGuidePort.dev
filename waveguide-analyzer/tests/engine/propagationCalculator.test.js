import { describe, expect, it } from "vitest";
import { calculatePropagation } from "../../src/engine/propagationCalculator.js";
import { PHYSICS_CONSTANTS } from "../../src/engine/constants.js";

describe("propagationCalculator", () => {
  const c = PHYSICS_CONSTANTS.c;
  const fcHz = 6.55714e9; // TE10 cutoff
  const aM = 0.02286;
  const kc = Math.PI / aM;

  it("computes propagating regime (f > fc)", () => {
    const fHz = 10.0e9; // 10 GHz
    const prop = calculatePropagation(fHz, fcHz, "TE", kc);

    expect(prop.status).toBe("Propagating");
    expect(prop.beta).toBeGreaterThan(0);
    expect(prop.alpha).toBe(0);
    expect(prop.vp).toBeGreaterThan(c);
    expect(prop.vg).toBeLessThan(c);

    // v_p * v_g = c^2
    expect(prop.vp * prop.vg).toBeCloseTo(c * c, -2);

    // TE wave impedance > eta0 (~376.73)
    expect(prop.zTE).toBeGreaterThan(376.73);
  });

  it("computes evanescent regime (f < fc)", () => {
    const fHz = 5.0e9; // 5 GHz (below cutoff of 6.557 GHz)
    const prop = calculatePropagation(fHz, fcHz, "TE", kc);

    expect(prop.status).toBe("Evanescent");
    expect(prop.alpha).toBeGreaterThan(0);
    expect(prop.beta).toBeNull();
    expect(prop.vp).toBeNull();
    expect(prop.vg).toBeNull();
    expect(typeof prop.zTE).toBe("string");
    expect(prop.zTE).toContain("+j");
  });

  it("computes cutoff boundary (|f - fc| ~ 0)", () => {
    const prop = calculatePropagation(fcHz, fcHz, "TE", kc);

    expect(prop.status).toBe("Cutoff");
    expect(prop.beta).toBe(0);
    expect(prop.alpha).toBe(0);
    expect(prop.vp).toBe(Infinity);
    expect(prop.vg).toBe(0);
    expect(prop.zTE).toBe(Infinity);
  });
});
