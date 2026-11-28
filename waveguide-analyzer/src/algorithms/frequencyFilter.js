import { lowerBound, upperBound } from "./binarySearch.js";

/** @module algorithms/frequencyFilter */

/**
 * Finds all modes with cutoff frequency strictly below specified frequency: fcHz < fHz.
 * Uses binary search (lowerBound) on the sorted array.
 * Complexity: O(log N + K), where K is the number of matching modes.
 *
 * @param {Array<{fcHz:number}>} sortedModes Modes sorted in ascending order of cutoff frequency
 * @param {number} fHz Operating or threshold frequency in Hz
 * @returns {Array<object>} Modes with fcHz < fHz
 */
export function findModesBelowFrequency(sortedModes, fHz) {
  if (!sortedModes || sortedModes.length === 0) return [];
  const limitIndex = lowerBound(sortedModes, fHz);
  return sortedModes.slice(0, limitIndex);
}

/**
 * Finds all modes whose cutoff frequencies lie within an inclusive range [minHz, maxHz].
 * Uses binary search (lowerBound and upperBound) on the sorted array.
 * Complexity: O(log N + K), where K is the count of modes within the range.
 *
 * @param {Array<{fcHz:number}>} sortedModes Modes sorted in ascending order of cutoff frequency
 * @param {number} minHz Minimum cutoff frequency in Hz
 * @param {number} maxHz Maximum cutoff frequency in Hz
 * @returns {Array<object>} Modes with minHz <= fcHz <= maxHz
 */
export function findModesInCutoffRange(sortedModes, minHz, maxHz) {
  if (!sortedModes || sortedModes.length === 0 || minHz > maxHz) return [];
  const startIdx = lowerBound(sortedModes, minHz);
  const endIdx = upperBound(sortedModes, maxHz);
  return sortedModes.slice(startIdx, endIdx);
}

