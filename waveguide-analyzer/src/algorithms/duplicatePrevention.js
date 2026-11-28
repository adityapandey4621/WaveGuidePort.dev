/** @module algorithms/duplicatePrevention */

/**
 * @param {Set<string>} seen
 * @param {"TE"|"TM"} type
 * @param {number} m
 * @param {number} n
 * @returns {boolean} True if inserted, false if duplicate
 */
export function addUniqueMode(seen, type, m, n) {
  const key = `${type}:${m}:${n}`;
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
}
