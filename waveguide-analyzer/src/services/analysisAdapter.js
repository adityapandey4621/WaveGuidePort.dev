import { analyzeWaveguide } from "../engine/analysisEngine";
import { generateModes } from "../engine/modeGenerator";
import { calculateCutoff, assignDegeneracyGroups } from "../engine/cutoffCalculator";
import { calculatePropagation } from "../engine/propagationCalculator";
import { mergeSort, defaultModeComparator } from "../algorithms/mergeSort";
import { buildModeIndex, findModeByLabel } from "../algorithms/modeSearch";
import { findModesBelowFrequency, findModesInCutoffRange } from "../algorithms/frequencyFilter";
import { formatGHz, formatModeId } from "../utils/formatters";
import { frequenciesNearlyEqual } from "../utils/numericalTolerance";
import { buildMockAnalysis } from "./mockAnalysis";

function isNotImplementedError(error) {
  return String(error?.message || "").toLowerCase().includes("not implemented");
}

function fallbackMergeSort(values, compare) {
  if (values.length < 2) return values.slice();
  const mid = Math.floor(values.length / 2);
  const left = fallbackMergeSort(values.slice(0, mid), compare);
  const right = fallbackMergeSort(values.slice(mid), compare);
  const out = [];
  let i = 0;
  let j = 0;
  while (i < left.length && j < right.length) {
    if (compare(left[i], right[j]) <= 0) {
      out.push(left[i]);
      i += 1;
    } else {
      out.push(right[j]);
      j += 1;
    }
  }
  while (i < left.length) {
    out.push(left[i]);
    i += 1;
  }
  while (j < right.length) {
    out.push(right[j]);
    j += 1;
  }
  return out;
}

function normalizeLabel(label) {
  return String(label || "").replace(/[\s\-_]+/g, "").toUpperCase();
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
  // Already in adapted mock/test shape
  if (result && Array.isArray(result.dominant) && result.counts) {
    return {
      ...result,
      isMock: Boolean(result.isMock)
    };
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
        ? frequenciesNearlyEqual(mode.fcHz, dominantFcHz, 1.0)
        : Math.abs(mode.fcGHz - rawModes[0].fcGHz) <= 1e-6);

    if (isDom) dominant.push(id);

    const degId = mode.degeneracyGroupId || null;
    if (degId) {
      const existing = degMap.get(degId) || { id: degId, fcGHz: mode.fcGHz, modeIds: [] };
      existing.modeIds.push(id);
      degMap.set(degId, existing);
    }

    return {
      ...mode,
      id,
      status,
      isDominant: isDom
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
    isMock: Boolean(result?.isMock),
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

/**
 * Run waveguide analysis through the Phase-2 engine when connected, else fall back to mock data.
 * @param {{aMm:number,bMm:number,fGHz:number,mMax:number,nMax:number}} input
 */
export function runAnalysis(input) {
  try {
    let result = analyzeWaveguide(input);
    if (result && result.valid === false && input.aMm === input.bMm && input.bMm > 0 && input.fGHz > 0) {
      result = runSquareEnginePipeline(input);
    }
    return adaptEngineResult(result, input);
  } catch (error) {
    if (isNotImplementedError(error)) {
      return buildMockAnalysis(input);
    }
    throw error;
  }
}

/**
 * Sort mode records using the repository mergeSort (with mergeSort fallback if Phase 3 is pending).
 */
export function sortModes(modes, compare) {
  try {
    return mergeSort(modes, compare);
  } catch (error) {
    if (isNotImplementedError(error)) {
      return fallbackMergeSort(modes, compare);
    }
    throw error;
  }
}

/**
 * Exact normalized mode search ("te 10", "TM_11" -> "TE10", "TM11").
 */
export function searchMode(analysis, label) {
  if (!analysis || !Array.isArray(analysis.modes)) return null;
  const normalized = normalizeLabel(label);
  if (!normalized) return null;

  if (!analysis.isMock) {
    try {
      const index =
        analysis.modeIndex instanceof Map
          ? analysis.modeIndex
          : new Map(analysis.modes.map((m) => [normalizeLabel(m.id), m]));
      return findModeByLabel(index, normalized);
    } catch (error) {
      if (!isNotImplementedError(error)) throw error;
    }
  }

  const map = new Map();
  for (let i = 0; i < analysis.modes.length; i += 1) {
    const mode = analysis.modes[i];
    map.set(normalizeLabel(mode.id), mode);
  }
  return map.get(normalized) ?? null;
}

/**
 * Strict below-frequency cutoff query (fcGHz < fGHz).
 */
export function modesBelow(analysis, fGHz) {
  if (!analysis || !Array.isArray(analysis.modes) || !Number.isFinite(fGHz)) return [];
  const modes = analysis.modes;
  const fHz = fGHz * 1e9;

  if (!analysis.isMock) {
    try {
      return findModesBelowFrequency(modes, fHz);
    } catch (error) {
      if (!isNotImplementedError(error)) throw error;
    }
  }

  let lo = 0;
  let hi = modes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (modes[mid].fcGHz < fGHz - 1e-12) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return modes.slice(0, lo);
}

/**
 * Inclusive cutoff range query [minGHz, maxGHz].
 */
export function modesInRange(analysis, minGHz, maxGHz) {
  if (!analysis || !Array.isArray(analysis.modes)) return [];
  if (!Number.isFinite(minGHz) || !Number.isFinite(maxGHz) || minGHz > maxGHz) return [];
  const modes = analysis.modes;

  if (!analysis.isMock) {
    try {
      return findModesInCutoffRange(modes, minGHz * 1e9, maxGHz * 1e9);
    } catch (error) {
      if (!isNotImplementedError(error)) throw error;
    }
  }

  let lo = 0;
  let hi = modes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (modes[mid].fcGHz < minGHz - 1e-12) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  const start = lo;

  lo = start;
  hi = modes.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (modes[mid].fcGHz <= maxGHz + 1e-12) {
      lo = mid + 1;
    } else {
      hi = mid;
    }
  }
  return modes.slice(start, lo);
}
