/** @module utils/formatters */

/**
 * Format canonical mode ID: "TE10" when both indices < 10, else "TE1,10".
 * @param {"TE"|"TM"} type
 * @param {number} m
 * @param {number} n
 * @returns {string}
 */
export function formatModeId(type, m, n) {
  return `${type}${formatModeIndices(m, n)}`;
}

/**
 * Format index subscript portion without commas when both < 10.
 * @param {number} m
 * @param {number} n
 * @returns {string}
 */
export function formatModeIndices(m, n) {
  return m < 10 && n < 10 ? `${m}${n}` : `${m},${n}`;
}

/**
 * @param {number} hz
 * @returns {string}
 */
export function formatGHz(hz) {
  if (hz === null || hz === undefined || Number.isNaN(hz)) return "N/A";
  if (hz === Infinity) return "∞";
  return `${(hz / 1e9).toFixed(3)} GHz`;
}

/**
 * Format a frequency already in GHz.
 * @param {number|null|undefined} fGHz
 * @param {number} [digits=3]
 * @returns {string}
 */
export function formatFreqGHz(fGHz, digits = 3) {
  if (fGHz === null || fGHz === undefined || Number.isNaN(fGHz)) return "N/A";
  if (fGHz === Infinity) return "∞";
  return `${Number(fGHz).toFixed(digits)} GHz`;
}

/**
 * @param {unknown} value
 * @returns {string}
 */
export function formatSymbolic(value) {
  if (value === Infinity) return "∞";
  if (value === -Infinity) return "-∞";
  if (value === null || value === undefined || Number.isNaN(value)) return "N/A";
  if (typeof value === "object" && "re" in value && "im" in value) {
    return formatComplex(value);
  }
  return String(value);
}

/**
 * Format a complex value { re, im }.
 * @param {{re:number, im:number}} value
 * @param {number} [digits=2]
 * @returns {string}
 */
export function formatComplex(value, digits = 2) {
  if (!value || typeof value !== "object") return "N/A";
  const { re = 0, im = 0 } = value;
  if (!Number.isFinite(re) || !Number.isFinite(im)) return "N/A";
  const absIm = Math.abs(im);
  const imStr = absIm >= 1e4 || (absIm > 0 && absIm < 1e-2) ? absIm.toExponential(2) : absIm.toFixed(digits);
  const sign = im >= 0 ? "+" : "−";
  if (Math.abs(re) < 1e-9) {
    return `${sign}j${imStr}`;
  }
  const reStr = Math.abs(re) >= 1e4 ? re.toExponential(2) : re.toFixed(digits);
  return `${reStr} ${sign} j${imStr}`;
}

/**
 * Format numeric quantities (including null -> N/A, Infinity -> ∞, {re, im} -> reactive).
 * @param {number|string|null|undefined|{re:number,im:number}} value
 * @param {number} [digits=3]
 * @returns {string}
 */
export function formatQuantity(value, digits = 3) {
  if (value === null || value === undefined) return "N/A";
  if (value === Infinity) return "∞";
  if (value === -Infinity) return "-∞";
  if (typeof value === "string") return value;
  if (typeof value === "object" && "re" in value && "im" in value) {
    return formatComplex(value, 2);
  }
  if (typeof value !== "number" || Number.isNaN(value)) return "N/A";
  if (value === 0) return "0";
  const abs = Math.abs(value);
  if (abs >= 1e5 || abs < 1e-3) return value.toExponential(2);
  return value.toFixed(digits);
}

/**
 * Format impedance with Ohms unit when applicable.
 * @param {number|string|null|undefined|{re:number,im:number}} value
 * @returns {string}
 */
export function formatImpedance(value) {
  if (typeof value === "string") return value;
  const formatted = formatQuantity(value, 2);
  if (formatted === "N/A") return "N/A";
  if (formatted === "∞") return "∞";
  return `${formatted} Ω`;
}
