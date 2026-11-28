/** @module algorithms/binarySearch */

/**
 * Finds the first index in a sorted array where element.fcHz >= target fcHz.
 * If all elements are smaller than target, returns sortedModes.length.
 *
 * Complexity: O(log N)
 *
 * @param {Array<{fcHz:number}>} sortedModes Cutoff-sorted array
 * @param {number} fcHz Target frequency in Hz
 * @returns {number} First index with fcHz >= target
 */
export function lowerBound(sortedModes, fcHz) {
  let low = 0;
  let high = sortedModes.length;

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sortedModes[mid].fcHz >= fcHz) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }

  return low;
}

/**
 * Finds the first index in a sorted array where element.fcHz > target fcHz.
 * If all elements are <= target, returns sortedModes.length.
 *
 * Complexity: O(log N)
 *
 * @param {Array<{fcHz:number}>} sortedModes Cutoff-sorted array
 * @param {number} fcHz Target frequency in Hz
 * @returns {number} First index with fcHz > target
 */
export function upperBound(sortedModes, fcHz) {
  let low = 0;
  let high = sortedModes.length;

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (sortedModes[mid].fcHz > fcHz) {
      high = mid;
    } else {
      low = mid + 1;
    }
  }

  return low;
}

