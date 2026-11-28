import { validateWaveguideInput } from "../utils/validators.js";
import { generateModes } from "./modeGenerator.js";
import { calculateCutoff, assignDegeneracyGroups } from "./cutoffCalculator.js";
import { calculatePropagation } from "./propagationCalculator.js";
import { mergeSort, defaultModeComparator } from "../algorithms/mergeSort.js";
import { buildModeIndex } from "../algorithms/modeSearch.js";
import { formatGHz } from "../utils/formatters.js";

/** @module engine/analysisEngine */

/**
 * Orchestrates the complete waveguide analysis pipeline:
 * 1. Validates geometry, frequency, and mode bounds.
 * 2. Generates canonical TE and TM mode records (Set deduplication).
 * 3. Calculates cutoff frequencies and transverse wavenumbers (SI).
 * 4. Sorts modes in ascending order of cutoff frequency via custom Merge Sort.
 * 5. Identifies dominant mode and groups degenerate modes.
 * 6. Calculates propagation parameters (Propagating / Cutoff / Evanescent).
 * 7. Builds O(1) Map lookup index and finds propagating extrema (highest vp, lowest vg).
 *
 * @param {{aMm:number, bMm:number, fGHz:number, mMax:number, nMax:number}} input
 * @returns {{
 *   valid: boolean,
 *   error: string|null,
 *   inputs: object,
 *   modes: Array<object>,
 *   dominantMode: object|null,
 *   topFiveModes: Array<object>,
 *   propagatingCount: number,
 *   evanescentCount: number,
 *   cutoffCount: number,
 *   propagatingModes: Array<object>,
 *   extrema: {
 *     highestVpMode: object|null,
 *     lowestVgMode: object|null
 *   },
 *   modeIndex: Map<string, object>
 * }}
 */
export function analyzeWaveguide(input) {
  const { aMm, bMm, fGHz, mMax, nMax } = input;
  const validationError = validateWaveguideInput(aMm, bMm, fGHz, mMax, nMax);

  if (validationError) {
    return {
      valid: false,
      error: validationError,
      inputs: input,
      modes: [],
      dominantMode: null,
      topFiveModes: [],
      propagatingCount: 0,
      evanescentCount: 0,
      cutoffCount: 0,
      propagatingModes: [],
      extrema: {
        highestVpMode: null,
        lowestVgMode: null
      },
      modeIndex: new Map()
    };
  }

  // SI conversion
  const aM = aMm / 1000;
  const bM = bMm / 1000;
  const fHz = fGHz * 1e9;

  // Step 1: Mode generation
  const rawModes = generateModes({ aMm, bMm, mMax, nMax });

  // Step 2: Cutoff frequency calculation
  const modesWithCutoff = rawModes.map((mode) => {
    const { fcHz, fcGHz, kc } = calculateCutoff(aM, bM, mode.m, mode.n);
    return {
      ...mode,
      fcHz,
      fcGHz,
      kc,
      fc: formatGHz(fcHz)
    };
  });

  // Step 3: Custom Merge Sort (O(N log N))
  const sortedModes = mergeSort(modesWithCutoff, defaultModeComparator);

  // Step 4: Degeneracy grouping and dominant mode identification
  const modesWithDegeneracy = assignDegeneracyGroups(sortedModes);
  if (modesWithDegeneracy.length > 0) {
    modesWithDegeneracy[0].isDominant = true;
    for (let i = 1; i < modesWithDegeneracy.length; i++) {
      modesWithDegeneracy[i].isDominant = false;
    }
  }

  // Step 5: Propagation characteristics calculation
  const completeModes = modesWithDegeneracy.map((mode) => {
    const prop = calculatePropagation(fHz, mode.fcHz, mode.type, mode.kc);
    return {
      ...mode,
      ...prop
    };
  });

  // Step 6: Mode Map Index (O(1) label lookup)
  const modeIndex = buildModeIndex(completeModes);

  // Step 7: Linear scan for counts and extrema
  const propagatingModes = [];
  let evanescentCount = 0;
  let cutoffCount = 0;

  let highestVpMode = null;
  let lowestVgMode = null;

  for (const mode of completeModes) {
    if (mode.status === "Propagating") {
      propagatingModes.push(mode);

      if (highestVpMode === null || (mode.vp !== null && mode.vp > highestVpMode.vp)) {
        highestVpMode = mode;
      }
      if (lowestVgMode === null || (mode.vg !== null && mode.vg < lowestVgMode.vg)) {
        lowestVgMode = mode;
      }
    } else if (mode.status === "Evanescent") {
      evanescentCount++;
    } else if (mode.status === "Cutoff") {
      cutoffCount++;
    }
  }

  return {
    valid: true,
    error: null,
    inputs: {
      aMm,
      bMm,
      fGHz,
      mMax,
      nMax,
      aM,
      bM,
      fHz
    },
    modes: completeModes,
    dominantMode: completeModes[0] || null,
    topFiveModes: completeModes.slice(0, 5),
    propagatingCount: propagatingModes.length,
    evanescentCount,
    cutoffCount,
    propagatingModes,
    extrema: {
      highestVpMode,
      lowestVgMode
    },
    modeIndex
  };
}

