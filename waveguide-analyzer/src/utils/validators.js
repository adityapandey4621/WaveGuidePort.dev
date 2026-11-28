/** @module utils/validators */

/**
 * @param {number} aMm
 * @param {number} bMm
 * @param {number} fGHz
 * @param {number} mMax
 * @param {number} nMax
 * @returns {string|null} First validation error or null
 */
export function validateWaveguideInput(aMm, bMm, fGHz, mMax, nMax) {
  if (!(aMm > bMm && bMm > 0)) return "Dimensions require a > b > 0.";
  if (!(fGHz > 0)) return "Operating frequency must be greater than zero.";
  if (![mMax, nMax].every((value) => Number.isInteger(value) && value >= 0)) return "Mode indices must be non-negative integers.";
  if (mMax + nMax < 1) return "At least one mode index must be nonzero.";
  return null;
}
