import { PHYSICS_CONSTANTS } from "./constants.js";
import { CUTOFF_RELATIVE_TOLERANCE, frequenciesNearlyEqual } from "../utils/numericalTolerance.js";

/** @module engine/cutoffCalculator */

/**
 * Calculates cutoff frequency and transverse wavenumber for a given mode.
 *
 * Formulas:
 * kc = sqrt((m * pi / a)^2 + (n * pi / b)^2)
 * fc = (c / 2) * sqrt((m / a)^2 + (n / b)^2) = (c * kc) / (2 * pi)
 *
 * @param {number} aM Inner broad dimension in meters
 * @param {number} bM Inner narrow dimension in meters
 * @param {number} m TE/TM mode index
 * @param {number} n TE/TM mode index
 * @returns {{fcHz:number, fcGHz:number, kc:number}}
 */
export function calculateCutoff(aM, bM, m, n) {
  const { c } = PHYSICS_CONSTANTS;
  const termA = (m * Math.PI) / aM;
  const termB = (n * Math.PI) / bM;
  const kc = Math.sqrt(termA * termA + termB * termB);
  const fcHz = (c * kc) / (2 * Math.PI);
  const fcGHz = fcHz / 1e9;

  return {
    fcHz,
    fcGHz,
    kc
  };
}

/**
 * Groups modes by degenerate (identical or nearly identical) cutoff frequencies.
 *
 * @param {Array<object>} sortedModes Modes sorted in ascending order of cutoff frequency
 * @param {number} [epsilonHz] Tolerance in Hz for considering frequencies identical
 * @returns {Array<object>} Mode records enriched with degeneracyGroupId and degeneracyCount
 */
export function assignDegeneracyGroups(sortedModes, epsilonHz = 1.0) {
  if (!sortedModes || sortedModes.length === 0) return [];

  const enriched = sortedModes.map((mode) => ({ ...mode }));
  let currentGroupId = 1;
  let groupStartIdx = 0;

  for (let i = 1; i <= enriched.length; i++) {
    const isEnd = i === enriched.length;
    const isDifferent = !isEnd && !frequenciesNearlyEqual(enriched[groupStartIdx].fcHz, enriched[i].fcHz, epsilonHz);

    if (isEnd || isDifferent) {
      const groupCount = i - groupStartIdx;
      const groupId = `DEG-${currentGroupId}`;
      for (let j = groupStartIdx; j < i; j++) {
        enriched[j].degeneracyGroupId = groupId;
        enriched[j].isDegenerate = groupCount > 1;
        enriched[j].degeneracyCount = groupCount;
      }
      currentGroupId++;
      groupStartIdx = i;
    }
  }

  return enriched;
}

