import { PHYSICS_CONSTANTS } from "./constants.js";
import { CUTOFF_RELATIVE_TOLERANCE } from "../utils/numericalTolerance.js";

/** @module engine/propagationCalculator */

/**
 * Calculates propagation parameters for a mode at a given operating frequency.
 *
 * Exact Regimes:
 * 1. Propagating (f > fc * (1 + CUTOFF_RELATIVE_TOLERANCE)):
 *    beta = sqrt(k^2 - kc^2) = (omega/c) * sqrt(1 - (fc/f)^2)
 *    alpha = 0
 *    vp = omega / beta = c / sqrt(1 - (fc/f)^2)
 *    vg = c^2 / vp = c * sqrt(1 - (fc/f)^2)
 *    Z_TE = (omega * mu0) / beta = eta / sqrt(1 - (fc/f)^2)
 *    Z_TM = beta / (omega * epsilon0) = eta * sqrt(1 - (fc/f)^2)
 *
 * 2. Cutoff Boundary (|f - fc| <= fc * CUTOFF_RELATIVE_TOLERANCE):
 *    status = "Cutoff"
 *    beta = 0, alpha = 0, vp = Infinity, vg = 0, Z_TE = Infinity, Z_TM = 0
 *
 * 3. Evanescent (f < fc * (1 - CUTOFF_RELATIVE_TOLERANCE)):
 *    status = "Evanescent"
 *    alpha = sqrt(kc^2 - k^2)
 *    beta = null, vp = null, vg = null
 *    Reactive impedances: Z_TE = +j*(omega*mu0/alpha), Z_TM = -j*(alpha/(omega*epsilon0))
 *
 * @param {number} fHz Operating frequency in Hz
 * @param {number} fcHz Cutoff frequency in Hz
 * @param {"TE"|"TM"} type Mode polarization
 * @param {number} kc Transverse cutoff wavenumber in rad/m
 * @returns {{
 *   status: "Propagating"|"Cutoff"|"Evanescent",
 *   beta: number|null,
 *   alpha: number|null,
 *   vp: number|null,
 *   vg: number|null,
 *   zTE: number|string|null,
 *   zTM: number|string|null,
 *   waveImpedance: number|string|null
 * }}
 */
export function calculatePropagation(fHz, fcHz, type, kc) {
  const { c, mu0, epsilon0 } = PHYSICS_CONSTANTS;
  const omega = 2 * Math.PI * fHz;
  const k = omega / c;
  const eta = Math.sqrt(mu0 / epsilon0); // ~376.73 Ohm

  const relDiff = (fHz - fcHz) / fcHz;

  if (Math.abs(relDiff) <= CUTOFF_RELATIVE_TOLERANCE) {
    // Cutoff Boundary
    return {
      status: "Cutoff",
      beta: 0,
      alpha: 0,
      vp: Infinity,
      vg: 0,
      zTE: Infinity,
      zTM: 0,
      waveImpedance: type === "TE" ? Infinity : 0
    };
  }

  if (fHz > fcHz) {
    // Propagating Regime
    const ratio = fcHz / fHz;
    const factor = Math.sqrt(Math.max(0, 1 - ratio * ratio));
    const beta = k * factor;
    const vp = factor > 0 ? c / factor : Infinity;
    const vg = c * factor;
    const zTE = factor > 0 ? eta / factor : Infinity;
    const zTM = eta * factor;

    return {
      status: "Propagating",
      beta,
      alpha: 0,
      vp,
      vg,
      zTE,
      zTM,
      waveImpedance: type === "TE" ? zTE : zTM
    };
  }

  // Evanescent Regime (fHz < fcHz)
  const ratio = fHz / fcHz;
  const factor = Math.sqrt(Math.max(0, 1 - ratio * ratio));
  const alpha = kc * factor;
  const zTE_imag = (omega * mu0) / alpha;
  const zTM_imag = alpha / (omega * epsilon0);

  return {
    status: "Evanescent",
    beta: null,
    alpha,
    vp: null,
    vg: null,
    zTE: `+j${zTE_imag.toFixed(2)} Ω`,
    zTM: `-j${zTM_imag.toFixed(2)} Ω`,
    waveImpedance: type === "TE" ? `+j${zTE_imag.toFixed(2)} Ω` : `-j${zTM_imag.toFixed(2)} Ω`
  };
}

