/** @module algorithms/modeSearch */

/**
 * Normalize labels such as "te 10" or "te-10" or "TE 1 0" to "TE10".
 *
 * @param {string} label
 * @returns {string}
 */
export function normalizeModeLabel(label) {
  if (!label) return "";
  return String(label).replace(/[\s\-_]+/g, "").toUpperCase();
}

/**
 * Builds a fast Map index from mode canonical labels to mode records.
 *
 * @param {Array<object>} modes
 * @returns {Map<string, object>}
 */
export function buildModeIndex(modes) {
  const index = new Map();
  for (const mode of modes) {
    if (mode && mode.id) {
      index.set(normalizeModeLabel(mode.id), mode);
    }
  }
  return index;
}

/**
 * Performs an O(1) average lookup for a mode by canonical label.
 *
 * @param {Map<string,object>} modeIndex
 * @param {string} label
 * @returns {object|null}
 */
export function findModeByLabel(modeIndex, label) {
  if (!modeIndex || !label) return null;
  const normalized = normalizeModeLabel(label);
  return modeIndex.get(normalized) || null;
}

