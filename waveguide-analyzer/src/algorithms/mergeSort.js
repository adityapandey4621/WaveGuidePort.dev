/** @module algorithms/mergeSort */

/**
 * Manual merge sort for cutoff-ranked mode records.
 * @template T
 * @param {T[]} values
 * @param {(a:T,b:T)=>number} compare
 * @returns {T[]} New sorted array
 */
export function mergeSort(values, compare) {
  if (values.length < 2) return values.slice();
  throw new Error("Manual merge sort is not implemented until Phase 3");
}
