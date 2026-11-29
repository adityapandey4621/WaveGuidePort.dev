/** @module utils/numericalTolerance */

export const CUTOFF_RELATIVE_TOLERANCE = 1e-9;

export function nearlyEqual(a, b, relTol = CUTOFF_RELATIVE_TOLERANCE) {
  if (a === b) return true;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  const scale = Math.max(Math.abs(a), Math.abs(b));
  return Math.abs(a - b) <= relTol * scale;
}

export function frequenciesNearlyEqual(aHz, bHz, epsilonHz = 1e-6) {
  return Math.abs(aHz - bHz) <= epsilonHz;
}
