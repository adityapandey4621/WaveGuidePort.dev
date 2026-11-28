/** @module utils/uiValidation */

/**
 * Validate raw UI inputs for waveguide analysis.
 * Rules: a >= b > 0, f > 0, mMax/nMax integers 0..20, mMax + nMax >= 1.
 * @param {{a:string,b:string,f:string,mMax:string,nMax:string}} raw
 * @returns {{
 *   isValid: boolean,
 *   canSwap: boolean,
 *   errors: { a?: string, b?: string, dimensions?: string, f?: string, mMax?: string, nMax?: string, indices?: string },
 *   parsed: { aMm: number, bMm: number, fGHz: number, mMax: number, nMax: number } | null
 * }}
 */
export function validateRawWaveguideInputs(raw) {
  const aMm = Number(raw.a);
  const bMm = Number(raw.b);
  const fGHz = Number(raw.f);
  const mMax = Number(raw.mMax);
  const nMax = Number(raw.nMax);

  const errors = {};
  let canSwap = false;

  if (!Number.isFinite(aMm) || aMm <= 0 || String(raw.a).trim() === "") {
    errors.a = "Broad wall a must be > 0 mm.";
  }
  if (!Number.isFinite(bMm) || bMm <= 0 || String(raw.b).trim() === "") {
    errors.b = "Narrow wall b must be > 0 mm.";
  }
  if (!errors.a && !errors.b && bMm > aMm) {
    errors.dimensions = "Dimensions require a ≥ b > 0.";
    canSwap = true;
  }

  if (!Number.isFinite(fGHz) || fGHz <= 0 || String(raw.f).trim() === "") {
    errors.f = "Operating frequency f must be > 0 GHz.";
  }

  const mValid = String(raw.mMax).trim() !== "" && Number.isInteger(mMax) && mMax >= 0 && mMax <= 20;
  const nValid = String(raw.nMax).trim() !== "" && Number.isInteger(nMax) && nMax >= 0 && nMax <= 20;

  if (!mValid) {
    errors.mMax = "m_max must be an integer from 0 to 20.";
  }
  if (!nValid) {
    errors.nMax = "n_max must be an integer from 0 to 20.";
  }
  if (mValid && nValid && mMax + nMax < 1) {
    errors.indices = "At least one of m_max or n_max must be ≥ 1.";
  }

  const isValid = Object.keys(errors).length === 0;
  return {
    isValid,
    canSwap,
    errors,
    parsed: isValid ? { aMm, bMm, fGHz, mMax, nMax } : null
  };
}
