/** @module utils/formatters */

export function formatGHz(hz) {
  return `${(hz / 1e9).toFixed(3)} GHz`;
}

export function formatSymbolic(value) {
  if (value === Infinity) return "∞";
  if (value === null || value === undefined) return "N/A";
  return String(value);
}
