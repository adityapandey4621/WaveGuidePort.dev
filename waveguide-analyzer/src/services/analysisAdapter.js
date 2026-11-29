import { analyzeWaveguide } from "../engine/analysisEngine";
import { generateModes } from "../engine/modeGenerator";
import { calculateCutoff, assignDegeneracyGroups } from "../engine/cutoffCalculator";
import { calculatePropagation } from "../engine/propagationCalculator";
import { mergeSort, defaultModeComparator } from "../algorithms/mergeSort";
import { buildModeIndex, findModeByLabel } from "../algorithms/modeSearch";
import { findModesBelowFrequency, findModesInCutoffRange } from "../algorithms/frequencyFilter";
import { formatGHz, formatModeId } from "../utils/formatters";
import { CUTOFF_RELATIVE_TOLERANCE, nearlyEqual } from "../utils/numericalTolerance";

const SUBSCRIPT_DIGITS = {
  "₀": "0",
  "₁": "1",
  "₂": "2",
  "₃": "3",
  "₄": "4",
  "₅": "5",
  "₆": "6",
  "₇": "7",
  "₈": "8",
  "₉": "9"
};

export function normalizeLabel(label) {
  const ascii = String(label || "").replace(/[₀-₉]/g, (ch) => SUBSCRIPT_DIGITS[ch] || ch);
  const commaMatch = ascii.match(/^\s*(te|tm)\s*[_\-\s]*(\d+)\s*,\s*(\d+)\s*$/i);
  if (commaMatch) {
    const type = commaMatch[1].toUpperCase();
    const m = Number(commaMatch[2]);
    const n = Number(commaMatch[3]);
    return m < 10 && n < 10 ? `${type}${m}${n}` : `${type}${m},${n}`;
  }
  return ascii.replace(/[\s\-_]+/g, "").toUpperCase();
}

/**
 * Execute the real engine modules when a === b (square waveguide) since validators.js enforces strict a > b.
 */
function runSquareEnginePipeline(input) {
  const { aMm, bMm, fGHz, mMax, nMax } = input;
  const aM = aMm / 1000;
  const bM = bMm / 1000;
  const fHz = fGHz * 1e9;

  const rawModes = generateModes({ aMm, bMm, mMax, nMax });
  const withCutoff = rawModes.map((mode) => {
    const { fcHz, fcGHz, kc } = calculateCutoff(aM, bM, mode.m, mode.n);
    return { ...mode, fcHz, fcGHz, kc, fc: formatGHz(fcHz) };
  });
  const sorted = mergeSort(withCutoff, defaultModeComparator);
  const withDeg = assignDegeneracyGroups(sorted);
  const completeModes = withDeg.map((mode) => ({
    ...mode,
    ...calculatePropagation(fHz, mode.fcHz, mode.type, mode.kc)
  }));
  return {
    valid: true,
    error: null,
    inputs: { aMm, bMm, fGHz, mMax, nMax, aM, bM, fHz },
    modes: completeModes,
    modeIndex: buildModeIndex(completeModes)
  };
}

/**
 * Adapt engine result into the canonical frontend analysis contract.
 */
function adaptEngineResult(result, input) {
  if (result && result.valid === false) {
    throw new Error(result.error || "Waveguide analysis failed");
  }

  const rawModes = Array.isArray(result?.modes) ? result.modes : [];
  const dominantFcHz = rawModes.length > 0 ? rawModes[0].fcHz : null;
  const dominant = [];
  const degMap = new Map();

  const modes = rawModes.map((mode) => {
    const id = formatModeId(mode.type, mode.m, mode.n);
    const status = mode.status === "Cutoff" ? "At Cutoff" : mode.status;
    const isDom =
      dominantFcHz !== null &&
      (typeof mode.fcHz === "number"
        ? nearlyEqual(mode.fcHz, dominantFcHz, CUTOFF_RELATIVE_TOLERANCE)
        : nearlyEqual(mode.fcGHz, rawModes[0].fcGHz, CUTOFF_RELATIVE_TOLERANCE));

    if (isDom) dominant.push(id);

    const degId = mode.degeneracyGroupId || null;
    if (degId) {
      const existing = degMap.get(degId) || { id: degId, fcGHz: mode.fcGHz, modeIds: [] };
      existing.modeIds.push(id);
      degMap.set(degId, existing);
    }

    const lambdaCMm = typeof mode.kc === "number" && mode.kc > 0 ? ((2 * Math.PI) / mode.kc) * 1000 : null;
    const lambdaGMm =
      status === "Propagating" && typeof mode.beta === "number" && mode.beta > 0
        ? ((2 * Math.PI) / mode.beta) * 1000
        : null;

    return {
      ...mode,
      id,
      status,
      isDominant: isDom,
      lambdaCMm,
      lambdaGMm
    };
  });

  const degeneracyGroups = Array.from(degMap.values()).filter((g) => g.modeIds.length > 1);
  const topFive = modes.slice(0, 5).map((m) => m.id);

  let propagating = 0;
  let atCutoff = 0;
  let evanescent = 0;
  let maxVp = -Infinity;
  let minVg = Infinity;
  let highestVp = [];
  let lowestVg = [];

  for (let i = 0; i < modes.length; i += 1) {
    const m = modes[i];
    if (m.status === "Propagating") {
      propagating += 1;
      if (typeof m.vp === "number" && Number.isFinite(m.vp)) {
        if (m.vp > maxVp * (1 + 1e-9)) {
          maxVp = m.vp;
          highestVp = [m.id];
        } else if (Math.abs(m.vp - maxVp) <= maxVp * 1e-9) {
          highestVp.push(m.id);
        }
      }
      if (typeof m.vg === "number" && Number.isFinite(m.vg)) {
        if (m.vg < minVg * (1 - 1e-9)) {
          minVg = m.vg;
          lowestVg = [m.id];
        } else if (Math.abs(m.vg - minVg) <= Math.max(minVg, 1) * 1e-9) {
          lowestVg.push(m.id);
        }
      }
    } else if (m.status === "At Cutoff") {
      atCutoff += 1;
    } else {
      evanescent += 1;
    }
  }

  const dominantFcGHz = modes.length > 0 ? modes[0].fcGHz : null;
  let secondDistinctFc = dominantFcGHz;
  if (dominantFcGHz !== null) {
    for (let i = 0; i < modes.length; i += 1) {
      if (modes[i].fcGHz > dominantFcGHz + 1e-6) {
        secondDistinctFc = modes[i].fcGHz;
        break;
      }
    }
  }

  const singleModeBand =
    dominantFcGHz !== null
      ? {
          lowGHz: dominantFcGHz,
          highGHz: dominant.length > 1 ? dominantFcGHz : secondDistinctFc
        }
      : { lowGHz: null, highGHz: null };

  const modeIndex = buildModeIndex(modes);

  return {
    input: {
      aMm: input.aMm,
      bMm: input.bMm,
      fGHz: input.fGHz,
      mMax: input.mMax,
      nMax: input.nMax,
      aM: input.aMm / 1000,
      bM: input.bMm / 1000,
      fHz: input.fGHz * 1e9
    },
    modes,
    dominant,
    topFive,
    degeneracyGroups,
    counts: {
      propagating,
      atCutoff,
      evanescent,
      total: modes.length
    },
    extrema: {
      highestVp,
      lowestVg
    },
    singleModeBand,
    modeIndex
  };
}

export function explainMissingMode(rawQuery, analysis) {
  const norm = normalizeLabel(rawQuery);
  const match = norm.match(/^(TE|TM)(\d+),?(\d+)$/);
  if (!match) {
    return `Mode not found for “${rawQuery}”.`;
  }
  const type = match[1];
  const m = Number(match[2]);
  const n = Number(match[3]);
  const canonical = m < 10 && n < 10 ? `${type}${m}${n}` : `${type}${m},${n}`;

  if (type === "TM" && (m === 0 || n === 0)) {
    return `${canonical} does not exist (TM needs m ≥ 1 and n ≥ 1).`;
  }
  if (type === "TE" && m === 0 && n === 0) {
    return `TE00 does not exist (TE needs m + n ≥ 1).`;
  }
  const mMax = analysis?.input?.mMax;
  const nMax = analysis?.input?.nMax;
  if (typeof mMax === "number" && m > mMax) {
    return `${canonical} exceeds m_max (${mMax}).`;
  }
  if (typeof nMax === "number" && n > nMax) {
    return `${canonical} exceeds n_max (${nMax}).`;
  }
  return `Mode not found for “${rawQuery}”.`;
}

/**
 * Run waveguide analysis through the pure electromagnetic engine.
 * @param {{aMm:number,bMm:number,fGHz:number,mMax:number,nMax:number}} input
 */
export function runAnalysis(input) {
  let result = analyzeWaveguide(input);
  if (result && result.valid === false && input.aMm === input.bMm && input.bMm > 0 && input.fGHz > 0) {
    result = runSquareEnginePipeline(input);
  }
  return adaptEngineResult(result, input);
}

/**
 * Sort mode records using the repository mergeSort.
 */
export function sortModes(modes, compare) {
  return mergeSort(modes, compare);
}

/**
 * Exact normalized mode search ("te 10", "TM_11" -> "TE10", "TM11").
 */
export function searchMode(analysis, label) {
  if (!analysis || !Array.isArray(analysis.modes)) return null;
  const normalized = normalizeLabel(label);
  if (!normalized) return null;

  const index =
    analysis.modeIndex instanceof Map
      ? analysis.modeIndex
      : buildModeIndex(analysis.modes);
  return findModeByLabel(index, normalized);
}

/**
 * Strict below-frequency cutoff query (fcGHz < fGHz).
 */
export function modesBelow(analysis, fGHz) {
  if (!analysis || !Array.isArray(analysis.modes) || !Number.isFinite(fGHz)) return [];
  return findModesBelowFrequency(analysis.modes, fGHz * 1e9);
}

/**
 * Inclusive cutoff range query [minGHz, maxGHz].
 */
export function modesInRange(analysis, minGHz, maxGHz) {
  if (!analysis || !Array.isArray(analysis.modes)) return [];
  if (!Number.isFinite(minGHz) || !Number.isFinite(maxGHz) || minGHz > maxGHz) return [];
  return findModesInCutoffRange(analysis.modes, minGHz * 1e9, maxGHz * 1e9);
}
