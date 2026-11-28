/**
 * Exact SI constants and engineering presets.
 * @module engine/constants
 */

export const PHYSICS_CONSTANTS = Object.freeze({
  c: 299792458,
  mu0: 4 * Math.PI * 1e-7,
  epsilon0: 8.8541878128e-12
});

export const WR90_PRESET = Object.freeze({
  aMm: 22.86,
  bMm: 10.16,
  label: "WR-90",
  band: "X-band"
});
