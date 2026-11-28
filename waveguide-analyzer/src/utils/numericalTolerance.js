/** @module utils/numericalTolerance */

export const CUTOFF_RELATIVE_TOLERANCE = 1e-9;

export function frequenciesNearlyEqual(aHz, bHz, epsilonHz = 1e-6) {
  return Math.abs(aHz - bHz) <= epsilonHz;
}
