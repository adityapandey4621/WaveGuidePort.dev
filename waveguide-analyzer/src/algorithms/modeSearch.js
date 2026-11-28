/** @module algorithms/modeSearch */

/**
 * Normalize labels such as "te 10" to "TE10".
 * @param {string} label
 * @returns {string}
 */
export function normalizeModeLabel(label) {
  return String(label).replace(/\s+/g, "").toUpperCase();
}

/**
 * @param {Map<string,object>} modeIndex
 * @param {string} label
 * @returns {object|null}
 */
export function findModeByLabel(modeIndex, label) {
  throw new Error("Map exact lookup is not implemented until Phase 3");
}
