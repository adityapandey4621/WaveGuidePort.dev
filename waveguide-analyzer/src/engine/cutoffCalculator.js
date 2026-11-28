/** @module engine/cutoffCalculator */

/**
 * @param {number} aM Inner broad dimension in meters
 * @param {number} bM Inner narrow dimension in meters
 * @param {number} m TE/TM mode index
 * @param {number} n TE/TM mode index
 * @returns {{fcHz:number,fcGHz:number,kc:number}}
 */
export function calculateCutoff(aM, bM, m, n) {
  throw new Error("Cutoff calculation is not implemented until Phase 2");
}
