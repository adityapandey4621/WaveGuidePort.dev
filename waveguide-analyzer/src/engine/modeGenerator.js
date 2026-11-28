import { addUniqueMode } from "../algorithms/duplicatePrevention.js";

/**
 * Generates canonical TE and TM mode records.
 *
 * Mode validity rules:
 * - TE (Transverse Electric): m >= 0, n >= 0, with m + n >= 1 (TE00 does not exist)
 * - TM (Transverse Magnetic): m >= 1, n >= 1 (TMm0 and TM0n vanish identically)
 *
 * @param {{aMm:number, bMm:number, mMax:number, nMax:number}} input
 * @returns {Array<{id:string, type:"TE"|"TM", m:number, n:number}>}
 */
export function generateModes(input) {
  const { mMax, nMax } = input;
  const modes = [];
  const seen = new Set();

  // Generate valid TE modes (m >= 0, n >= 0, excluding m=0, n=0)
  for (let m = 0; m <= mMax; m++) {
    for (let n = 0; n <= nMax; n++) {
      if (m === 0 && n === 0) continue;
      if (addUniqueMode(seen, "TE", m, n)) {
        modes.push({
          id: `TE${m}${n}`,
          type: "TE",
          m,
          n
        });
      }
    }
  }

  // Generate valid TM modes (m >= 1, n >= 1)
  for (let m = 1; m <= mMax; m++) {
    for (let n = 1; n <= nMax; n++) {
      if (addUniqueMode(seen, "TM", m, n)) {
        modes.push({
          id: `TM${m}${n}`,
          type: "TM",
          m,
          n
        });
      }
    }
  }

  return modes;
}

