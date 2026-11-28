/** @module engine/propagationCalculator */

/**
 * @param {number} fHz Operating frequency in Hz
 * @param {number} fcHz Cutoff frequency in Hz
 * @param {"TE"|"TM"} type Mode polarization
 * @param {number} kc Transverse cutoff wavenumber in rad/m
 * @returns {{status:string,beta:number|null,alpha:number|null,vp:number|null,vg:number|null,zTE:number|string|null,zTM:number|string|null}}
 */
export function calculatePropagation(fHz, fcHz, type, kc) {
  throw new Error("Propagation calculation is not implemented until Phase 2");
}
